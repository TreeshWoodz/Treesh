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
