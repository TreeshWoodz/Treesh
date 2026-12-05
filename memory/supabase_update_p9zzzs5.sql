-- Treesh: admins change the join date on any profile (their own too).
-- Paste into Supabase -> SQL Editor -> Run (after supabase_all_in_one.sql and supabase_update_p9zzy.sql). Safe to run again.
create or replace function public.staff_set_joined(target uuid, joined_ms bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare old jsonb;
begin
  perform public.treesh_guard(target, true, true);
  if joined_ms is null or joined_ms < 946684800000 or joined_ms > (extract(epoch from now()) * 1000)::bigint + 86400000 then raise exception 'Pick a date between 2000 and today'; end if;
  select coalesce(mod_edits, '{}'::jsonb) into old from public.moderation where user_id = target;
  update public.moderation set mod_rev = mod_rev + 1, mod_edits = old || jsonb_build_object('joined', joined_ms), updated_at = now() where user_id = target;
  update public.profiles set public_data = jsonb_set(coalesce(public_data, '{}'::jsonb), '{joined}', to_jsonb(joined_ms), true) where id = target;
  perform public.treesh_log(target, 'joined_date', jsonb_build_object('joined', to_timestamp(joined_ms / 1000.0)));
  return jsonb_build_object('ok', true);
end; $$;
revoke all on function public.staff_set_joined(uuid, bigint) from public, anon;
grant execute on function public.staff_set_joined(uuid, bigint) to authenticated;
