\pset tuples_only on
\pset format unaligned
create or replace function pg_temp.as_(n text) returns void language sql as $$ select set_config('t.uid',(select id::text from public.profiles where username=n),false) $$;
insert into auth.users(email) select x||'@g.co' from unnest(array['gann','gbob','geve']) x where not exists (select 1 from auth.users where email=x||'@g.co');
insert into public.profiles(id,username,display_name) select id,split_part(email,'@',1),split_part(email,'@',1) from auth.users where email like '%@g.co' on conflict (id) do update set username=excluded.username;
insert into public.friendships(requester,addressee,status) select a.id,b.id,'accepted' from public.profiles a, public.profiles b where a.username='gann' and b.username='gbob' on conflict do nothing;
delete from public.star_gifts; insert into public.star_wallets(user_id,bought) select id,1000 from public.profiles where username='gann' on conflict (user_id) do update set bought=1000; delete from public.star_wallets where user_id=(select id from public.profiles where username='gbob');
select pg_temp.as_('gann'); set role authenticated;
select 'send crown+500', public.shop_buy('gf-crown',800,gen_random_uuid(),'gbob','for you',500);
select 'send rose', public.shop_buy('gf-rose',200,gen_random_uuid(),'gbob',null,0);
select 'old app call', public.shop_buy(item_id=>'gf-rose',use_bought=>0,rid=>gen_random_uuid(),to_user=>'gbob');
select 'overspend', public.shop_buy('gf-crown',1500,gen_random_uuid(),'gbob','x',500);
select 'negative', public.shop_buy('gf-crown',0,gen_random_uuid(),'gbob','x',-1500);
select 'stars on a look', public.shop_buy('fr-ember',0,gen_random_uuid(),null,null,5);
select 'bad note', public.shop_buy('gf-rose',0,gen_random_uuid(),'gbob','fuck you',0);
select 'link note', public.shop_buy('gf-rose',0,gen_random_uuid(),'gbob','go to evil.com',0);
select 'stranger', public.shop_buy('gf-rose',0,gen_random_uuid(),'geve','hi',0);
select 'on profile before accept', jsonb_array_length(public.shop_profile('gbob')->'gifts');
reset role; select min(id) as g1, min(id)+1 as g2 from public.star_gifts \gset
select pg_temp.as_('geve'); set role authenticated; select 'stranger answers', public.shop_gift_answer(:g1,true); reset role;
select pg_temp.as_('gbob'); set role authenticated; select 'pending', public.shop_state()->'pending';
select 'accept', public.shop_gift_answer(:g1,true); select 'accept again', public.shop_gift_answer(:g1,true); select 'flip', public.shop_gift_answer(:g1,false);
select 'return', public.shop_gift_answer(:g2,false); select 'after', jsonb_array_length(public.shop_profile('gbob')->'gifts'), public.shop_state()->'bought'; reset role;
select pg_temp.as_('gann'); set role authenticated; select 'sender', public.shop_state()->'bought', public.shop_state()->'back'; select public.shop_gift_back_seen(array[:g2]::bigint[]); select 'back cleared', public.shop_state()->'back'; reset role;
select 'ledger', string_agg(kind||':'||bought||':'||earned,' ' order by id) from public.star_ledger where user_id in (select id from public.profiles where username in ('gann','gbob'));
