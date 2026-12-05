-- Treesh: admins edit Starlites balances (anyone's, their own too) + announcements can be opened, edited and ended.
-- Paste into Supabase -> SQL Editor -> Run (after supabase_all_in_one.sql and supabase_push.sql). Safe to run again.

-- 1) Starlites. Each change is an "op" the person's device applies once (by id), so two quick edits never double up.
create or replace function public.staff_set_starlites(target uuid, mode text, amount int, reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare old jsonb; ops jsonb; op jsonb; why text := nullif(left(trim(coalesce(reason, '')), 120), '');
begin
  perform public.treesh_guard(target, true, true);
  if mode not in ('add', 'set') then raise exception 'Pick add or set'; end if;
  if amount is null then raise exception 'Enter an amount'; end if;
  if mode = 'add' and (amount = 0 or abs(amount) > 1000000) then raise exception 'Add or remove between 1 and 1,000,000'; end if;
  if mode = 'set' and (amount < 0 or amount > 10000000) then raise exception 'Set a balance between 0 and 10,000,000'; end if;
  op := jsonb_build_object('id', (floor(extract(epoch from clock_timestamp()) * 1000))::bigint::text || '-' || substr(md5(random()::text), 1, 6),
    'mode', mode, 'amount', amount, 'reason', why, 'at', now());
  select coalesce(mod_edits, '{}'::jsonb) into old from public.moderation where user_id = target;
  ops := case when jsonb_typeof(old->'stars_ops') = 'array' then old->'stars_ops' else '[]'::jsonb end || jsonb_build_array(op);
  if jsonb_array_length(ops) > 20 then ops := (select jsonb_agg(x order by n) from jsonb_array_elements(ops) with ordinality t(x, n) where n > jsonb_array_length(ops) - 20); end if;
  update public.moderation set mod_rev = mod_rev + 1, mod_edits = old || jsonb_build_object('stars_ops', ops), updated_at = now() where user_id = target;
  perform public.treesh_log(target, 'starlites', jsonb_build_object('mode', mode, 'amount', amount, 'reason', why));
  return jsonb_build_object('ok', true, 'op', op->>'id');
end; $$;
revoke all on function public.staff_set_starlites(uuid, text, int, text) from public, anon;
grant execute on function public.staff_set_starlites(uuid, text, int, text) to authenticated;

-- 2) announcements: edited / ended
alter table public.announcements add column if not exists edited_at timestamptz;
alter table public.announcements add column if not exists edited_by uuid;
alter table public.announcements add column if not exists ended_at timestamptz;
alter table public.announcements add column if not exists ended_by uuid;

-- older apps keep using this: ended ones are gone, edits show the new text
create or replace function public.treesh_news(after_id bigint)
returns table (id bigint, title text, body text, url text, kind text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select a.id, a.title, a.body, a.url, a.kind, a.created_at
  from public.announcements a
  where a.id > coalesce(after_id, 0)
    and a.ended_at is null
    and a.created_at > now() - interval '30 days'
    and (a.audience = 'all' or auth.uid() is not null)
  order by a.id desc
  limit 20;
$$;

-- new apps: new rows after after_id, plus anything edited or ended since changed_since (so bells update and ended ones disappear)
create or replace function public.treesh_news_v2(after_id bigint, changed_since timestamptz)
returns table (id bigint, title text, body text, url text, kind text, created_at timestamptz, edited_at timestamptz, ended_at timestamptz)
language sql stable security definer set search_path = public as $$
  select a.id, a.title, a.body, a.url, a.kind, a.created_at, a.edited_at, a.ended_at
  from public.announcements a
  where a.created_at > now() - interval '30 days'
    and (a.audience = 'all' or auth.uid() is not null)
    and ((a.id > coalesce(after_id, 0) and a.ended_at is null)
      or (changed_since is null and (a.edited_at is not null or a.ended_at is not null))
      or a.edited_at > changed_since or a.ended_at > changed_since)
  order by a.id desc
  limit 50;
$$;
revoke all on function public.treesh_news_v2(bigint, timestamptz) from public;
grant execute on function public.treesh_news_v2(bigint, timestamptz) to anon, authenticated;

-- admins: everything from the last 30 days, ended ones included
create or replace function public.staff_news()
returns table (id bigint, title text, body text, url text, kind text, audience text, sent int, created_at timestamptz, edited_at timestamptz, ended_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.treesh_role(auth.uid()) <> 'admin' then raise exception 'Only admins can do that'; end if;
  return query select a.id, a.title, a.body, a.url, a.kind, a.audience, a.sent, a.created_at, a.edited_at, a.ended_at
    from public.announcements a where a.created_at > now() - interval '30 days' order by a.id desc limit 50;
end; $$;

create or replace function public.staff_news_edit(nid bigint, new_title text, new_body text, new_url text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t text := trim(coalesce(new_title, '')); b text := trim(coalesce(new_body, '')); u text := nullif(trim(coalesce(new_url, '')), ''); a public.announcements%rowtype;
begin
  if public.treesh_role(auth.uid()) <> 'admin' then raise exception 'Only admins can do that'; end if;
  select * into a from public.announcements where id = nid;
  if a.id is null then raise exception 'That announcement is gone'; end if;
  if a.ended_at is not null then raise exception 'That announcement already ended'; end if;
  if length(t) < 1 or length(t) > 80 then raise exception 'Give it a title (up to 80 characters).'; end if;
  if length(b) > 300 then raise exception 'Keep the message under 300 characters.'; end if;
  if u is not null and (length(u) > 300 or not (u ~* '^https://[^\s"''<>]+$' or u ~ '^/[^\s"''<>]*$')) then raise exception 'Links must start with https:// or / (a page in Treesh).'; end if;
  if t = a.title and b = a.body and u is not distinct from a.url then return jsonb_build_object('ok', true, 'changed', false); end if;
  update public.announcements set title = t, body = b, url = u, edited_at = now(), edited_by = auth.uid() where id = nid;
  return jsonb_build_object('ok', true, 'changed', true);
end; $$;

create or replace function public.staff_news_end(nid bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if public.treesh_role(auth.uid()) <> 'admin' then raise exception 'Only admins can do that'; end if;
  update public.announcements set ended_at = coalesce(ended_at, now()), ended_by = coalesce(ended_by, auth.uid()) where id = nid;
  if not found then raise exception 'That announcement is gone'; end if;
  return jsonb_build_object('ok', true);
end; $$;
revoke all on function public.staff_news() from public, anon;
revoke all on function public.staff_news_edit(bigint, text, text, text) from public, anon;
revoke all on function public.staff_news_end(bigint) from public, anon;
grant execute on function public.staff_news() to authenticated;
grant execute on function public.staff_news_edit(bigint, text, text, text) to authenticated;
grant execute on function public.staff_news_end(bigint) to authenticated;
