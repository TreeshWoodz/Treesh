-- Treesh: shareable Photocap cards (postcards, walls, pages). Paste into Supabase -> SQL Editor -> Run. Safe to run again.
create table if not exists public.cards (
  id text primary key default substr(md5(random()::text || clock_timestamp()::text), 1, 12),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cards enable row level security;
drop policy if exists cards_read on public.cards;
create policy cards_read on public.cards for select using (true);
drop policy if exists cards_insert on public.cards;
create policy cards_insert on public.cards for insert to authenticated with check (owner = auth.uid() and pg_column_size(data) < 4000000);
drop policy if exists cards_update on public.cards;
create policy cards_update on public.cards for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and pg_column_size(data) < 4000000);
drop policy if exists cards_delete on public.cards;
create policy cards_delete on public.cards for delete to authenticated using (owner = auth.uid());
