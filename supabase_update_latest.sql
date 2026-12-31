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
