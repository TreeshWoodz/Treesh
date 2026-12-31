\set ON_ERROR_STOP 0
\pset tuples_only on
\pset format unaligned
create or replace function pg_temp.as_(n text) returns void language sql as $$ select set_config('request.jwt.claim.sub',(select id::text from public.profiles where username=n),false), set_config('t.uid',(select id::text from public.profiles where username=n),false); $$;
insert into auth.users(email) select x||'@t.co' from unnest(array['ann','bob','kid','new','eve']) x;
insert into public.profiles(id,username,display_name) select id,split_part(email,'@',1),split_part(email,'@',1) from auth.users on conflict (id) do update set username=excluded.username;
insert into public.friendships(requester,addressee,status) select a.id,b.id,'accepted' from public.profiles a, public.profiles b where a.username='ann' and b.username in ('bob','kid','new');
grant usage on schema public,auth to authenticated,anon;
select pg_temp.as_('ann'); select public.treesh_age_set('1990-01-01'); select pg_temp.as_('bob'); select public.treesh_age_set('1990-01-01'); select pg_temp.as_('kid'); select public.treesh_age_set((current_date-interval '15 years')::date); select public.treesh_age_set('1980-01-01');
select 'kid stays minor', not public.treesh_adult(id) from public.profiles where username='kid';
select 'checks', count(*) filter (where coalesce(public.treesh_text_check(t),'ok')<>want), string_agg(t||'='||coalesce(public.treesh_text_check(t),'ok'),' / ') filter (where coalesce(public.treesh_text_check(t),'ok')<>want) from (values
 ('Hi! I miss you <3 so much','ok'),('I pass the class with grass and assets','ok'),('**bold** and ==mark== :heart:','ok'),('Yes.no way. ok...see you at 5:30','ok'),('Scunthorpe cocktail analysis therapist','ok'),('Let''s dance & sing, 100%!','ok'),
 ('fuck you','adult'),('f u c k','adult'),('f.u.c.k off','adult'),('sh1t','adult'),('a$$hole','adult'),('fu**ck**','adult'),('f**k this','adult'),('FUUUUCK','adult'),('ѕех tonight','adult'),('send nudes','adult'),('b!tch','adult'),('sh'||U&'\200B'||'it','adult'),
 ('go to evil.com','link'),('https://a.b','link'),('www.x','link'),('[x](y)','link'),('me at gmail dot com','link'),('bit.ly/abc','link'),
 ('<b>hi</b>','html'),('<script>','html'),('< img src=x','html'),('&#60;b','html')) v(t,want);
select pg_temp.as_('ann'); set role authenticated;
select 'ok->kid', public.letter_send('kid','hello **friend**','{"paper":"rose","evil":"<x>"}'); select 'adult->kid', public.letter_send('kid','fuck this'); select 'adult->unknown age', public.letter_send('new','nudes?'); select 'adult->adult', public.letter_send('bob','damn good song'); select 'link', public.letter_send('bob','see evil.com'); select 'html', public.letter_send('bob','<b>x</b>'); select 'stranger', public.letter_send('eve','hi');
select * from public.letters; select public.treesh_adult(auth.uid());
reset role; select 'stored', string_agg(p.username||':'||l.body||l.look::text,' | ') from public.letters l join public.profiles p on p.id=l.receiver;
select 'notif', count(*) from public.notifications where kind='letter';
select pg_temp.as_('kid'); set role authenticated; select 'minor sends strong to adult', public.letter_send('ann','shit'); select 'box', public.letter_box(); reset role;
select id as lid from public.letters l where receiver=(select id from public.profiles where username='kid') \gset
select pg_temp.as_('bob'); set role authenticated; select 'bob reads kids', public.letter_read(:lid); select public.letter_toss(:lid); reset role; select 'still there', count(*) from public.letters where id=:lid;
select pg_temp.as_('kid'); set role authenticated; select 'read', public.letter_read(:lid); reset role;
update public.letters set created_at=now()-interval '31 days'; select public.treesh_letters_purge(); select 'after 31d: read kept, unread gone', count(*) from public.letters;
select pg_temp.as_('kid'); set role authenticated; select public.letter_toss(:lid); reset role; select 'tossed', count(*) from public.letters;
select pg_temp.as_('eve'); set role authenticated; select 'comment', public.profile_comment_add('ann','love it','{"paper":"sky"}'); select 'comment bad', public.profile_comment_add('ann','bitch'); select 'comment link', public.profile_comment_add('ann','x.com/abc'); reset role;
select pg_temp.as_('bob'); set role authenticated; select 'others see', jsonb_array_length(public.profile_wall('ann')->'list'); reset role; select pg_temp.as_('ann'); set role authenticated; select 'owner sees', public.profile_wall('ann')->'list'->0->>'approved'; select public.profile_comment_set((public.profile_wall('ann')->'list'->0->>'id')::bigint,'approve'); reset role; select pg_temp.as_('bob'); set role authenticated; select 'others see', jsonb_array_length(public.profile_wall('ann')->'list'); reset role;
