-- Run once in Supabase > SQL Editor: 3D gifts + photo reports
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
