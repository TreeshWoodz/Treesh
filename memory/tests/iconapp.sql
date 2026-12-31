\pset tuples_only on
\pset format unaligned
create or replace function pg_temp.as_(n text) returns void language sql as $$ select set_config('t.uid',(select id::text from public.profiles where username=n),false) $$;
insert into auth.users(email) select x||'@g.co' from unnest(array['gann','gbob','geve']) x where not exists (select 1 from auth.users where email=x||'@g.co');
insert into public.profiles(id,username,display_name) select id,split_part(email,'@',1),split_part(email,'@',1) from auth.users where email like '%@g.co' on conflict (id) do nothing;
insert into public.moderation(user_id,role) select id,'admin' from public.profiles where username='geve' on conflict (user_id) do update set role='admin';
delete from public.icon_applications; delete from public.notifications where kind='icon_app';
create or replace function pg_temp.d(b text, extra jsonb default '{}') returns jsonb language sql as $$ select jsonb_build_object('name','Nova','legal','N O','email','n@x.co','birthday',b,'bust','90','height','170','ok-true','true','ok-photos','true')||extra $$;
create or replace function pg_temp.p() returns jsonb language sql as $$ select jsonb_build_array(jsonb_build_object('path',current_setting('t.uid')||'/a.jpg','kind','headshot')) $$;
select set_config('t.uid','',false); set role authenticated; select 'signed out', public.icon_apply('model',pg_temp.d('2000-01-01'),'[]'); reset role;
select pg_temp.as_('gann'); set role authenticated;
select 'child', public.icon_apply('model',pg_temp.d((now()-interval '10 years')::date::text),pg_temp.p());
select 'teen no guardian', public.icon_apply('model',pg_temp.d((now()-interval '15 years')::date::text),pg_temp.p());
select 'others photo', public.icon_apply('model',pg_temp.d('2000-01-01'),'[{"path":"someone/a.jpg"}]');
select 'teen ok', public.icon_apply('model',pg_temp.d((now()-interval '15 years')::date::text,'{"guardian":"Mum","guardian-contact":"555"}'),pg_temp.p())->'ok';
select 'dup', public.icon_apply('model',pg_temp.d('2000-01-01'),pg_temp.p());
select 'mine', public.icon_apply_mine()->0->>'status';
select 'direct read', count(*) from public.icon_applications;
select 'user staff read', public.staff_applications();
reset role; select max(id) as a from public.icon_applications \gset
select pg_temp.as_('gbob'); set role authenticated; select 'stranger withdraw', public.icon_apply_withdraw(:a); select 'stranger approve', public.staff_application_set(:a,'approved'); select 'bob sees', public.icon_apply_mine(); reset role;
select pg_temp.as_('geve'); set role authenticated; select 'admin reads', jsonb_array_length(public.staff_applications()), public.staff_applications()->0->'data' ? 'bust' as has_bust; select 'approve', public.staff_application_set(:a,'approved','Welcome'); select 'again', public.staff_application_set(:a,'declined'); reset role;
select 'notes', string_agg((data->>'step')||'>'||(select username from public.profiles p where p.id=user_id),' ' order by id) from public.notifications where kind='icon_app';
select pg_temp.as_('gann'); set role authenticated; select 'withdraw decided', public.icon_apply_withdraw(:a); select 'result', public.icon_apply_mine()->0->>'reply'; reset role;
