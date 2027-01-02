-- TREESH ALL-IN-ONE SETUP. Paste everything into Supabase -> SQL Editor -> Run. Safe to run again.
-- PART 1: profiles, user_data, storage buckets, delete_user
-- Treesh accounts: run once in Supabase Dashboard -> SQL Editor

-- 1) profiles table (kept if it already exists)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now()
);

-- unique, tidy @usernames (the app saves them lowercase)
alter table public.profiles drop constraint if exists profiles_username_key;
alter table public.profiles add constraint profiles_username_key unique (username);
alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles add constraint profiles_username_format check (username is null or username ~ '^[a-z0-9_.]{3,20}$');

-- 2) Row Level Security: each user can only read and edit their own row
alter table public.profiles enable row level security;
revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;

drop policy if exists "profile_select_own" on public.profiles;
create policy "profile_select_own" on public.profiles for select to authenticated
  using (auth.uid() = id);

drop policy if exists "profile_insert_own" on public.profiles;
create policy "profile_insert_own" on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- 3) avatars bucket: public links, each user writes only inside their own folder (<user id>/avatar.jpg)
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
  on conflict (id) do update set public = true;

drop policy if exists "avatar_select_own" on storage.objects;
create policy "avatar_select_own" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatar_insert_own" on storage.objects;
create policy "avatar_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatar_update_own" on storage.objects;
create policy "avatar_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatar_delete_own" on storage.objects;
create policy "avatar_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- 4) user_data: one settings backup per user (custom music is never uploaded)
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_data enable row level security;
revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;
drop policy if exists "user_data_own" on public.user_data;
create policy "user_data_own" on public.user_data for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5) treesh-data bucket: private, fonts + backdrops only (<user id>/assets.json)
insert into storage.buckets (id, name, public) values ('treesh-data', 'treesh-data', false)
  on conflict (id) do update set public = false;
drop policy if exists "tdata_all_own" on storage.objects;
create policy "tdata_all_own" on storage.objects for all to authenticated
  using (bucket_id = 'treesh-data' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'treesh-data' and (storage.foldername(name))[1] = auth.uid()::text);

-- 6) delete_user(): lets a signed-in user delete their own account completely
create or replace function public.delete_user()
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  delete from public.user_data where user_id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end; $$;
revoke all on function public.delete_user() from public, anon;
grant execute on function public.delete_user() to authenticated;

-- 7) username_available(name): lets the app check if an @username is free (no profile data exposed)
create or replace function public.username_available(name text)
returns boolean language sql security definer set search_path = public stable as $$
  select not exists (select 1 from public.profiles where username = lower(trim(name)) and id is distinct from auth.uid());
$$;
revoke all on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- PART 2: friendships, blocks, moderation, mod_log, treesh_pub view + all social/staff functions
-- Treesh social + moderation: public/private profiles, friends, blocking, people search,
-- admins & moderators, bans, mutes, verified Treesh Icons.
-- Run in Supabase Dashboard -> SQL Editor (after supabase_setup.sql). Safe to run again.

-- 1) new profile columns (the app fills these in when you sync)
alter table public.profiles add column if not exists is_private boolean not null default false;
alter table public.profiles add column if not exists privacy jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists public_data jsonb;
alter table public.profiles add column if not exists banner_url text;
create index if not exists profiles_display_name_lower on public.profiles (lower(display_name));

-- 2) friendships: one row per pair, pending until the other person accepts
create table if not exists public.friendships (
  requester uuid not null references auth.users(id) on delete cascade,
  addressee uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);
create unique index if not exists friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));
create index if not exists friendships_addressee on public.friendships (addressee);

-- 3) blocks
create table if not exists public.blocks (
  blocker uuid not null references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
create index if not exists blocks_blocked on public.blocks (blocked);

-- 4) moderation: roles, verified Icons, bans, mutes (frozen = what the public sees while muted)
create table if not exists public.moderation (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','moderator','admin')),
  verified boolean not null default false,
  verified_icon text,
  banned_until timestamptz,
  ban_reason text,
  muted_until timestamptz,
  mute_reason text,
  frozen jsonb,
  mod_rev int not null default 0,
  mod_edits jsonb,
  updated_at timestamptz not null default now()
);
alter table public.moderation add column if not exists mod_edits jsonb;
create table if not exists public.mod_log (
  id bigint generated always as identity primary key,
  actor uuid references auth.users(id) on delete set null,
  target uuid,
  target_name text,
  action text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index if not exists mod_log_created on public.mod_log (created_at desc);

-- only the functions below can touch these tables
alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.moderation enable row level security;
alter table public.mod_log enable row level security;
revoke all on public.friendships, public.blocks, public.moderation, public.mod_log from anon, authenticated;

-- 5) helpers
create or replace function public.treesh_role(uid uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce((select m.role from public.moderation m where m.user_id = uid), 'user');
$$;
create or replace function public.treesh_is_staff(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.treesh_role(uid) in ('moderator', 'admin');
$$;
revoke all on function public.treesh_role(uuid) from public, anon;
revoke all on function public.treesh_is_staff(uuid) from public, anon;
grant execute on function public.treesh_role(uuid) to authenticated;
grant execute on function public.treesh_is_staff(uuid) to authenticated;

create or replace function public.treesh_relation(me uuid, other uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when me is null then 'guest'
    when me = other then 'self'
    when exists (select 1 from public.blocks b where b.blocker = me and b.blocked = other) then 'blocked'
    when exists (select 1 from public.blocks b where b.blocker = other and b.blocked = me) then 'blocked_me'
    when exists (select 1 from public.friendships f where f.status = 'accepted'
                 and ((f.requester = me and f.addressee = other) or (f.requester = other and f.addressee = me))) then 'friends'
    when exists (select 1 from public.friendships f where f.status = 'pending' and f.requester = me and f.addressee = other) then 'outgoing'
    when exists (select 1 from public.friendships f where f.status = 'pending' and f.requester = other and f.addressee = me) then 'incoming'
    else 'none' end;
$$;
revoke all on function public.treesh_relation(uuid, uuid) from public, anon, authenticated;

-- what everyone else sees (a muted user's changes stay private until the mute ends)
drop view if exists public.treesh_pub;
create view public.treesh_pub as
select p.id, p.created_at, p.is_private, p.privacy,
  coalesce(m.role, 'user') as role,
  coalesce(m.verified, false) as verified,
  m.verified_icon,
  coalesce(m.banned_until > now(), false) as suspended,
  coalesce(m.muted_until > now(), false) as muted,
  case when z.fz then coalesce(m.frozen->>'username', p.username) else p.username end as username,
  case when z.fz then m.frozen->>'display_name' else p.display_name end as display_name,
  case when z.fz then m.frozen->>'avatar_url' else p.avatar_url end as avatar_url,
  case when z.fz then m.frozen->>'bio' else p.bio end as bio,
  case when z.fz then m.frozen->>'banner_url' else p.banner_url end as banner_url,
  case when z.fz then m.frozen->'public_data' else p.public_data end as public_data
from public.profiles p
left join public.moderation m on m.user_id = p.id
cross join lateral (select coalesce(m.muted_until > now() and m.frozen is not null, false) as fz) z;
revoke all on public.treesh_pub from anon, authenticated;

-- usernames held by a muted account stay taken
create or replace function public.username_available(name text)
returns boolean language sql security definer set search_path = public stable as $$
  select not exists (select 1 from public.profiles where username = lower(trim(name)) and id is distinct from auth.uid())
     and not exists (select 1 from public.moderation m where m.muted_until > now() and m.frozen->>'username' = lower(trim(name)) and m.user_id is distinct from auth.uid());
$$;
revoke all on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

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

-- 7) someone's page, filtered by their privacy choices (staff see everything)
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
revoke all on function public.get_user_profile(text) from public;
grant execute on function public.get_user_profile(text) to anon, authenticated;

-- 8) friend requests
create or replace function public.send_friend_request(target uuid)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); rel text;
begin
  if me is null then raise exception 'not signed in'; end if;
  if target is null or target = me or not exists (select 1 from public.profiles where id = target) then raise exception 'That person isn''t on Treesh'; end if;
  rel := public.treesh_relation(me, target);
  if rel in ('blocked', 'blocked_me') then raise exception 'You can''t add this person'; end if;
  if rel = 'friends' or rel = 'outgoing' then return rel; end if;
  if rel = 'incoming' then
    update public.friendships set status = 'accepted' where requester = target and addressee = me;
    return 'friends';
  end if;
  if (select count(*) from public.friendships where requester = me and status = 'pending' and created_at > now() - interval '1 day') >= 100 then
    raise exception 'Too many friend requests today. Try again tomorrow';
  end if;
  insert into public.friendships (requester, addressee) values (me, target) on conflict do nothing;
  return 'outgoing';
end; $$;

create or replace function public.respond_friend_request(other uuid, accept boolean)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if accept then
    update public.friendships set status = 'accepted' where requester = other and addressee = me and status = 'pending';
  else
    delete from public.friendships where requester = other and addressee = me and status = 'pending';
  end if;
  return public.treesh_relation(me, other);
end; $$;

create or replace function public.remove_friend(other uuid)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from public.friendships where (requester = me and addressee = other) or (requester = other and addressee = me);
  return public.treesh_relation(me, other);
end; $$;

-- 9) blocking (also ends any friendship or request)
create or replace function public.block_user(target uuid)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if target is null or target = me then raise exception 'You can''t block yourself'; end if;
  insert into public.blocks (blocker, blocked) values (me, target) on conflict do nothing;
  delete from public.friendships where (requester = me and addressee = target) or (requester = target and addressee = me);
  return 'blocked';
end; $$;

create or replace function public.unblock_user(target uuid)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from public.blocks where blocker = me and blocked = target;
  return public.treesh_relation(me, target);
end; $$;

-- 10) my friends, requests and blocked list
drop function if exists public.my_friends();
create function public.my_friends()
returns table (id uuid, username text, display_name text, avatar_url text, relation text, role text, verified boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  return query
    select x.id, x.username, x.display_name, x.avatar_url, x.relation, x.role, x.verified from (
      select p.id, p.username, p.display_name, p.avatar_url,
             case when f.status = 'accepted' then 'friends' when f.requester = me then 'outgoing' else 'incoming' end as relation,
             p.role, p.verified
      from public.friendships f
      join public.treesh_pub p on p.id = case when f.requester = me then f.addressee else f.requester end
      where f.requester = me or f.addressee = me
      union all
      select p.id, p.username, p.display_name, p.avatar_url, 'blocked' as relation, p.role, p.verified
      from public.blocks b join public.treesh_pub p on p.id = b.blocked
      where b.blocker = me
    ) x
    order by x.relation, x.username;
end; $$;

-- 11) my own account status (role, badges, ban, mute, staff edits)
create or replace function public.my_status()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); m public.moderation%rowtype; p public.profiles%rowtype;
begin
  if me is null then return null; end if;
  select * into m from public.moderation where user_id = me;
  select * into p from public.profiles where id = me;
  return jsonb_build_object(
    'role', coalesce(m.role, 'user'), 'verified', coalesce(m.verified, false), 'verified_icon', case when m.verified then m.verified_icon end,
    'banned_until', case when m.banned_until > now() then m.banned_until end, 'ban_reason', case when m.banned_until > now() then m.ban_reason end,
    'muted_until', case when m.muted_until > now() then m.muted_until end, 'mute_reason', case when m.muted_until > now() then m.mute_reason end,
    'mod_rev', coalesce(m.mod_rev, 0), 'mod_edits', m.mod_edits,
    'profile', jsonb_build_object('username', p.username, 'display_name', p.display_name, 'bio', p.bio, 'avatar_url', p.avatar_url, 'banner_url', p.banner_url));
end; $$;

-- the app calls this after it has applied a staff edit on the user's device
create or replace function public.ack_mod_edits(rev int)
returns void language sql security definer set search_path = public as $$
  update public.moderation set mod_edits = null where user_id = auth.uid() and mod_rev = rev;
$$;

-- 12) staff tools. Admins: everything. Moderators: no bans, no deletes, no verification, no roles, nothing against admins.
create or replace function public.treesh_guard(target uuid, need_admin boolean, allow_self boolean)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); ar text; tr text;
begin
  if me is null then raise exception 'not signed in'; end if;
  ar := public.treesh_role(me);
  if ar = 'user' then raise exception 'Only Treesh staff can do that'; end if;
  if need_admin and ar <> 'admin' then raise exception 'Only admins can do that'; end if;
  if target is null or not exists (select 1 from auth.users where id = target) then raise exception 'That account doesn''t exist'; end if;
  if target = me and not allow_self then raise exception 'You can''t do that to your own account'; end if;
  tr := public.treesh_role(target);
  if ar = 'moderator' and tr = 'admin' then raise exception 'Moderators can''t moderate admins'; end if;
  insert into public.moderation (user_id) values (target) on conflict do nothing;
  return ar;
end; $$;
create or replace function public.treesh_log(target uuid, action text, detail jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.mod_log (actor, target, target_name, action, detail)
  values (auth.uid(), target, (select username from public.profiles where id = target), action, detail);
$$;
revoke all on function public.treesh_guard(uuid, boolean, boolean) from public, anon, authenticated;
revoke all on function public.treesh_log(uuid, text, jsonb) from public, anon, authenticated;

create or replace function public.staff_set_ban(target uuid, until timestamptz, reason text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
begin
  perform public.treesh_guard(target, true, false);
  if until is not null and until <= now() then raise exception 'Pick a time in the future'; end if;
  update public.moderation set banned_until = until, ban_reason = case when until is null then null else left(nullif(trim(reason), ''), 300) end, updated_at = now() where user_id = target;
  update auth.users set banned_until = until where id = target;
  if until is not null then delete from auth.sessions where user_id = target; end if;
  perform public.treesh_log(target, case when until is null then 'unban' else 'ban' end, jsonb_build_object('until', until, 'reason', reason));
  return jsonb_build_object('banned_until', until);
end; $$;

create or replace function public.staff_set_mute(target uuid, until timestamptz, reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cur public.moderation%rowtype; p public.profiles%rowtype;
begin
  perform public.treesh_guard(target, false, false);
  if until is not null and until <= now() then raise exception 'Pick a time in the future'; end if;
  select * into cur from public.moderation where user_id = target;
  select * into p from public.profiles where id = target;
  if until is null then
    update public.moderation set muted_until = null, mute_reason = null, frozen = null, updated_at = now() where user_id = target;
  else
    update public.moderation set muted_until = until, mute_reason = left(nullif(trim(reason), ''), 300),
      frozen = case when cur.muted_until > now() and cur.frozen is not null then cur.frozen
               else jsonb_build_object('username', p.username, 'display_name', p.display_name, 'avatar_url', p.avatar_url, 'bio', p.bio, 'banner_url', p.banner_url, 'public_data', p.public_data) end,
      updated_at = now()
    where user_id = target;
  end if;
  perform public.treesh_log(target, case when until is null then 'unmute' else 'mute' end, jsonb_build_object('until', until, 'reason', reason));
  return jsonb_build_object('muted_until', until);
end; $$;

-- changes: {"display_name","username","bio","remove_avatar","remove_banner",
--   "birthday" (device), "pd_set" {k:v}, "pd_remove" [keys], "pl_remove" [playlist ids], "ly_remove" [song ids], "hide" [sections],
--   "remove_talents","remove_favs","remove_custom","remove_space","reset_accent" (device)}
create or replace function public.staff_edit_profile(target uuid, changes jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v text; fz boolean; pd jsonb; k text; old jsonb; ce jsonb;
begin
  perform public.treesh_guard(target, false, false);
  select coalesce(muted_until > now() and frozen is not null, false) into fz from public.moderation where user_id = target;
  if changes ? 'display_name' then
    v := left(trim(coalesce(changes->>'display_name', '')), 40);
    if length(v) < 1 then raise exception 'Enter a name'; end if;
    update public.profiles set display_name = v, public_data = jsonb_set(coalesce(public_data, '{}'::jsonb), '{nickname}', to_jsonb(v)) where id = target;
    if fz then update public.moderation set frozen = jsonb_set(jsonb_set(frozen, '{display_name}', to_jsonb(v)), '{public_data}', jsonb_set(coalesce(frozen->'public_data', '{}'::jsonb), '{nickname}', to_jsonb(v))) where user_id = target; end if;
  end if;
  if changes ? 'username' then
    v := lower(trim(both '@' from trim(coalesce(changes->>'username', ''))));
    if v !~ '^[a-z0-9_.]{3,20}$' then raise exception 'Usernames need 3-20 letters, numbers, _ or .'; end if;
    if exists (select 1 from public.profiles where username = v and id <> target)
       or exists (select 1 from public.moderation where muted_until > now() and frozen->>'username' = v and user_id <> target) then
      raise exception 'That username is taken';
    end if;
    update public.profiles set username = v where id = target;
    if fz then update public.moderation set frozen = jsonb_set(frozen, '{username}', to_jsonb(v)) where user_id = target; end if;
  end if;
  if changes ? 'bio' then
    v := nullif(left(trim(coalesce(changes->>'bio', '')), 160), '');
    update public.profiles set bio = v where id = target;
    if fz then update public.moderation set frozen = jsonb_set(frozen, '{bio}', coalesce(to_jsonb(v), 'null'::jsonb)) where user_id = target; end if;
  end if;
  if coalesce((changes->>'remove_avatar')::boolean, false) then
    update public.profiles set avatar_url = null where id = target;
    if fz then update public.moderation set frozen = jsonb_set(frozen, '{avatar_url}', 'null'::jsonb) where user_id = target; end if;
  end if;
  if coalesce((changes->>'remove_banner')::boolean, false) then
    update public.profiles set banner_url = null where id = target;
    if fz then update public.moderation set frozen = jsonb_set(frozen, '{banner_url}', 'null'::jsonb) where user_id = target; end if;
  end if;
  -- the public page: set or delete keys, drop single playlists / saved lyrics, hide sections
  select coalesce(public_data, '{}'::jsonb) into pd from public.profiles where id = target;
  if jsonb_typeof(changes->'pd_set') = 'object' then pd := pd || (changes->'pd_set'); end if;
  if jsonb_typeof(changes->'pd_remove') = 'array' then pd := pd - array(select jsonb_array_elements_text(changes->'pd_remove')); end if;
  if jsonb_typeof(changes->'pl_remove') = 'array' and jsonb_typeof(pd->'playlists') = 'array' then
    pd := jsonb_set(pd, '{playlists}', coalesce((select jsonb_agg(x) from jsonb_array_elements(pd->'playlists') x where not (changes->'pl_remove') ? (x->>'id')), '[]'::jsonb));
  end if;
  if jsonb_typeof(changes->'ly_remove') = 'array' and jsonb_typeof(pd->'lyrics') = 'array' then
    pd := jsonb_set(pd, '{lyrics}', coalesce((select jsonb_agg(x) from jsonb_array_elements(pd->'lyrics') x where not (changes->'ly_remove') ? (x->>'id')), '[]'::jsonb));
  end if;
  if changes ?| array['pd_set', 'pd_remove', 'pl_remove', 'ly_remove'] then
    update public.profiles set public_data = pd where id = target;
    if fz then update public.moderation set frozen = jsonb_set(frozen, '{public_data}', pd) where user_id = target; end if;
  end if;
  if jsonb_typeof(changes->'hide') = 'array' then
    for k in select jsonb_array_elements_text(changes->'hide') loop
      update public.profiles set privacy = jsonb_set(coalesce(privacy, '{}'::jsonb), array[k], '"me"'::jsonb) where id = target;
    end loop;
  end if;
  -- list edits add up until their device applies them (two deleted playlists stay two)
  select coalesce(mod_edits, '{}'::jsonb) into old from public.moderation where user_id = target;
  ce := changes - 'pd_set';
  foreach k in array array['pl_remove', 'ly_remove', 'hide', 'pd_remove'] loop
    if jsonb_typeof(ce->k) = 'array' and jsonb_typeof(old->k) = 'array' then
      ce := jsonb_set(ce, array[k], (select coalesce(jsonb_agg(x), '[]'::jsonb) from (select jsonb_array_elements(old->k) x union select jsonb_array_elements(ce->k)) t));
    end if;
  end loop;
  update public.moderation set mod_rev = mod_rev + 1, mod_edits = old || ce, updated_at = now() where user_id = target;
  perform public.treesh_log(target, 'edit', changes - 'pd_set');
  return jsonb_build_object('ok', true);
end; $$;

create or replace function public.staff_set_verified(target uuid, on_off boolean, icon text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.treesh_guard(target, true, true);
  update public.moderation set verified = on_off, verified_icon = case when on_off then nullif(trim(coalesce(icon, '')), '') end, updated_at = now() where user_id = target;
  perform public.treesh_log(target, case when on_off then 'verify' else 'unverify' end, jsonb_build_object('icon', icon));
  return jsonb_build_object('verified', on_off);
end; $$;

-- admins can make anyone (except themselves) a member, moderator or admin
create or replace function public.staff_set_role(target uuid, new_role text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cur text;
begin
  perform public.treesh_guard(target, true, false);
  if new_role not in ('user', 'moderator', 'admin') then raise exception 'Pick member, moderator or admin'; end if;
  cur := public.treesh_role(target);
  if cur = new_role then return jsonb_build_object('role', cur); end if;
  update public.moderation set role = new_role, updated_at = now() where user_id = target;
  perform public.treesh_log(target, case when new_role = 'admin' then 'make_admin' when new_role = 'moderator' then 'make_mod' when cur = 'admin' then 'remove_admin' else 'remove_mod' end, jsonb_build_object('from', cur));
  return jsonb_build_object('role', new_role);
end; $$;

create or replace function public.staff_delete_user(target uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  perform public.treesh_guard(target, true, false);
  if public.treesh_role(target) = 'admin' then raise exception 'Admins can only be removed in the Supabase SQL editor'; end if;
  perform public.treesh_log(target, 'delete', null);
  delete from public.user_data where user_id = target;
  delete from public.profiles where id = target;
  delete from auth.users where id = target;
end; $$;

-- staff lists: 'suspended' | 'muted' | 'staff' | 'verified'
create or replace function public.staff_list(kind text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.treesh_is_staff(auth.uid()) then raise exception 'Only Treesh staff can do that'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'username', p.username, 'display_name', p.display_name, 'avatar_url', p.avatar_url,
      'role', m.role, 'verified', m.verified, 'verified_icon', m.verified_icon, 'banned_until', m.banned_until, 'ban_reason', m.ban_reason,
      'muted_until', m.muted_until, 'mute_reason', m.mute_reason) order by m.updated_at desc), '[]'::jsonb)
    into r
    from public.moderation m join public.profiles p on p.id = m.user_id
    where case kind
      when 'suspended' then m.banned_until > now()
      when 'muted' then m.muted_until > now()
      when 'staff' then m.role in ('moderator', 'admin')
      when 'verified' then m.verified
      else false end;
  return r;
end; $$;

-- every account for the All users page: filt 'all'|'active'|'inactive'|'new'|'setup'|'banned'|'muted'|'verified'|'staff',
-- sort_by 'new'|'old'|'seen'|'az'. last_seen = last sign-in or last settings sync. Emails only go to admins.
create or replace function public.staff_users(filt text, sort_by text, q text, lim int, skip int)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare ar text := public.treesh_role(auth.uid()); adm boolean; qq text; r jsonb;
begin
  if auth.uid() is null or ar not in ('moderator', 'admin') then raise exception 'Only Treesh staff can do that'; end if;
  adm := ar = 'admin';
  qq := lower(trim(both '@' from trim(coalesce(q, ''))));
  lim := least(greatest(coalesce(lim, 50), 1), 200); skip := greatest(coalesce(skip, 0), 0);
  with base as (
    select u.id, u.email, u.created_at, (u.email_confirmed_at is not null) as confirmed,
      nullif(greatest(coalesce(u.last_sign_in_at, '-infinity'::timestamptz), coalesce(ud.updated_at, '-infinity'::timestamptz)), '-infinity'::timestamptz) as last_seen,
      p.username, p.display_name, p.avatar_url, coalesce(m.role, 'user') as role, coalesce(m.verified, false) as verified, m.verified_icon,
      case when m.banned_until > now() then m.banned_until end as banned_until, case when m.muted_until > now() then m.muted_until end as muted_until
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.user_data ud on ud.user_id = u.id
    left join public.moderation m on m.user_id = u.id
  ), b as (
    select * from base where qq = '' or position(qq in lower(coalesce(username, ''))) > 0 or position(qq in lower(coalesce(display_name, ''))) > 0
      or (adm and position(qq in lower(coalesce(email, ''))) > 0)
  ), f as (
    select * from b where case coalesce(filt, 'all')
      when 'active' then last_seen > now() - interval '30 days'
      when 'inactive' then last_seen is null or last_seen <= now() - interval '30 days'
      when 'new' then created_at > now() - interval '7 days'
      when 'setup' then username is null
      when 'banned' then banned_until is not null
      when 'muted' then muted_until is not null
      when 'verified' then verified
      when 'staff' then role in ('moderator', 'admin')
      else true end
  ), pg as (
    select f.*, row_number() over (order by
      case when sort_by = 'old' then created_at end asc,
      case when sort_by = 'seen' then last_seen end desc nulls last,
      case when sort_by = 'az' then lower(coalesce(display_name, username)) end asc nulls last,
      created_at desc, id) as rn
    from f
  )
  select jsonb_build_object(
    'total', (select count(*) from f),
    'counts', (select jsonb_build_object('all', count(*),
      'active', count(*) filter (where last_seen > now() - interval '30 days'),
      'inactive', count(*) filter (where last_seen is null or last_seen <= now() - interval '30 days'),
      'new', count(*) filter (where created_at > now() - interval '7 days'),
      'setup', count(*) filter (where username is null),
      'banned', count(*) filter (where banned_until is not null),
      'muted', count(*) filter (where muted_until is not null),
      'verified', count(*) filter (where verified),
      'staff', count(*) filter (where role in ('moderator', 'admin'))) from b),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'username', username, 'display_name', display_name, 'avatar_url', avatar_url,
        'email', case when adm then email end, 'confirmed', confirmed, 'created_at', created_at, 'last_seen', last_seen, 'role', role,
        'verified', verified, 'verified_icon', verified_icon, 'banned_until', banned_until, 'muted_until', muted_until) order by rn)
      from pg where rn > skip and rn <= skip + lim), '[]'::jsonb))
  into r;
  return r;
end; $$;
revoke all on function public.staff_users(text, text, text, int, int) from public, anon;
grant execute on function public.staff_users(text, text, text, int, int) to authenticated;

create or replace function public.staff_log(lim int)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.treesh_is_staff(auth.uid()) then raise exception 'Only Treesh staff can do that'; end if;
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r from (
    select l.id, l.action, l.detail, l.created_at, l.target_name,
           (select username from public.profiles where id = l.target) as target_username,
           (select username from public.profiles where id = l.actor) as actor_username
    from public.mod_log l order by l.created_at desc limit least(greatest(coalesce(lim, 50), 1), 200)) x;
  return r;
end; $$;

-- 13) staff can clean up photos (avatars bucket), admins can clean up a deleted account's files
drop policy if exists "avatar_staff_select" on storage.objects;
create policy "avatar_staff_select" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and public.treesh_is_staff(auth.uid()));
drop policy if exists "avatar_staff_delete" on storage.objects;
create policy "avatar_staff_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and public.treesh_is_staff(auth.uid()));
drop policy if exists "tdata_admin_select" on storage.objects;
create policy "tdata_admin_select" on storage.objects for select to authenticated
  using (bucket_id = 'treesh-data' and public.treesh_role(auth.uid()) = 'admin');
drop policy if exists "tdata_admin_delete" on storage.objects;
create policy "tdata_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'treesh-data' and public.treesh_role(auth.uid()) = 'admin');

-- 14) permissions
revoke all on function public.send_friend_request(uuid) from public, anon;
revoke all on function public.respond_friend_request(uuid, boolean) from public, anon;
revoke all on function public.remove_friend(uuid) from public, anon;
revoke all on function public.block_user(uuid) from public, anon;
revoke all on function public.unblock_user(uuid) from public, anon;
revoke all on function public.my_friends() from public, anon;
revoke all on function public.my_status() from public, anon;
revoke all on function public.ack_mod_edits(int) from public, anon;
revoke all on function public.staff_set_ban(uuid, timestamptz, text) from public, anon;
revoke all on function public.staff_set_mute(uuid, timestamptz, text) from public, anon;
revoke all on function public.staff_edit_profile(uuid, jsonb) from public, anon;
revoke all on function public.staff_set_verified(uuid, boolean, text) from public, anon;
revoke all on function public.staff_set_role(uuid, text) from public, anon;
revoke all on function public.staff_delete_user(uuid) from public, anon;
revoke all on function public.staff_list(text) from public, anon;
revoke all on function public.staff_log(int) from public, anon;
grant execute on function public.send_friend_request(uuid) to authenticated;
grant execute on function public.respond_friend_request(uuid, boolean) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
grant execute on function public.block_user(uuid) to authenticated;
grant execute on function public.unblock_user(uuid) to authenticated;
grant execute on function public.my_friends() to authenticated;
grant execute on function public.my_status() to authenticated;
grant execute on function public.ack_mod_edits(int) to authenticated;
grant execute on function public.staff_set_ban(uuid, timestamptz, text) to authenticated;
grant execute on function public.staff_set_mute(uuid, timestamptz, text) to authenticated;
grant execute on function public.staff_edit_profile(uuid, jsonb) to authenticated;
grant execute on function public.staff_set_verified(uuid, boolean, text) to authenticated;
grant execute on function public.staff_set_role(uuid, text) to authenticated;
grant execute on function public.staff_delete_user(uuid) to authenticated;
grant execute on function public.staff_list(text) to authenticated;
grant execute on function public.staff_log(int) to authenticated;

-- PART 3: notifications (friend activity + staff actions, live)
-- Treesh notifications: friend activity + staff actions on your account, delivered live.
-- Run in Supabase Dashboard -> SQL Editor AFTER supabase_social.sql (or the all-in-one file). Safe to run again.

-- 1) one row per alert, only its owner can read it
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  actor uuid,
  data jsonb not null default '{}'::jsonb,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_id_idx on public.notifications (user_id, id desc);

alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
drop policy if exists "notifications_own_select" on public.notifications;
create policy "notifications_own_select" on public.notifications for select to authenticated using (user_id = auth.uid());

-- 2) live delivery (Supabase Realtime)
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications') then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;

-- 3) internal helper: writes one alert (never breaks the action that caused it)
create or replace function public.treesh_notify(uid uuid, k text, who uuid, extra jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare un text; dn text; av text;
begin
  if uid is null or uid = who then return; end if;
  if not exists (select 1 from auth.users where id = uid) then return; end if;
  if who is not null then
    select t.username, t.display_name, t.avatar_url into un, dn, av from public.treesh_pub t where t.id = who;
  end if;
  -- one alert per person + kind per 10 minutes (add / cancel / add loops don't spam)
  if k <> 'staff' then
    delete from public.notifications n where n.user_id = uid and n.kind = k and n.actor is not distinct from who and n.created_at > now() - interval '10 minutes';
  end if;
  insert into public.notifications (user_id, kind, actor, data)
  values (uid, k, who, coalesce(extra, '{}'::jsonb) || case when who is null then '{}'::jsonb else jsonb_build_object('username', un, 'display_name', dn, 'avatar_url', av) end);
  -- keep the newest 300 per person
  delete from public.notifications where id in (select id from public.notifications where user_id = uid order by id desc offset 300);
exception when others then null;
end; $$;
revoke all on function public.treesh_notify(uuid, text, uuid, jsonb) from public, anon, authenticated;

-- 4) friend activity
create or replace function public.treesh_friend_notify()
returns trigger language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); other uuid;
begin
  if tg_op = 'INSERT' then
    if new.status = 'pending' then perform public.treesh_notify(new.addressee, 'friend_request', new.requester, null); end if;
    return null;
  elsif tg_op = 'UPDATE' then
    if old.status = 'pending' and new.status = 'accepted' then perform public.treesh_notify(new.requester, 'friend_accepted', new.addressee, null); end if;
    return null;
  end if;
  -- DELETE: only when one of the two did it (skips account deletions and blocks)
  if me is null or me not in (old.requester, old.addressee) then return null; end if;
  if not exists (select 1 from auth.users where id = me) or not exists (select 1 from public.profiles where id = me) then return null; end if;
  if exists (select 1 from public.blocks b where (b.blocker = old.requester and b.blocked = old.addressee) or (b.blocker = old.addressee and b.blocked = old.requester)) then return null; end if;
  other := case when me = old.requester then old.addressee else old.requester end;
  if old.status = 'accepted' then perform public.treesh_notify(other, 'friend_removed', me, null);
  elsif me = old.addressee then perform public.treesh_notify(other, 'friend_declined', me, null);
  else perform public.treesh_notify(other, 'request_cancelled', me, null);
  end if;
  return null;
exception when others then return null;
end; $$;
drop trigger if exists treesh_friend_notify on public.friendships;
create trigger treesh_friend_notify after insert or update or delete on public.friendships
  for each row execute function public.treesh_friend_notify();

-- 5) staff actions on your account (ban, mute, edits, verified, roles). Staff names stay private.
create or replace function public.treesh_staff_notify()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.target is null or new.action = 'delete' or new.action like 'report\_%' then return null; end if;
  perform public.treesh_notify(new.target, 'staff', null, jsonb_build_object('action', new.action, 'detail', new.detail));
  return null;
exception when others then return null;
end; $$;
drop trigger if exists treesh_staff_notify on public.mod_log;
create trigger treesh_staff_notify after insert on public.mod_log
  for each row execute function public.treesh_staff_notify();

-- 6) what the app calls
create or replace function public.my_notifications(after_id bigint)
returns setof public.notifications language sql stable security definer set search_path = public as $$
  select * from (
    select * from public.notifications
    where user_id = auth.uid() and id > coalesce(after_id, 0)
    order by id desc limit 100
  ) x order by id;
$$;

create or replace function public.notif_mark(ids bigint[], is_read boolean)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.notifications set read = coalesce(is_read, true)
  where user_id = auth.uid() and (ids is null or id = any(ids));
  get diagnostics n = row_count; return n;
end; $$;

create or replace function public.notif_delete(ids bigint[])
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.notifications where user_id = auth.uid() and (ids is null or id = any(ids));
  get diagnostics n = row_count; return n;
end; $$;

revoke all on function public.my_notifications(bigint) from public, anon;
revoke all on function public.notif_mark(bigint[], boolean) from public, anon;
revoke all on function public.notif_delete(bigint[]) from public, anon;
grant execute on function public.my_notifications(bigint) to authenticated;
grant execute on function public.notif_mark(bigint[], boolean) to authenticated;
grant execute on function public.notif_delete(bigint[]) to authenticated;
-- Treesh: profile comments wall and profile view counter. Safe to run more than once.
create table if not exists public.profile_comments (
  id bigint generated always as identity primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  author uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  approved boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists profile_comments_owner on public.profile_comments (owner, id desc);
create index if not exists profile_comments_author on public.profile_comments (author, created_at desc);
create table if not exists public.profile_visits (
  owner uuid not null references auth.users(id) on delete cascade,
  visitor uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  primary key (owner, visitor, day)
);
-- no policies on purpose: only the functions below can touch these tables
alter table public.profile_comments enable row level security;
alter table public.profile_visits enable row level security;

create or replace function public.treesh_can_see(owner_id uuid, priv boolean)
returns boolean language sql stable security definer set search_path = public as $$
  select public.treesh_is_staff(auth.uid()) or (r not in ('blocked','blocked_me') and (r in ('self','friends') or not coalesce(priv,false)))
  from (select public.treesh_relation(auth.uid(), owner_id) as r) q;
$$;
revoke all on function public.treesh_can_see(uuid, boolean) from public, anon, authenticated;

create or replace function public.profile_wall(uname text, before_id bigint default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare p record; me uuid := auth.uid();
begin
  select * into p from public.treesh_pub t where t.username = lower(trim(uname));
  if not found or not public.treesh_can_see(p.id, p.is_private) then return null; end if;
  return jsonb_build_object(
    'views', (select count(*) from public.profile_visits v where v.owner = p.id),
    'total', (select count(*) from public.profile_comments c where c.owner = p.id and c.approved),
    'list', coalesce((select jsonb_agg(to_jsonb(x) order by x.id desc) from (
      select c.id, c.body, c.approved, c.created_at, a.username, a.display_name, a.avatar_url, (c.author = me or c.owner = me or public.treesh_is_staff(me)) as can_delete
      from public.profile_comments c join public.treesh_pub a on a.id = c.author
      where c.owner = p.id and (c.approved or p.id = me or c.author = me) and (before_id is null or c.id < before_id)
        and not exists (select 1 from public.blocks b where b.blocker = me and b.blocked = c.author)
      order by c.id desc limit 20) x), '[]'::jsonb));
end $$;

create or replace function public.profile_comment_add(uname text, comment_text text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p record; me uuid := auth.uid(); rel text; w jsonb; ok boolean;
begin
  if me is null then raise exception 'Sign in to leave a comment'; end if;
  if exists (select 1 from public.moderation m where m.user_id = me and (m.muted_until > now() or m.banned_until > now())) then raise exception 'You can''t comment right now'; end if;
  select * into p from public.treesh_pub t where t.username = lower(trim(uname));
  if not found or not public.treesh_can_see(p.id, p.is_private) then raise exception 'That profile isn''t available'; end if;
  rel := public.treesh_relation(me, p.id); w := coalesce(p.public_data->'space'->'x'->'wall', '{}'::jsonb);
  if rel in ('blocked','blocked_me') or coalesce((p.public_data->'space'->'hide'->>'wall')::boolean, false) then raise exception 'Comments are off on this profile'; end if;
  if rel not in ('self','friends') and coalesce(w->>'who','friends') <> 'all' then raise exception 'Only friends can comment here'; end if;
  if char_length(trim(coalesce(comment_text,''))) not between 1 and 500 then raise exception 'Write between 1 and 500 characters'; end if;
  if (select count(*) from public.profile_comments c where c.author = me and c.created_at > now() - interval '10 minutes') >= 10 then raise exception 'That''s a lot of comments. Try again in a few minutes'; end if;
  ok := rel = 'self' or not coalesce((w->>'ok')::boolean, false);
  insert into public.profile_comments (owner, author, body, approved) values (p.id, me, trim(comment_text), ok);
  return jsonb_build_object('approved', ok);
end $$;

create or replace function public.profile_comment_set(cid bigint, act text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c record; me uuid := auth.uid();
begin
  select * into c from public.profile_comments x where x.id = cid;
  if not found or me is null then raise exception 'That comment is gone'; end if;
  if act = 'approve' and c.owner = me then update public.profile_comments set approved = true where id = cid;
  elsif act = 'delete' and (c.owner = me or c.author = me or public.treesh_is_staff(me)) then delete from public.profile_comments where id = cid;
  else raise exception 'You can''t change that comment'; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.profile_visit(uname text)
returns void language plpgsql security definer set search_path = public as $$
declare p record; me uuid := auth.uid();
begin
  select * into p from public.treesh_pub t where t.username = lower(trim(uname));
  if not found or me is null or p.id = me or not public.treesh_can_see(p.id, p.is_private) then return; end if;
  insert into public.profile_visits (owner, visitor) values (p.id, me) on conflict do nothing;
end $$;

revoke all on function public.profile_wall(text, bigint), public.profile_comment_add(text, text), public.profile_comment_set(bigint, text), public.profile_visit(text) from public;
grant execute on function public.profile_wall(text, bigint) to anon, authenticated;
grant execute on function public.profile_comment_add(text, text), public.profile_comment_set(bigint, text), public.profile_visit(text) to authenticated;
notify pgrst, 'reload schema';

-- TREESH SHOP START
-- Treesh Starlites shop: wallet for purchased Starlites, payment orders you approve, items, gifts, birthdays. Safe to run more than once.
create table if not exists public.star_items (id text primary key, kind text not null, name text not null, price int not null, premium boolean not null, lim int, box text, qty int not null default 1);
create table if not exists public.star_packs (id text primary key, stars int not null, cents int not null);
insert into public.star_items (id,kind,name,price,premium,lim,box,qty) values
  ('fr-ember','frame','Ember Ring',2500,false,null,null,1),
  ('fr-tide','frame','Tide Ring',2500,false,null,null,1),
  ('fr-orbit','frame','Orbit',4500,false,null,null,1),
  ('fr-royal','frame','Royal Gold',9000,true,null,null,1),
  ('nm-gold','name','Gold Leaf',2000,false,null,null,1),
  ('nm-holo','name','Hologram',3500,false,null,null,1),
  ('nm-flame','name','Hot Type',3500,false,null,null,1),
  ('pg-petals','page','Falling Petals',3000,false,null,null,1),
  ('pg-fire','page','Fireflies',3000,false,null,null,1),
  ('pg-gold','page','Gold Rain',8000,true,null,null,1),
  ('bd-night','badge','Night Owl',1200,false,null,null,1),
  ('bd-woodz','badge','From the Woodz',1200,false,null,null,1),
  ('bd-backer','badge','Treesh Backer',1000,true,null,null,1),
  ('pl-gold','player','Gold Room',3000,false,null,null,1),
  ('pl-reef','player','Reef',3000,false,null,null,1),
  ('pl-cherry','player','Cherry Soda',3000,false,null,null,1),
  ('th-dusk','theme','Dusk',4000,false,null,null,1),
  ('th-moss','theme','Deep Woodz',4000,false,null,null,1),
  ('th-royal','theme','Velvet',9000,true,null,null,1),
  ('gf-rose','gift','Rose',300,false,null,null,1),
  ('gf-vinyl','gift','Vinyl',800,false,null,null,1),
  ('gf-cake','gift','Cake',600,false,null,null,1),
  ('gf-crown','gift','Crown',2000,false,null,null,1),
  ('gf-gem','gift','Diamond',6000,false,null,null,1),
  ('bo-hints','boost','Hint Pack',250,false,null,null,5),
  ('bo-streak','boost','Streak Saver',500,false,null,null,1),
  ('li-aurora','frame','Aurora Ring',5000,false,0,null,1),
  ('li-chrome','name','Liquid Chrome',5000,false,1,null,1),
  ('li-comet','page','Comets',5000,false,2,null,1),
  ('li-neon','player','Neon Alley',5000,false,3,null,1),
  ('mx-ghost','badge','Ghost',0,false,null,'c',1),
  ('mx-frost','frame','Frostbite',0,false,null,'c',1),
  ('mx-toxic','name','Toxic',0,false,null,'c',1),
  ('mx-bats','page','Moonlit',0,false,null,'r',1),
  ('mx-lava','player','Lava Lamp',0,false,null,'r',1),
  ('mx-prism','frame','Prism',0,false,null,'e',1)
on conflict (id) do update set kind=excluded.kind, name=excluded.name, price=excluded.price, premium=excluded.premium, lim=excluded.lim, box=excluded.box, qty=excluded.qty;
insert into public.star_packs (id,stars,cents) values
  ('p1',1000,99),
  ('p5',5500,499),
  ('p10',12000,999),
  ('p20',25000,1999),
  ('p50',70000,4999)
on conflict (id) do update set stars=excluded.stars, cents=excluded.cents;

create table if not exists public.star_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  bought int not null default 0 check (bought >= 0),
  bought_total int not null default 0,
  equip jsonb not null default '{}'::jsonb,
  last_birthday timestamptz
);
create table if not exists public.star_orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null unique, pack text not null, stars int not null, cents int not null,
  method text not null check (method in ('cashapp','current')),
  status text not null default 'open' check (status in ('open','sent','approved','declined','cancelled')),
  note text, created_at timestamptz not null default now(), sent_at timestamptz, decided_at timestamptz, decided_by uuid
);
create index if not exists star_orders_user on public.star_orders (user_id, id desc);
create index if not exists star_orders_status on public.star_orders (status, id);
create table if not exists public.star_owned (user_id uuid not null references auth.users(id) on delete cascade, item text not null references public.star_items(id), qty int not null default 1, created_at timestamptz not null default now(), primary key (user_id, item));
create table if not exists public.star_gifts (id bigint generated always as identity primary key, sender uuid not null references auth.users(id) on delete cascade, receiver uuid not null references auth.users(id) on delete cascade, item text not null references public.star_items(id), note text, created_at timestamptz not null default now());
alter table public.star_gifts add column if not exists status text not null default 'accepted' check (status in ('pending','accepted','returned'));
alter table public.star_gifts add column if not exists stars int not null default 0 check (stars >= 0);
alter table public.star_gifts add column if not exists earned int not null default 0;
alter table public.star_gifts add column if not exists bought int not null default 0;
alter table public.star_gifts add column if not exists back_seen boolean not null default false;
create index if not exists star_gifts_to on public.star_gifts (receiver, id desc);
create table if not exists public.star_ledger (id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade, rid uuid unique, kind text not null, ref text, bought int not null default 0, earned int not null default 0, result jsonb, created_at timestamptz not null default now());
-- no policies on purpose: only the functions below can touch these tables
alter table public.star_items enable row level security;
alter table public.star_packs enable row level security;
alter table public.star_wallets enable row level security;
alter table public.star_orders enable row level security;
alter table public.star_owned enable row level security;
alter table public.star_gifts enable row level security;
alter table public.star_ledger enable row level security;
revoke all on public.star_items, public.star_packs, public.star_wallets, public.star_orders, public.star_owned, public.star_gifts, public.star_ledger from anon, authenticated;

create or replace function public.shop_state()
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); w public.star_wallets%rowtype;
begin
  if me is null then raise exception 'Sign in to use the shop'; end if;
  insert into public.star_wallets (user_id) values (me) on conflict do nothing;
  select * into w from public.star_wallets where user_id = me;
  return jsonb_build_object('bought', w.bought, 'equip', w.equip,
    'owned', coalesce((select jsonb_object_agg(o.item, o.qty) from public.star_owned o where o.user_id = me and o.qty > 0), '{}'::jsonb),
    'orders', coalesce((select jsonb_agg(to_jsonb(x)) from (select id, code, pack, stars, cents, method, status, note, created_at from public.star_orders where user_id = me and status <> 'cancelled' order by id desc limit 20) x), '[]'::jsonb),
    'gifts', (select count(*) from public.star_gifts g where g.receiver = me and g.status = 'accepted'),
    'pending', coalesce((select jsonb_agg(to_jsonb(x)) from (select g.id, g.item, g.note, g.stars, g.earned + g.bought as total, a.username, a.display_name from public.star_gifts g join public.treesh_pub a on a.id = g.sender where g.receiver = me and g.status = 'pending' order by g.id desc limit 50) x), '[]'::jsonb),
    'back', coalesce((select jsonb_agg(to_jsonb(x)) from (select g.id, g.item, g.earned, g.bought from public.star_gifts g where g.sender = me and g.status = 'returned' and not g.back_seen limit 50) x), '[]'::jsonb));
end $$;

create or replace function public.shop_order(pack_id text, pay_with text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); p public.star_packs%rowtype; c text; r public.star_orders%rowtype;
begin
  if me is null then raise exception 'Sign in to buy Starlites'; end if;
  select * into p from public.star_packs where id = pack_id; if not found then raise exception 'That pack is gone'; end if;
  if pay_with not in ('cashapp','current') then raise exception 'Pick Cash App or Current'; end if;
  perform pg_advisory_xact_lock(hashtext('shop' || me::text));
  select * into r from public.star_orders where user_id = me and status = 'open' and pack = p.id and cents = p.cents and stars = p.stars order by id desc limit 1;
  if found then update public.star_orders set method = pay_with where id = r.id returning * into r;
  else
    if (select count(*) from public.star_orders where user_id = me and status in ('open','sent')) >= 5 then raise exception 'You have 5 orders waiting. Finish or cancel one first'; end if;
    loop
      c := 'TR-' || upper(translate(substr(md5(gen_random_uuid()::text), 1, 6), '01', 'XY'));
      exit when not exists (select 1 from public.star_orders where code = c);
    end loop;
    insert into public.star_orders (user_id, code, pack, stars, cents, method) values (me, c, p.id, p.stars, p.cents, pay_with) returning * into r;
  end if;
  return jsonb_build_object('id', r.id, 'code', r.code, 'pack', r.pack, 'stars', r.stars, 'cents', r.cents, 'method', r.method, 'status', r.status);
end $$;

create or replace function public.shop_order_set(oid bigint, act text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r public.star_orders%rowtype; a record;
begin
  select * into r from public.star_orders where id = oid and user_id = me for update;
  if not found then raise exception 'That order is gone'; end if;
  if act = 'sent' and r.status = 'open' then
    update public.star_orders set status = 'sent', sent_at = now() where id = oid;
    for a in select user_id from public.moderation where role = 'admin' loop
      perform public.treesh_notify(a.user_id, 'staff', null, jsonb_build_object('action', 'shop_new', 'detail', jsonb_build_object('code', r.code, 'cents', r.cents, 'method', r.method)));
    end loop;
  elsif act = 'cancel' and r.status = 'open' then update public.star_orders set status = 'cancelled' where id = oid;
  else raise exception 'That order can''t be changed now'; end if;
  return jsonb_build_object('ok', true);
end $$;

drop function if exists public.shop_buy(text,int,uuid,text,text);
create or replace function public.shop_buy(item_id text, use_bought int, rid uuid, to_user text default null, gift_note text default null, gift_stars int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); i public.star_items%rowtype; w public.star_wallets%rowtype; t record; cost int; res jsonb; ro float8; tier text; got text; old record;
begin
  if me is null then raise exception 'Sign in to use the shop'; end if;
  if rid is null then raise exception 'Try again'; end if;
  insert into public.star_wallets (user_id) values (me) on conflict do nothing;
  select * into w from public.star_wallets where user_id = me for update;
  select l.user_id, l.result into old from public.star_ledger l where l.rid = shop_buy.rid;
  if found then if old.user_id = me then return old.result; end if; raise exception 'Try again'; end if;
  if item_id = 'box' then
    if use_bought <> 0 then raise exception 'Mystery Boxes only take earned Starlites'; end if;
    cost := 1500; ro := random() * 100; tier := case when ro < 70 then 'c' when ro < 95 then 'r' else 'e' end;
    select x.id into got from public.star_items x where x.box is not null and not exists (select 1 from public.star_owned o where o.user_id = me and o.item = x.id) order by (x.box = tier) desc, random() limit 1;
    if got is null then raise exception 'You already have everything in the box'; end if;
    insert into public.star_owned (user_id, item) values (me, got);
  else
    select * into i from public.star_items where id = item_id;
    if not found or i.box is not null then raise exception 'That item isn''t for sale'; end if;
    if i.lim is not null and i.lim <> (floor(extract(epoch from now()) / 604800)::bigint % 4)::int then raise exception 'That drop has ended. It comes back around'; end if;
    cost := i.price;
    if coalesce(gift_stars, 0) <> 0 then
      if i.kind <> 'gift' then raise exception 'Try again'; end if;
      if gift_stars < 0 or gift_stars > 1000000 then raise exception 'You can add up to 1,000,000 Starlites'; end if;
      cost := cost + gift_stars;
    end if;
    if use_bought is null or use_bought < 0 or use_bought > cost then raise exception 'Try again'; end if;
    if i.premium and use_bought <> cost then raise exception 'This one needs purchased Starlites'; end if;
    if use_bought > w.bought then raise exception 'You don''t have enough purchased Starlites'; end if;
    if i.kind = 'gift' then
      select * into t from public.treesh_pub p where p.username = lower(trim(both '@' from trim(coalesce(to_user, ''))));
      if not found then raise exception 'We couldn''t find that person'; end if;
      if t.id = me then raise exception 'Pick a friend to send this to'; end if;
      if public.treesh_relation(me, t.id) <> 'friends' then raise exception 'You can only send gifts to friends'; end if;
      if (select count(*) from public.star_gifts g where g.sender = me and g.created_at > now() - interval '1 day') >= 30 then raise exception 'That''s 30 gifts today. Try again tomorrow'; end if;
      if gift_note is not null and to_regprocedure('public.treesh_text_check(text)') is not null then execute 'select public.treesh_text_check($1)' into tier using gift_note; if tier is not null then raise exception '%', case tier when 'link' then 'Links can''t be sent in gift notes' when 'html' then 'HTML can''t be sent in gift notes' else 'Gift notes can''t have strong language or adult content' end; end if; end if;
      insert into public.star_gifts (sender, receiver, item, note, status, stars, earned, bought) values (me, t.id, i.id, nullif(left(trim(coalesce(gift_note, '')), 80), ''), 'pending', coalesce(gift_stars, 0), cost - use_bought, use_bought);
      perform public.treesh_notify(t.id, 'gift', me, jsonb_build_object('item', i.id, 'name', i.name, 'total', cost, 'note', nullif(left(trim(coalesce(gift_note, '')), 80), '')));
    elsif i.kind = 'boost' then
      insert into public.star_owned as o (user_id, item, qty) values (me, i.id, i.qty) on conflict (user_id, item) do update set qty = o.qty + excluded.qty;
    else
      if exists (select 1 from public.star_owned o where o.user_id = me and o.item = i.id) then raise exception 'You already own this'; end if;
      insert into public.star_owned (user_id, item) values (me, i.id);
    end if;
    update public.star_wallets set bought = bought - use_bought where user_id = me;
    got := i.id;
  end if;
  res := jsonb_build_object('item', got, 'earned', cost - coalesce(use_bought, 0), 'bought', w.bought - coalesce(use_bought, 0));
  insert into public.star_ledger (user_id, rid, kind, ref, bought, earned, result) values (me, shop_buy.rid, 'buy', got, -coalesce(use_bought, 0), -(cost - coalesce(use_bought, 0)), res);
  return res;
end $$;

-- The person who got a gift decides. Purchased Starlites move here; earned ones are added in the app. Safe to call twice.
create or replace function public.shop_gift_answer(gift_id bigint, accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); g public.star_gifts%rowtype; who uuid;
begin
  if me is null then raise exception 'Sign in to use the shop'; end if;
  select * into g from public.star_gifts x where x.id = gift_id and x.receiver = me for update;
  if not found then raise exception 'That gift isn''t here anymore'; end if;
  if g.status = 'pending' then
    who := case when accept then me else g.sender end;
    update public.star_gifts set status = case when accept then 'accepted' else 'returned' end where id = g.id;
    if g.bought > 0 then
      insert into public.star_wallets (user_id) values (who) on conflict do nothing;
      update public.star_wallets set bought = star_wallets.bought + g.bought where user_id = who;
    end if;
    insert into public.star_ledger (user_id, kind, ref, bought, earned) values (who, case when accept then 'gift_in' else 'gift_back' end, g.id::text, g.bought, g.earned);
    if accept then perform public.treesh_notify(g.sender, 'gift', me, jsonb_build_object('action', 'accepted', 'item', g.item, 'name', (select i.name from public.star_items i where i.id = g.item))); end if;
    g.status := case when accept then 'accepted' else 'returned' end;
  end if;
  return jsonb_build_object('status', g.status, 'earned', g.earned, 'boughtin', g.bought, 'bought', coalesce((select w.bought from public.star_wallets w where w.user_id = me), 0));
end $$;

create or replace function public.shop_gift_back_seen(ids bigint[])
returns void language sql security definer set search_path = public as $$
  update public.star_gifts set back_seen = true where sender = auth.uid() and status = 'returned' and id = any(ids);
$$;

create or replace function public.shop_equip(slot text, item_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); e jsonb;
begin
  if slot not in ('frame','name','page','badge','player','theme') then raise exception 'Unknown slot'; end if;
  if item_id is not null and not exists (select 1 from public.star_owned o join public.star_items i on i.id = o.item where o.user_id = me and o.item = item_id and i.kind = slot and o.qty > 0) then raise exception 'You don''t own that yet'; end if;
  update public.star_wallets set equip = case when item_id is null then equip - slot else equip || jsonb_build_object(slot, item_id) end where user_id = me returning equip into e;
  return e;
end $$;

create or replace function public.shop_use(item_id text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.star_owned o set qty = o.qty - 1 from public.star_items i where i.id = o.item and i.kind = 'boost' and o.user_id = auth.uid() and o.item = item_id and o.qty > 0 returning o.qty into n;
  if n is null then raise exception 'You''re out of those'; end if;
  return n;
end $$;

create or replace function public.shop_profile(uname text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare p record;
begin
  select * into p from public.treesh_pub t where t.username = lower(trim(uname));
  if not found or not public.treesh_can_see(p.id, p.is_private) then return null; end if;
  return jsonb_build_object('equip', coalesce((select w.equip from public.star_wallets w where w.user_id = p.id), '{}'::jsonb),
    'gifts', coalesce((select jsonb_agg(to_jsonb(x)) from (select g.id, g.item, g.note, a.username, a.display_name from public.star_gifts g join public.treesh_pub a on a.id = g.sender where g.receiver = p.id and g.status = 'accepted' order by g.id desc limit 30) x), '[]'::jsonb));
end $$;

-- once a year per account, whatever birthday the device reports
create or replace function public.shop_birthday()
returns boolean language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); n int;
begin
  if me is null then return false; end if;
  insert into public.star_wallets (user_id) values (me) on conflict do nothing;
  update public.star_wallets set last_birthday = now() where user_id = me and (last_birthday is null or last_birthday < now() - interval '360 days');
  get diagnostics n = row_count;
  if n > 0 then insert into public.star_ledger (user_id, kind, earned) values (me, 'birthday', 3000); end if;
  return n > 0;
end $$;

create or replace function public.staff_shop_orders(which text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if public.treesh_role(auth.uid()) <> 'admin' then raise exception 'Only admins can do that'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x)) from (select o.id, o.code, o.stars, o.cents, o.method, o.status, o.note, o.created_at, o.sent_at, p.username, p.display_name from public.star_orders o left join public.profiles p on p.id = o.user_id
    where case when which = 'done' then o.status in ('approved','declined') else o.status in ('sent','open') end order by (o.status = 'sent') desc, coalesce(o.decided_at, o.sent_at, o.created_at) desc limit 100) x), '[]'::jsonb);
end $$;

create or replace function public.staff_shop_decide(oid bigint, ok boolean, why text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.star_orders%rowtype;
begin
  if public.treesh_role(auth.uid()) <> 'admin' then raise exception 'Only admins can do that'; end if;
  select * into r from public.star_orders where id = oid for update;
  if not found or r.status not in ('open','sent') then raise exception 'That order was already handled'; end if;
  update public.star_orders set status = case when ok then 'approved' else 'declined' end, note = nullif(left(trim(coalesce(why, '')), 160), ''), decided_at = now(), decided_by = auth.uid() where id = oid;
  if ok then
    insert into public.star_wallets as w (user_id, bought, bought_total) values (r.user_id, r.stars, r.stars) on conflict (user_id) do update set bought = w.bought + excluded.bought, bought_total = w.bought_total + excluded.bought_total;
    insert into public.star_ledger (user_id, kind, ref, bought) values (r.user_id, 'order', r.code, r.stars);
  end if;
  perform public.treesh_log(r.user_id, case when ok then 'shop_paid' else 'shop_declined' end, jsonb_build_object('code', r.code, 'amount', r.stars, 'reason', nullif(trim(coalesce(why, '')), '')));
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.shop_state(), public.shop_order(text,text), public.shop_order_set(bigint,text), public.shop_buy(text,int,uuid,text,text,int), public.shop_gift_answer(bigint,boolean), public.shop_gift_back_seen(bigint[]), public.shop_equip(text,text), public.shop_use(text), public.shop_birthday(), public.staff_shop_orders(text), public.staff_shop_decide(bigint,boolean,text), public.shop_profile(text) from public, anon;
grant execute on function public.shop_state(), public.shop_order(text,text), public.shop_order_set(bigint,text), public.shop_buy(text,int,uuid,text,text,int), public.shop_gift_answer(bigint,boolean), public.shop_gift_back_seen(bigint[]), public.shop_equip(text,text), public.shop_use(text), public.shop_birthday(), public.staff_shop_orders(text), public.staff_shop_decide(bigint,boolean,text) to authenticated;
grant execute on function public.shop_profile(text) to anon, authenticated;
notify pgrst, 'reload schema';

-- ===== LETTERS =====
-- Treesh: letters between people, and safer profile comments. Run after the main setup. Safe to run more than once.
create table if not exists public.treesh_safety (
  user_id uuid primary key references auth.users(id) on delete cascade,
  born date, edits int not null default 0,
  letters_from text not null default 'friends' check (letters_from in ('friends','all','none'))
);
create table if not exists public.letters (
  id bigint generated always as identity primary key,
  sender uuid not null references auth.users(id) on delete cascade,
  receiver uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 3000),
  look jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists letters_receiver on public.letters (receiver, id desc);
create index if not exists letters_sender on public.letters (sender, created_at desc);
-- no policies on purpose: only the functions below can touch these tables
alter table public.treesh_safety enable row level security;
alter table public.letters enable row level security;
revoke all on public.treesh_safety, public.letters from anon, authenticated;
alter table public.profile_comments add column if not exists look jsonb not null default '{}'::jsonb;

-- nobody counts as 18+ until a birthday says so
create or replace function public.treesh_adult(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select born <= current_date - interval '18 years' from public.treesh_safety where user_id = uid), false);
$$;

create or replace function public.treesh_text_check(t text)
returns text language plpgsql immutable set search_path = public as $$
declare raw text; a text; b text; c text;
begin
  raw := lower(regexp_replace(normalize(coalesce(t,''), NFKD), '[\u0300-\u036f\u200b-\u200f\u2060\ufeff\u00ad]', '', 'g'));
  raw := translate(raw, 'асеорхуікѕ', 'aceopxyiks');
  if raw ~ $re$<\s*[/!?]?\s*[a-z]|&(?:#[0-9]+|#x[0-9a-f]+|[a-z]+);$re$ then return 'html'; end if;
  if raw ~ $re$(?:https?|hxxps?|ftp)\s*:|www\s*\.|mailto:|javascript:|\]\s*\(|\y[a-z0-9-]+\.(?:com|net|org|io|co|gg|ly|app|dev|xyz|info|biz|tv|ai|uk|edu|gov|link|site|online|shop|store|club|live|page|cc|ru|cn|de|fr|ca)\y|\y[a-z0-9-]+\.[a-z]{2,6}/|\y[a-z0-9-]+\s*(?:\(dot\)|\[dot\]|\sdot\s)\s*(?:com|net|org|gg|io|co|app|me)\y$re$ then return 'link'; end if;
  a := regexp_replace(raw, '[*_~=|`]', '', 'g');
  b := translate(regexp_replace(a, '!(?=[a-z])', 'i', 'g'), '@$013457', 'asoieast');
  c := regexp_replace(b, '(?<![a-z])([a-z])[^a-z]+(?=[a-z](?![a-z]))', '\1', 'g');
  if raw ~ $re$\y(f[*#@$%!._-]+(?:c?k)?\w*|s[h]?[*#@$%!]+t\w*|b[i]?[*#@$%!]+(?:t?ch)\w*|n[*#@$%!]+(?:gg)?(?:a|er)s?|a[*#$%]{2,}\w*|p[*#$%]+ssy|d[*#$%]+ck)$re$ or a ~ $re$\y(f+u+c*k+\w*|motherf\w*|mf+er\w*|wtf|stfu|sh+i+t+(?!ake)\w*|bullsh\w*|b+i+t+c+h+\w*|n+i+g+g+(?:a|as|az|er|ers|uh)|f+a+g+(?:g+o+t\w*|s)?|c+u+n+t+\w*|puss(?:y|ies)|dick(?:s|head\w*)?|cock(?:s|suck\w*)?|whore\w*|slut\w*|ass(?:hole\w*|es)?|jackass\w*|dumbass\w*|bastard\w*|damn\w*|god\s?dam\w*|hoes?|thots?|twats?|wank\w*|pricks?|piss\w*|retard\w*|porn\w*|xxx+|nudes?|nudity|nsfw|sex(?:y|ual\w*|ting|t|ts)?|boob\w*|tits?|titt(?:y|ies)|(?:blow|hand|rim)\s?jobs?|dildo\w*|orgasm\w*|masturbat\w*|(?:jerk|jack)(?:ing)?\s?off|cum(?:s|ming|shot\w*)?|horny|erotic\w*|hentai|milfs?|penis\w*|vagina\w*|clit\w*|anal|anus|bdsm|onlyfans|rap(?:e|ed|ing|ist|ists)|kys|kill\s?your\s?self)\y$re$ or b ~ $re$\y(f+u+c*k+\w*|motherf\w*|mf+er\w*|wtf|stfu|sh+i+t+(?!ake)\w*|bullsh\w*|b+i+t+c+h+\w*|n+i+g+g+(?:a|as|az|er|ers|uh)|f+a+g+(?:g+o+t\w*|s)?|c+u+n+t+\w*|puss(?:y|ies)|dick(?:s|head\w*)?|cock(?:s|suck\w*)?|whore\w*|slut\w*|ass(?:hole\w*|es)?|jackass\w*|dumbass\w*|bastard\w*|damn\w*|god\s?dam\w*|hoes?|thots?|twats?|wank\w*|pricks?|piss\w*|retard\w*|porn\w*|xxx+|nudes?|nudity|nsfw|sex(?:y|ual\w*|ting|t|ts)?|boob\w*|tits?|titt(?:y|ies)|(?:blow|hand|rim)\s?jobs?|dildo\w*|orgasm\w*|masturbat\w*|(?:jerk|jack)(?:ing)?\s?off|cum(?:s|ming|shot\w*)?|horny|erotic\w*|hentai|milfs?|penis\w*|vagina\w*|clit\w*|anal|anus|bdsm|onlyfans|rap(?:e|ed|ing|ist|ists)|kys|kill\s?your\s?self)\y$re$ or c ~ $re$\y(f+u+c*k+\w*|motherf\w*|mf+er\w*|wtf|stfu|sh+i+t+(?!ake)\w*|bullsh\w*|b+i+t+c+h+\w*|n+i+g+g+(?:a|as|az|er|ers|uh)|f+a+g+(?:g+o+t\w*|s)?|c+u+n+t+\w*|puss(?:y|ies)|dick(?:s|head\w*)?|cock(?:s|suck\w*)?|whore\w*|slut\w*|ass(?:hole\w*|es)?|jackass\w*|dumbass\w*|bastard\w*|damn\w*|god\s?dam\w*|hoes?|thots?|twats?|wank\w*|pricks?|piss\w*|retard\w*|porn\w*|xxx+|nudes?|nudity|nsfw|sex(?:y|ual\w*|ting|t|ts)?|boob\w*|tits?|titt(?:y|ies)|(?:blow|hand|rim)\s?jobs?|dildo\w*|orgasm\w*|masturbat\w*|(?:jerk|jack)(?:ing)?\s?off|cum(?:s|ming|shot\w*)?|horny|erotic\w*|hentai|milfs?|penis\w*|vagina\w*|clit\w*|anal|anus|bdsm|onlyfans|rap(?:e|ed|ing|ist|ists)|kys|kill\s?your\s?self)\y$re$ then return 'adult'; end if;
  return null;
end $$;

-- only short known-shape values survive (paper, font, seal, border)
create or replace function public.treesh_look(l jsonb)
returns jsonb language sql immutable set search_path = public as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from jsonb_each_text(case when jsonb_typeof(l) = 'object' then l else '{}'::jsonb end)
  where key in ('paper','font','seal','deco') and value ~ '^[a-z]{1,16}$';
$$;

create or replace function public.treesh_age_set(birthday date)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); s record; minor boolean;
begin
  if me is null or birthday is null or birthday > current_date or birthday < date '1900-01-01' then return; end if;
  select * into s from public.treesh_safety where user_id = me for update;
  if not found or s.born is null then
    insert into public.treesh_safety (user_id, born) values (me, birthday) on conflict (user_id) do update set born = excluded.born; return;
  end if;
  if s.born = birthday then return; end if;
  minor := s.born > current_date - interval '18 years';
  -- an account that said it was under 18 can't edit its way to 18+
  if minor and birthday <= current_date - interval '18 years' then return; end if;
  if s.edits >= 2 and not (birthday > current_date - interval '18 years') then return; end if;
  update public.treesh_safety set born = birthday, edits = edits + 1 where user_id = me;
end $$;

create or replace function public.treesh_letters_purge()
returns void language sql security definer set search_path = public as $$
  delete from public.notifications n using public.letters l where l.read_at is null and l.created_at < now() - interval '30 days' and n.user_id = l.receiver and n.kind = 'letter' and n.data->>'letter' = l.id::text;
  delete from public.letters where read_at is null and created_at < now() - interval '30 days';
$$;

-- null when it's fine, otherwise the reason
create or replace function public.treesh_letter_block(me uuid, other uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare rel text; w text;
begin
  if exists (select 1 from public.moderation m where m.user_id = me and (m.muted_until > now() or m.banned_until > now())) then return 'You can''t send letters right now'; end if;
  rel := public.treesh_relation(me, other);
  if rel = 'self' then return 'You can''t write to yourself'; end if;
  if rel in ('blocked','blocked_me') then return 'You can''t write to this person'; end if;
  select letters_from into w from public.treesh_safety where user_id = other; w := coalesce(w, 'friends');
  if w = 'none' then return 'They aren''t taking letters right now'; end if;
  if rel <> 'friends' and (w <> 'all' or not public.treesh_adult(me) or not public.treesh_adult(other)) then return 'Only friends can send them letters'; end if;
  return null;
end $$;

create or replace function public.letter_can(uname text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare p record; me uuid := auth.uid(); why text;
begin
  if me is null then return jsonb_build_object('ok', false, 'why', 'Sign in to send letters'); end if;
  select * into p from public.treesh_pub t where t.username = lower(trim(uname)) and not t.suspended;
  if not found then return jsonb_build_object('ok', false, 'why', 'That person isn''t available'); end if;
  why := public.treesh_letter_block(me, p.id);
  return jsonb_build_object('ok', why is null, 'why', why, 'strong', public.treesh_adult(me) and public.treesh_adult(p.id));
end $$;

create or replace function public.letter_send(uname text, letter text, look jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p record; m record; me uuid := auth.uid(); why text; bad text; nid bigint; lk jsonb := public.treesh_look(look);
begin
  if me is null then return jsonb_build_object('sent', false, 'why', 'Sign in to send letters'); end if;
  select * into p from public.treesh_pub t where t.username = lower(trim(uname)) and not t.suspended;
  if not found then return jsonb_build_object('sent', false, 'why', 'That person isn''t available'); end if;
  why := public.treesh_letter_block(me, p.id);
  if why is not null then return jsonb_build_object('sent', false, 'why', why); end if;
  if char_length(trim(coalesce(letter,''))) not between 1 and 3000 then return jsonb_build_object('sent', false, 'why', 'Write between 1 and 3,000 characters'); end if;
  bad := public.treesh_text_check(letter);
  -- nothing below is saved when a check fails
  if bad in ('html','link') then return jsonb_build_object('sent', false, 'code', bad); end if;
  if bad = 'adult' and not (public.treesh_adult(me) and public.treesh_adult(p.id)) then return jsonb_build_object('sent', false, 'code', 'adult'); end if;
  if (select count(*) from public.letters l where l.sender = me and l.created_at > now() - interval '1 hour') >= 20
    or (select count(*) from public.letters l where l.sender = me and l.receiver = p.id and l.created_at > now() - interval '1 hour') >= 5 then
    return jsonb_build_object('sent', false, 'why', 'That''s a lot of letters. Try again in an hour'); end if;
  perform public.treesh_letters_purge();
  insert into public.letters (sender, receiver, body, look) values (me, p.id, trim(letter), lk) returning id into nid;
  select t.username, t.display_name, t.avatar_url into m from public.treesh_pub t where t.id = me;
  insert into public.notifications (user_id, kind, actor, data) values (p.id, 'letter', me, jsonb_build_object('letter', nid, 'look', lk, 'username', m.username, 'display_name', m.display_name, 'avatar_url', m.avatar_url));
  return jsonb_build_object('sent', true);
end $$;

create or replace function public.letter_box()
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign in to see your letters'; end if;
  perform public.treesh_letters_purge();
  return jsonb_build_object('from', coalesce((select letters_from from public.treesh_safety where user_id = me), 'friends'), 'adult', public.treesh_adult(me),
    'list', coalesce((select jsonb_agg(to_jsonb(x) order by x.id desc) from (
      select l.id, l.look, l.created_at, l.read_at, left(regexp_replace(l.body, '[*_~=#>]+|:[a-z]+:', '', 'g'), 90) as preview, char_length(l.body) > 90 as more, a.id as uid, a.username, a.display_name, a.avatar_url
      from public.letters l join public.treesh_pub a on a.id = l.sender
      where l.receiver = me and not exists (select 1 from public.blocks b where b.blocker = me and b.blocked = l.sender)
      order by l.id desc limit 100) x), '[]'::jsonb));
end $$;

create or replace function public.letter_read(lid bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r record;
begin
  update public.letters set read_at = coalesce(read_at, now()) where id = lid and receiver = auth.uid() and (read_at is not null or created_at >= now() - interval '30 days') returning body, look into r;
  if not found then return null; end if;
  return jsonb_build_object('body', r.body, 'look', r.look);
end $$;

create or replace function public.letter_toss(lid bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.letters where id = lid and receiver = auth.uid();
  delete from public.notifications where user_id = auth.uid() and kind = 'letter' and data->>'letter' = lid::text;
end $$;

create or replace function public.letter_from_set(who text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or who not in ('friends','all','none') then return; end if;
  insert into public.treesh_safety (user_id, letters_from) values (auth.uid(), who) on conflict (user_id) do update set letters_from = excluded.letters_from;
end $$;

-- comments: always approved by the owner first, never links, HTML or strong language (anyone of any age can read a profile)
drop function if exists public.profile_comment_add(text, text);
create or replace function public.profile_comment_add(uname text, comment_text text, look jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p record; m record; me uuid := auth.uid(); rel text; w jsonb; bad text;
begin
  if me is null then raise exception 'Sign in to leave a comment'; end if;
  if exists (select 1 from public.moderation x where x.user_id = me and (x.muted_until > now() or x.banned_until > now())) then raise exception 'You can''t comment right now'; end if;
  select * into p from public.treesh_pub t where t.username = lower(trim(uname));
  if not found or not public.treesh_can_see(p.id, p.is_private) then raise exception 'That profile isn''t available'; end if;
  rel := public.treesh_relation(me, p.id); w := coalesce(p.public_data->'space'->'x'->'wall', '{}'::jsonb);
  if rel in ('blocked','blocked_me') or coalesce((p.public_data->'space'->'hide'->>'wall')::boolean, false) then raise exception 'Comments are off on this profile'; end if;
  if rel not in ('self','friends') and coalesce(w->>'who','all') = 'friends' then raise exception 'Only friends can comment here'; end if;
  if char_length(trim(coalesce(comment_text,''))) not between 1 and 500 then raise exception 'Write between 1 and 500 characters'; end if;
  bad := public.treesh_text_check(comment_text);
  if bad is not null then return jsonb_build_object('sent', false, 'code', bad); end if;
  if (select count(*) from public.profile_comments c where c.author = me and c.created_at > now() - interval '10 minutes') >= 10 then raise exception 'That''s a lot of comments. Try again in a few minutes'; end if;
  insert into public.profile_comments (owner, author, body, approved, look) values (p.id, me, trim(comment_text), rel = 'self', public.treesh_look(look));
  if rel <> 'self' then
    select t.username, t.display_name, t.avatar_url into m from public.treesh_pub t where t.id = me;
    insert into public.notifications (user_id, kind, actor, data) values (p.id, 'comment', me, jsonb_build_object('username', m.username, 'display_name', m.display_name, 'avatar_url', m.avatar_url));
  end if;
  return jsonb_build_object('sent', true, 'approved', rel = 'self');
end $$;

create or replace function public.profile_wall(uname text, before_id bigint default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare p record; me uuid := auth.uid();
begin
  select * into p from public.treesh_pub t where t.username = lower(trim(uname));
  if not found or not public.treesh_can_see(p.id, p.is_private) then return null; end if;
  return jsonb_build_object(
    'views', (select count(*) from public.profile_visits v where v.owner = p.id),
    'total', (select count(*) from public.profile_comments c where c.owner = p.id and c.approved),
    'list', coalesce((select jsonb_agg(to_jsonb(x) order by x.id desc) from (
      select c.id, c.body, c.look, c.approved, c.created_at, a.username, a.display_name, a.avatar_url, (c.author = me or c.owner = me or public.treesh_is_staff(me)) as can_delete
      from public.profile_comments c join public.treesh_pub a on a.id = c.author
      where c.owner = p.id and (c.approved or p.id = me or c.author = me) and (before_id is null or c.id < before_id)
        and not exists (select 1 from public.blocks b where b.blocker = me and b.blocked = c.author)
      order by c.id desc limit 20) x), '[]'::jsonb));
end $$;

revoke all on function public.treesh_adult(uuid), public.treesh_text_check(text), public.treesh_look(jsonb), public.treesh_letters_purge(), public.treesh_letter_block(uuid, uuid) from public, anon, authenticated;
revoke all on function public.treesh_age_set(date), public.letter_can(text), public.letter_send(text, text, jsonb), public.letter_box(), public.letter_read(bigint), public.letter_toss(bigint), public.letter_from_set(text), public.profile_comment_add(text, text, jsonb), public.profile_wall(text, bigint) from public, anon;
grant execute on function public.treesh_age_set(date), public.letter_can(text), public.letter_send(text, text, jsonb), public.letter_box(), public.letter_read(bigint), public.letter_toss(bigint), public.letter_from_set(text), public.profile_comment_add(text, text, jsonb) to authenticated;
grant execute on function public.profile_wall(text, bigint) to anon, authenticated;

-- daily cleanup when pg_cron is on (letters are also cleaned up whenever anyone opens or sends one)
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $c$select cron.schedule('treesh-letters', '15 4 * * *', 'select public.treesh_letters_purge()')$c$;
  end if;
exception when others then null; end $$;
notify pgrst, 'reload schema';

-- ===== ICON APPLICATIONS =====
-- Treesh: people apply to become an Icon (music artist or model). Only admins can read applications. Safe to run more than once.
create table if not exists public.icon_applications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('artist','model')),
  status text not null default 'new' check (status in ('new','reviewing','approved','declined')),
  data jsonb not null, photos jsonb not null default '[]'::jsonb,
  reply text, created_at timestamptz not null default now(), decided_at timestamptz, decided_by uuid
);
create unique index if not exists icon_applications_open_idx on public.icon_applications (user_id, kind) where status in ('new','reviewing');
create index if not exists icon_applications_status_idx on public.icon_applications (status, id desc);
alter table public.icon_applications enable row level security;
revoke all on public.icon_applications from public, anon, authenticated;

insert into storage.buckets (id, name, public) values ('icon-applications', 'icon-applications', false) on conflict (id) do update set public = false;
drop policy if exists "icon_app_insert_own" on storage.objects;
create policy "icon_app_insert_own" on storage.objects for insert to authenticated with check (bucket_id = 'icon-applications' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "icon_app_select" on storage.objects;
create policy "icon_app_select" on storage.objects for select to authenticated using (bucket_id = 'icon-applications' and ((storage.foldername(name))[1] = auth.uid()::text or public.treesh_role(auth.uid()) = 'admin'));
drop policy if exists "icon_app_delete" on storage.objects;
create policy "icon_app_delete" on storage.objects for delete to authenticated using (bucket_id = 'icon-applications' and ((storage.foldername(name))[1] = auth.uid()::text or public.treesh_role(auth.uid()) = 'admin'));

create or replace function public.icon_apply(app_kind text, app jsonb, pics jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); yrs int; d jsonb := app; nid bigint; a record;
begin
  if me is null then raise exception 'Sign in to apply'; end if;
  if app_kind is null or app_kind not in ('artist','model') then raise exception 'Pick music artist or model'; end if;
  if app is null or jsonb_typeof(app) <> 'object' or octet_length(app::text) > 24000 then raise exception 'That application is too long'; end if;
  if exists (select 1 from public.moderation where user_id = me and banned_until > now()) then raise exception 'Your account can''t apply right now'; end if;
  if coalesce(trim(d->>'name'), '') = '' or coalesce(trim(d->>'legal'), '') = '' then raise exception 'Add your stage name and legal name'; end if;
  if coalesce(d->>'email', '') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Add an email we can reach you at'; end if;
  begin yrs := extract(year from age((d->>'birthday')::date)); exception when others then yrs := null; end;
  if yrs is null or yrs > 110 then raise exception 'Add your date of birth'; end if;
  if yrs < 13 then raise exception 'You need to be 13 or older to apply'; end if;
  if yrs < 18 then
    if coalesce(trim(d->>'guardian'), '') = '' or coalesce(trim(d->>'guardian-contact'), '') = '' then raise exception 'Add your parent or guardian''s name and contact'; end if;
    d := d - array['bust','waist','hips','inseam','bra'];
  end if;
  if (d->>'ok-true') is distinct from 'true' or (d->>'ok-photos') is distinct from 'true' then raise exception 'Tick both boxes to send your application'; end if;
  if pics is null or jsonb_typeof(pics) <> 'array' or jsonb_array_length(pics) not between 1 and 10 then raise exception 'Add between 1 and 10 photos'; end if;
  if exists (select 1 from jsonb_array_elements(pics) p where coalesce(p->>'path', '') not like me::text || '/%' or p->>'path' like '%..%') then raise exception 'Those photos aren''t yours'; end if;
  if exists (select 1 from public.icon_applications where user_id = me and kind = app_kind and status in ('new','reviewing')) then raise exception 'You already have an application in review'; end if;
  if (select count(*) from public.icon_applications where user_id = me and created_at > now() - interval '30 days') >= 4 then raise exception 'You''ve applied a few times lately. Try again next month'; end if;
  insert into public.icon_applications (user_id, kind, data, photos) values (me, app_kind, d, pics) returning id into nid;
  for a in select user_id from public.moderation where role = 'admin' loop perform public.treesh_notify(a.user_id, 'icon_app', me, jsonb_build_object('app', nid, 'type', app_kind, 'name', left(d->>'name', 60), 'step', 'new')); end loop;
  return jsonb_build_object('ok', true, 'id', nid);
end $$;

create or replace function public.icon_apply_mine()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'status', status, 'name', data->>'name', 'reply', reply, 'created_at', created_at) order by id desc), '[]'::jsonb) from public.icon_applications where user_id = auth.uid();
$$;

create or replace function public.icon_apply_withdraw(app_id bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p jsonb;
begin
  delete from public.icon_applications where id = app_id and user_id = auth.uid() and status in ('new','reviewing') returning photos into p;
  if p is null then raise exception 'That application can''t be withdrawn'; end if;
  return p;
end $$;

create or replace function public.staff_applications()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or public.treesh_role(auth.uid()) <> 'admin' then raise exception 'Only admins can do that'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x)) from (select a.id, a.user_id, a.kind, a.status, a.data, a.photos, a.reply, a.created_at, a.decided_at, p.username, p.avatar_url from public.icon_applications a left join public.profiles p on p.id = a.user_id order by a.id desc limit 300) x), '[]'::jsonb);
end $$;

create or replace function public.staff_application_set(app_id bigint, new_status text, msg text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.icon_applications%rowtype; note text := nullif(left(trim(coalesce(msg, '')), 500), '');
begin
  if auth.uid() is null or public.treesh_role(auth.uid()) <> 'admin' then raise exception 'Only admins can do that'; end if;
  if new_status is null or new_status not in ('reviewing','approved','declined') then raise exception 'Unknown status'; end if;
  select * into r from public.icon_applications where id = app_id for update;
  if not found then raise exception 'That application was withdrawn'; end if;
  if r.status in ('approved','declined') then raise exception 'That application was already decided'; end if;
  update public.icon_applications set status = new_status, reply = coalesce(note, reply), decided_at = case when new_status = 'reviewing' then null else now() end, decided_by = auth.uid() where id = app_id;
  if new_status = 'approved' and not exists (select 1 from public.icon_applications where user_id = r.user_id and id <> app_id and status = 'approved') then
    insert into public.moderation (user_id) values (r.user_id) on conflict (user_id) do nothing;
    update public.moderation set mod_rev = mod_rev + 1, updated_at = now(), mod_edits = coalesce(mod_edits, '{}'::jsonb) || jsonb_build_object('stars_ops',
      (case when jsonb_typeof(mod_edits->'stars_ops') = 'array' then mod_edits->'stars_ops' else '[]'::jsonb end) || jsonb_build_array(jsonb_build_object('id', 'icon-' || app_id, 'mode', 'add', 'amount', 10000, 'reason', 'Welcome to the Icons', 'at', now())))
      where user_id = r.user_id;
  end if;
  insert into public.notifications (user_id, kind, actor, data) values (r.user_id, 'icon_app', null, jsonb_build_object('app', app_id, 'type', r.kind, 'step', new_status, 'note', note));
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.icon_apply(text,jsonb,jsonb), public.icon_apply_mine(), public.icon_apply_withdraw(bigint), public.staff_applications(), public.staff_application_set(bigint,text,text) from public, anon;
grant execute on function public.icon_apply(text,jsonb,jsonb), public.icon_apply_mine(), public.icon_apply_withdraw(bigint), public.staff_applications(), public.staff_application_set(bigint,text,text) to authenticated;
notify pgrst, 'reload schema';

-- 3D gifts
insert into public.star_items (id,kind,name,price,premium,lim,box,qty) values
  ('gf-heart3','gift','Beating Heart',250,false,null,null,1),
  ('gf-mic3','gift','Gold Mic',500,false,null,null,1),
  ('gf-disco3','gift','Disco Ball',900,false,null,null,1),
  ('gf-gem3','gift','Diamond',1500,false,null,null,1),
  ('gf-rocket3','gift','Rocket',3000,true,null,null,1),
  ('gf-crown3','gift','Crown',5000,true,null,null,1),
  ('gf-car3','gift','Supercar',10000,true,null,null,1),
  ('gf-planet3','gift','Your Planet',20000,true,null,null,1),
  ('gf-castle3','gift','Castle',35000,true,null,null,1)
on conflict (id) do update set name=excluded.name, price=excluded.price, premium=excluded.premium;

-- ===== REPORTS =====
-- Treesh reports: people, profile photos and banners. Staff review them in Moderation > Reports. Safe to run more than once.

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter uuid references auth.users(id) on delete set null,
  target uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('harassment','hate','spam','profile','impersonation','threats','sexual','underage','other')),
  details text check (details is null or length(details) <= 500),
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  handled_by uuid references auth.users(id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists reports_status_created on public.reports (status, created_at desc);
create index if not exists reports_target on public.reports (target);
create index if not exists reports_reporter on public.reports (reporter, created_at desc);
-- photo reports: which image, and Icon pages that have no account behind them
alter table public.reports add column if not exists part text, add column if not exists image_url text, add column if not exists icon text, add column if not exists icon_label text;
alter table public.reports alter column target drop not null;
alter table public.reports drop constraint if exists reports_reason_check;
alter table public.reports add constraint reports_reason_check check (reason in ('harassment','hate','spam','profile','impersonation','threats','sexual','underage','copyright','other'));
alter table public.reports drop constraint if exists reports_subject_check;
alter table public.reports add constraint reports_subject_check check ((target is not null or icon is not null) and (part is null or part in ('avatar','banner')));
alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;

-- send a report (the person you report never sees who sent it)
create or replace function public.report_user(who uuid, why text, note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); d text := nullif(left(trim(coalesce(note, '')), 500), ''); rid bigint;
begin
  if me is null then raise exception 'Sign in to report someone'; end if;
  if who is null or who = me then raise exception 'You can''t report yourself'; end if;
  if not exists (select 1 from public.profiles p where p.id = who) then raise exception 'That person isn''t on Treesh'; end if;
  if why not in ('harassment','hate','spam','profile','impersonation','threats','sexual','underage','other') then raise exception 'Pick a reason'; end if;
  if why = 'other' and d is null then raise exception 'Tell us what happened'; end if;
  if (select count(*) from public.reports r where r.reporter = me and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'You''ve sent a lot of reports today. Try again tomorrow';
  end if;
  select r.id into rid from public.reports r where r.reporter = me and r.target = who and r.reason = why and r.part is null and r.status = 'open' limit 1;
  if rid is not null then
    update public.reports set details = coalesce(d, details), created_at = now() where id = rid;
  else
    insert into public.reports (reporter, target, reason, details) values (me, who, why, d);
  end if;
  return jsonb_build_object('ok', true);
end; $$;

-- report one image. Member images are read from their profile here, never taken from the browser
create or replace function public.report_image(who uuid, icon text, icon_label text, icon_url text, img_part text, why text, note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); d text := nullif(left(trim(coalesce(note, '')), 500), ''); u text; ic text := nullif(left(trim(coalesce(icon, '')), 120), ''); rid bigint;
begin
  if me is null then raise exception 'Sign in to report an image'; end if;
  if img_part is null or img_part not in ('avatar','banner') then raise exception 'Pick an image'; end if;
  if why is null or why not in ('harassment','hate','impersonation','threats','sexual','underage','copyright','other') then raise exception 'Pick a reason'; end if;
  if why = 'other' and d is null then raise exception 'Tell us what''s wrong'; end if;
  if (who is null) = (ic is null) then raise exception 'Pick an image'; end if;
  if who = me then raise exception 'You can''t report yourself'; end if;
  if who is not null then
    select case when img_part = 'avatar' then p.avatar_url else p.banner_url end into u from public.treesh_pub p where p.id = who;
    if u is null then raise exception 'That image was already removed'; end if;
  else
    if ic !~ '^(artist|model):' or icon_url is null or icon_url !~ '^https?://' or length(icon_url) > 1000 then raise exception 'Pick an image'; end if;
    u := icon_url;
  end if;
  if (select count(*) from public.reports r where r.reporter = me and r.created_at > now() - interval '1 day') >= 20 then raise exception 'You''ve sent a lot of reports today. Try again tomorrow'; end if;
  select r.id into rid from public.reports r where r.reporter = me and r.target is not distinct from who and r.icon is not distinct from ic and r.part = img_part and r.image_url = u and r.status = 'open' limit 1;
  if rid is not null then update public.reports set reason = why, details = coalesce(d, details), created_at = now() where id = rid;
  else insert into public.reports (reporter, target, reason, details, part, image_url, icon, icon_label) values (me, who, why, d, img_part, u, ic, left(icon_label, 80)); end if;
  return jsonb_build_object('ok', true);
end; $$;

-- staff: list reports. kind = 'open' | 'closed' | 'all'; who = only reports about this person (or null for everyone)
create or replace function public.staff_reports(kind text, who uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare res jsonb;
begin
  if not public.treesh_is_staff(auth.uid()) then raise exception 'Only Treesh staff can do that'; end if;
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into res from (
    select rp.id, rp.part, rp.image_url, rp.icon, rp.icon_label, rp.reason, rp.details, rp.status, rp.created_at, rp.handled_at,
      jsonb_build_object('id', t.id, 'username', t.username, 'display_name', t.display_name, 'avatar_url', t.avatar_url, 'role', t.role, 'verified', t.verified, 'suspended', t.suspended, 'muted', t.muted) as target,
      case when f.id is null then null else jsonb_build_object('id', f.id, 'username', f.username, 'display_name', f.display_name, 'avatar_url', f.avatar_url) end as reporter,
      (select h.username from public.profiles h where h.id = rp.handled_by) as handled_by,
      (select count(*) from public.reports o where o.target = rp.target and o.status = 'open') as open_on_target
    from public.reports rp
    left join public.treesh_pub t on t.id = rp.target
    left join public.treesh_pub f on f.id = rp.reporter
    where (who is null or rp.target = who)
      and (case when kind = 'closed' then rp.status <> 'open' when kind = 'all' then true else rp.status = 'open' end)
    order by rp.created_at desc
    limit 100) x;
  return res;
end; $$;

-- staff: how many reports are waiting
create or replace function public.staff_report_count()
returns int language plpgsql stable security definer set search_path = public as $$
begin
  if not public.treesh_is_staff(auth.uid()) then return 0; end if;
  return (select count(*)::int from public.reports where status = 'open');
end; $$;

-- staff: mark a report resolved or dismissed (all_for_target closes every open report about that person)
create or replace function public.staff_resolve_report(rid bigint, new_status text, all_for_target boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t uuid; n int; q public.reports%rowtype;
begin
  if not public.treesh_is_staff(auth.uid()) then raise exception 'Only Treesh staff can do that'; end if;
  if new_status not in ('resolved', 'dismissed') then raise exception 'Pick resolved or dismissed'; end if;
  select * into q from public.reports r where r.id = rid;
  t := q.target;
  if q.id is null then raise exception 'That report is gone'; end if;
  update public.reports set status = new_status, handled_by = auth.uid(), handled_at = now()
    where status = 'open' and (id = rid or (coalesce(all_for_target, false) and target = t)
      or (q.part is not null and part = q.part and image_url = q.image_url and target is not distinct from q.target and icon is not distinct from q.icon));
  get diagnostics n = row_count;
  perform public.treesh_log(t, 'report_' || new_status, jsonb_build_object('report', rid, 'count', n));
  return jsonb_build_object('status', new_status, 'count', n);
end; $$;

revoke all on function public.report_user(uuid, text, text) from public, anon;
revoke all on function public.staff_reports(text, uuid) from public, anon;
revoke all on function public.staff_report_count() from public, anon;
revoke all on function public.staff_resolve_report(bigint, text, boolean) from public, anon;
grant execute on function public.report_user(uuid, text, text) to authenticated;
grant execute on function public.staff_reports(text, uuid) to authenticated;
grant execute on function public.staff_report_count() to authenticated;
grant execute on function public.staff_resolve_report(bigint, text, boolean) to authenticated;
revoke all on function public.report_image(uuid, text, text, text, text, text, text) from public, anon;
grant execute on function public.report_image(uuid, text, text, text, text, text, text) to authenticated;
notify pgrst, 'reload schema';

-- trophies + purchased balance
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
notify pgrst, 'reload schema';
