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
