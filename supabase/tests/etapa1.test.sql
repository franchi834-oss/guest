-- Etapa 1: archivos, bandeja de mensajes y un estudio por cuenta.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(9);

create or replace function pg_temp.crear_usuario(uid uuid, email text) returns void language sql as $$
  insert into auth.users (id, email, aud, role, raw_user_meta_data)
  values (uid, email, 'authenticated', 'authenticated', '{}'::jsonb);
$$;
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;

select pg_temp.crear_usuario('00000000-0000-0000-0000-0000000000a1', 'a@test.com');
select pg_temp.crear_usuario('00000000-0000-0000-0000-0000000000b1', 'b@test.com');
select pg_temp.como('00000000-0000-0000-0000-0000000000a1'); select elegir_rol('estudio');
select pg_temp.como('00000000-0000-0000-0000-0000000000b1'); select elegir_rol('tatuador');

-- Archivos
select pg_temp.como('00000000-0000-0000-0000-0000000000b1');
select lives_ok($$ insert into storage.objects (bucket_id, name, owner_id)
  values ('galeria', '00000000-0000-0000-0000-0000000000b1/foto.jpg', auth.uid()::text) $$,
  'subo a mi carpeta');
select throws_ok($$ insert into storage.objects (bucket_id, name, owner_id)
  values ('galeria', '00000000-0000-0000-0000-0000000000a1/foto.jpg', auth.uid()::text) $$,
  '42501', null, 'no subo a la carpeta de otro');
select throws_ok($$ insert into medios (perfil_id, tipo, ruta)
  values (auth.uid(), 'foto', '00000000-0000-0000-0000-0000000000a1/foto.jpg') $$,
  '23514', null, 'la galería no puede apuntar a archivos ajenos');

-- El estudio sube a la carpeta de su estudio
select pg_temp.como('00000000-0000-0000-0000-0000000000a1');
insert into estudios (id, dueno_id, nombre) values ('10000000-0000-0000-0000-0000000000a1', auth.uid(), 'Uno');
select lives_ok($$ insert into storage.objects (bucket_id, name, owner_id)
  values ('galeria', 'estudios/10000000-0000-0000-0000-0000000000a1/local.jpg', auth.uid()::text) $$,
  'el estudio sube a su carpeta');
select throws_ok($$ insert into estudios (dueno_id, nombre) values (auth.uid(), 'Dos') $$,
  '23505', null, 'un estudio por cuenta');

-- Bandeja
select pg_temp.como('00000000-0000-0000-0000-0000000000b1');
select set_config('test.c', abrir_conversacion('00000000-0000-0000-0000-0000000000a1')::text, true);
insert into mensajes (conversacion_id, autor_id, texto)
  values (current_setting('test.c')::uuid, auth.uid(), 'Hola, ¿tienen lugar en febrero?');
select is((select ultimo_es_mio from mi_bandeja()), true, 'en mi bandeja, el último mensaje es mío');
select pg_temp.como('00000000-0000-0000-0000-0000000000a1');
select is((select sin_leer from mi_bandeja()), true, 'el estudio lo tiene sin leer');
update participantes set leido_hasta = now() + interval '1 second'
  where conversacion_id = current_setting('test.c')::uuid and perfil_id = auth.uid();
select is((select sin_leer from mi_bandeja()), false, 'después de leerlo ya no');
select is((select count(*)::int from mi_bandeja() where otro_nombre is not null), 1, 'una conversación');

select * from finish();
rollback;
