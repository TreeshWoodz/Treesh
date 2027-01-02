-- Run once in Supabase > SQL Editor: photo frames, purchased Starlites, search privacy, linked Icon profiles
create or replace function public.get_user_profile(uname text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  staff boolean := public.treesh_is_staff(auth.uid());
  p record;
  m public.moderation%rowtype;
  live public.profiles%rowtype;
  rel text; see_all boolean; src jsonb; d jsonb; fl jsonb := null;
  locked text[] := '{}';
  k text; vis text; keys text[]; i int; fr int;
begin
  select * into p from public.treesh_pub t where t.username = lower(trim(both '@' from trim(coalesce(uname, ''))));
  if not found then return null; end if;
  rel := public.treesh_relation(me, p.id);
  if rel = 'blocked_me' and not staff then return null; end if;
  select count(*) into fr from public.friendships f where f.status = 'accepted' and (f.requester = p.id or f.addressee = p.id);
  see_all := staff or (rel <> 'blocked' and (rel in ('self', 'friends') or not coalesce(p.is_private, false)));
  src := coalesce(p.public_data, '{}'::jsonb);
  if see_all then
    d := jsonb_build_object('nickname', src->'nickname', 'joined', src->'joined', 'accent', src->'accent', 'theme', src->'theme', 'custom', src->'custom', 'space', src->'space', 'talents', src->'talents', 'favs', src->'favs', 'rpd', src->'rpd', 'wraps', src->'wraps');
    foreach k in array array['zodiac', 'badges', 'favorites', 'lyrics', 'disliked', 'playlists', 'listening', 'arcade'] loop
      vis := coalesce(p.privacy->>k, 'everyone');
      keys := case k when 'badges' then array['badges', 'stats', 'top'] when 'zodiac' then array['zodiac', 'bday'] else array[k] end;
      if staff or rel = 'self' or vis = 'everyone' or (vis = 'friends' and rel = 'friends') then
        for i in 1..array_length(keys, 1) loop
          if src ? keys[i] then d := d || jsonb_build_object(keys[i], src->keys[i]); end if;
        end loop;
      elsif vis = 'friends' then
        locked := locked || k;
      end if;
    end loop;
    d := jsonb_strip_nulls(d);
    vis := coalesce(p.privacy->>'friendlist', 'everyone');
    if staff or rel = 'self' or vis = 'everyone' or (vis = 'friends' and rel = 'friends') then
      select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'username', q.username, 'display_name', q.display_name, 'avatar_url', q.avatar_url, 'role', q.role, 'verified', q.verified) order by q.username), '[]'::jsonb)
        into fl
        from public.friendships f
        join public.treesh_pub q on q.id = case when f.requester = p.id then f.addressee else f.requester end
        where f.status = 'accepted' and (f.requester = p.id or f.addressee = p.id) and q.username is not null;
    elsif vis = 'friends' then
      locked := locked || 'friendlist'::text;
    end if;
  else
    d := jsonb_strip_nulls(jsonb_build_object('nickname', src->'nickname', 'talents', src->'talents', 'favs', src->'favs'));
  end if;
  if staff then
    select * into m from public.moderation where user_id = p.id;
    select * into live from public.profiles where id = p.id;
  end if;
  return jsonb_build_object(
    'id', p.id, 'username', p.username, 'display_name', p.display_name, 'avatar_url', p.avatar_url,
    'bio', case when see_all then p.bio end, 'banner_url', case when see_all then p.banner_url end,
    'created_at', p.created_at, 'is_private', coalesce(p.is_private, false), 'relation', rel, 'friends', fr,
    'role', p.role, 'verified', p.verified, 'verified_icon', case when p.verified then p.verified_icon end, 'suspended', p.suspended,
    'locked_all', not see_all and rel <> 'blocked', 'locked', to_jsonb(locked), 'data', d, 'friend_list', fl,
    'mod', case when staff then jsonb_build_object(
      'viewer_role', public.treesh_role(me),
      'banned_until', case when m.banned_until > now() then m.banned_until end, 'ban_reason', m.ban_reason,
      'muted_until', case when m.muted_until > now() then m.muted_until end, 'mute_reason', m.mute_reason,
      'live', jsonb_build_object('username', live.username, 'display_name', live.display_name, 'bio', live.bio, 'avatar_url', live.avatar_url, 'banner_url', live.banner_url)) end);
end; $$;

delete from public.star_items i where i.id like 'gf-tr%' and not exists (select 1 from public.star_gifts g where g.item = i.id) and not exists (select 1 from public.star_owned o where o.item = i.id);

create or replace function public.staff_set_purchased(target uuid, mode text, amount int, reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare old int; nw int;
begin
  if public.treesh_role(auth.uid()) is distinct from 'admin' then raise exception 'Only admins can do that'; end if;
  if target is null or not exists (select 1 from public.profiles where id = target) then raise exception 'That account is gone'; end if;
  if amount is null or mode is null or mode not in ('add','set') or abs(amount) > 10000000 then raise exception 'Check the amount'; end if;
  insert into public.star_wallets (user_id) values (target) on conflict (user_id) do nothing;
  select bought into old from public.star_wallets where user_id = target for update;
  nw := greatest(0, case when mode = 'set' then amount else old + amount end);
  update public.star_wallets set bought = nw where user_id = target;
  insert into public.star_ledger (user_id, kind, bought) values (target, 'staff', nw - old);
  perform public.treesh_log(target, 'starlites', jsonb_build_object('mode', mode, 'amount', nw - old, 'purchased', true, 'reason', nullif(left(trim(coalesce(reason, '')), 120), '')));
  return jsonb_build_object('bought', nw);
end; $$;
revoke all on function public.staff_set_purchased(uuid, text, int, text) from public, anon;
grant execute on function public.staff_set_purchased(uuid, text, int, text) to authenticated;
-- 6) search people by @username or name
drop function if exists public.search_users(text);
create function public.search_users(q text)
returns table (id uuid, username text, display_name text, avatar_url text, is_private boolean, relation text, role text, verified boolean, suspended boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  me uuid := auth.uid();
  s text := left(lower(trim(both '@' from trim(coalesce(q, '')))), 40);
  pat text;
begin
  if length(s) < 1 then return; end if;
  pat := replace(replace(replace(s, '\', '\\'), '%', '\%'), '_', '\_');
  return query
    select p.id, p.username, p.display_name, p.avatar_url, coalesce(p.is_private, false), public.treesh_relation(me, p.id), p.role, p.verified, p.suspended
    from public.treesh_pub p
    where p.username is not null
      and (me is null or p.id <> me)
      and (p.username like pat || '%' or lower(coalesce(p.display_name, '')) like '%' || pat || '%')
      and not exists (select 1 from public.blocks b where b.blocker = p.id and b.blocked = me)
      and coalesce(p.privacy->>'search', 'everyone') <> 'hidden'
    order by (p.username = s) desc, p.verified desc, (p.username like pat || '%') desc, p.username
    limit 25;
end; $$;
revoke all on function public.search_users(text) from public;
grant execute on function public.search_users(text) to anon, authenticated;

-- the person behind an Icon page. Signed-in people only; nobody suspended, blocked or without a username
create or replace function public.icon_profile(icon text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('username', p.username, 'display_name', p.display_name, 'avatar_url', p.avatar_url)
  from public.treesh_pub p
  where auth.uid() is not null and icon_profile.icon <> '' and p.verified and p.verified_icon = icon_profile.icon and p.username is not null and not p.suspended
    and public.treesh_relation(auth.uid(), p.id) not in ('blocked', 'blocked_me')
  order by p.created_at limit 1;
$$;
revoke all on function public.icon_profile(text) from public, anon;
grant execute on function public.icon_profile(text) to authenticated;

notify pgrst, 'reload schema';
