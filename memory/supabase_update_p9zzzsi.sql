-- Treesh: browse everyone from the Users tab in search (newest / oldest members), paged.
-- Run in Supabase -> SQL Editor AFTER supabase_all_in_one.sql (and supabase_reports.sql for the Report button). Safe to run again.
drop function if exists public.browse_users(text, int, int);
create function public.browse_users(sort text, lim int, off int)
returns table (id uuid, username text, display_name text, avatar_url text, is_private boolean, relation text, role text, verified boolean, suspended boolean, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare me uuid := auth.uid(); n int := least(greatest(coalesce(lim, 30), 1), 60); o int := greatest(coalesce(off, 0), 0);
begin
  return query
    select p.id, p.username, p.display_name, p.avatar_url, coalesce(p.is_private, false), public.treesh_relation(me, p.id), p.role, p.verified, p.suspended, p.created_at
    from public.treesh_pub p
    where p.username is not null
      and (me is null or p.id <> me)
      and not coalesce(p.suspended, false)
      and not exists (select 1 from public.blocks b where b.blocker = p.id and b.blocked = me)
    order by
      case when sort = 'old' then p.created_at end asc,
      case when sort = 'az' then p.username end asc,
      p.created_at desc
    limit n offset o;
end; $$;
revoke all on function public.browse_users(text, int, int) from public;
grant execute on function public.browse_users(text, int, int) to anon, authenticated;
