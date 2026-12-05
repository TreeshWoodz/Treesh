-- Treesh: admins restrict a person's access to chosen pages and features.
-- Paste into Supabase -> SQL Editor -> Run (after supabase_all_in_one.sql). Safe to run again.
alter table public.moderation add column if not exists limits jsonb;

create or replace function public.staff_get_limits(target uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.treesh_guard(target, false, true);
  return (select limits from public.moderation where user_id = target);
end; $$;

create or replace function public.staff_set_limits(target uuid, lims jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  perform public.treesh_guard(target, true, false);
  if lims is null or jsonb_typeof(lims->'keys') <> 'array' or jsonb_array_length(lims->'keys') = 0 then
    v := null;
  else
    if jsonb_array_length(lims->'keys') > 40 then raise exception 'Too many restrictions'; end if;
    v := jsonb_build_object('keys', lims->'keys', 'until', lims->>'until', 'reason', left(nullif(trim(coalesce(lims->>'reason', '')), ''), 300), 'at', now());
  end if;
  update public.moderation set limits = v, updated_at = now() where user_id = target;
  perform public.treesh_log(target, case when v is null then 'unlimit' else 'limit' end, coalesce(v, '{}'::jsonb));
  return jsonb_build_object('limits', v);
end; $$;

create or replace function public.my_limits()
returns jsonb language sql security definer set search_path = public as $$
  select limits from public.moderation where user_id = auth.uid();
$$;

revoke all on function public.staff_get_limits(uuid) from public, anon;
revoke all on function public.staff_set_limits(uuid, jsonb) from public, anon;
revoke all on function public.my_limits() from public, anon;
grant execute on function public.staff_get_limits(uuid) to authenticated;
grant execute on function public.staff_set_limits(uuid, jsonb) to authenticated;
grant execute on function public.my_limits() to authenticated;
