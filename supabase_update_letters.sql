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
