-- Membresías: vigencia según estado y período pago; nadie escribe suscripciones desde la app.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(8);

insert into auth.users (id, email, aud, role, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000c1', 'c@test.com', 'authenticated', 'authenticated', '{}'::jsonb);
update perfiles set rol = 'tatuador' where id = '00000000-0000-0000-0000-0000000000c1';

select ok(not tiene_membresia('00000000-0000-0000-0000-0000000000c1'), 'sin suscripción no hay membresía');

insert into suscripciones (id, perfil_id, plan_codigo, estado, periodo_hasta)
values ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000c1', 'tatuador_ventas', 'pendiente', null);
select ok(not tiene_membresia('00000000-0000-0000-0000-0000000000c1'), 'pendiente de pago no cuenta');

update suscripciones set estado = 'activa', periodo_hasta = now() + interval '30 days'
  where id = '00000000-0000-0000-0000-00000000aaaa';
select ok(tiene_membresia('00000000-0000-0000-0000-0000000000c1'), 'activa con período vigente');
select ok(puede_vender('00000000-0000-0000-0000-0000000000c1'), 'el plan con ventas permite vender');

update suscripciones set estado = 'cancelada', cancelada_en = now()
  where id = '00000000-0000-0000-0000-00000000aaaa';
select ok(tiene_membresia('00000000-0000-0000-0000-0000000000c1'), 'cancelada sigue hasta fin del período pago');

update suscripciones set periodo_hasta = now() - interval '1 day'
  where id = '00000000-0000-0000-0000-00000000aaaa';
select ok(not tiene_membresia('00000000-0000-0000-0000-0000000000c1'), 'cancelada y vencida ya no cuenta');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000c1', 'role', 'authenticated')::text, true);
set local role authenticated;
select throws_ok($$ insert into suscripciones (perfil_id, plan_codigo, estado)
  values (auth.uid(), 'tatuador', 'activa') $$, '42501', null, 'no me activo una membresía desde la app');
select throws_ok($$ update suscripciones set periodo_hasta = now() + interval '1 year' $$,
  '42501', null, 'no me extiendo la membresía desde la app');

select * from finish();
rollback;
