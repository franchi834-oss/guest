-- Tests de reglas de acceso (RLS). Correr con: pnpm db:test
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(28);

-- ---------------------------------------------------------------------
-- Datos de prueba
-- ---------------------------------------------------------------------
create or replace function pg_temp.crear_usuario(uid uuid, email text) returns void language sql as $$
  insert into auth.users (id, email, aud, role, raw_user_meta_data)
  values (uid, email, 'authenticated', 'authenticated', '{}'::jsonb);
$$;

create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;

create or replace function pg_temp.como_sistema() returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '', true);
end $$;

select pg_temp.crear_usuario('00000000-0000-0000-0000-00000000000a', 'estudio@test.com');
select pg_temp.crear_usuario('00000000-0000-0000-0000-00000000000b', 'tatu@test.com');
select pg_temp.crear_usuario('00000000-0000-0000-0000-00000000000c', 'tatu2@test.com');
select pg_temp.crear_usuario('00000000-0000-0000-0000-00000000000d', 'cliente@test.com');
select pg_temp.crear_usuario('00000000-0000-0000-0000-00000000000e', 'aprendiz@test.com');
select pg_temp.crear_usuario('00000000-0000-0000-0000-00000000000f', 'tatuestudio@test.com');

-- 1. Al registrarse se crea el perfil, sin rol y con código de referido
select is(
  (select count(*)::int from perfiles where id = '00000000-0000-0000-0000-00000000000a' and rol is null and codigo_referido is not null),
  1, 'el registro crea el perfil sin rol y con código de referido');

-- 2-3. El rol se elige una sola vez
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select lives_ok($$ select elegir_rol('estudio') $$, 'elegir rol la primera vez');
select throws_ok($$ select elegir_rol('cliente') $$, 'El rol ya fue elegido', 'no se puede cambiar el rol');

-- 4. El rol no se puede cambiar con un update directo
select throws_ok($$ update perfiles set rol = 'cliente' where id = auth.uid() $$,
  '42501', null, 'update directo de rol rechazado');

select pg_temp.como('00000000-0000-0000-0000-00000000000b'); select elegir_rol('tatuador');
select pg_temp.como('00000000-0000-0000-0000-00000000000c'); select elegir_rol('tatuador');
select pg_temp.como('00000000-0000-0000-0000-00000000000d'); select elegir_rol('cliente');
select pg_temp.como('00000000-0000-0000-0000-00000000000e'); select elegir_rol('aprendiz');

-- 5. Un tatuador no puede crear un estudio
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select throws_ok($$ insert into estudios (dueno_id, nombre) values (auth.uid(), 'Trucho') $$,
  '42501', null, 'solo el rol estudio crea estudios');

-- El estudio crea su estudio, una publicación y sus condiciones
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
insert into estudios (id, dueno_id, nombre) values ('10000000-0000-0000-0000-000000000001', auth.uid(), 'Tinta Norte');
insert into publicaciones (id, estudio_id, tipo, estado)
  values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'guest', 'publicada');
insert into condiciones (publicacion_id, comision_pct) values ('20000000-0000-0000-0000-000000000001', 30);
insert into puestos (id, estudio_id, tipo, titulo, estado)
  values ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'aprendiz', 'Aprendiz part-time', 'publicada');

-- 6. El dueño quedó en el equipo
select is((select rol::text from equipo where estudio_id = '10000000-0000-0000-0000-000000000001'),
  'dueno', 'el dueño queda en el equipo');

-- 7. El estudio ve sus condiciones
select is((select count(*)::int from condiciones), 1, 'el estudio ve sus condiciones');

-- 8. Tatuador sin membresía no ve condiciones
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select is((select count(*)::int from condiciones), 0, 'tatuador sin membresía no ve condiciones');

-- 9. Cliente no ve condiciones
select pg_temp.como('00000000-0000-0000-0000-00000000000d');
select is((select count(*)::int from condiciones), 0, 'cliente no ve condiciones');

-- 10. Tatuador con membresía sí ve condiciones
select pg_temp.como_sistema();
insert into suscripciones (perfil_id, plan_codigo, estado, periodo_hasta)
  values ('00000000-0000-0000-0000-00000000000b', 'tatuador', 'activa', now() + interval '30 days');
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select is((select count(*)::int from condiciones), 1, 'tatuador con membresía ve condiciones');

-- 11. Nadie se activa la membresía solo
select throws_ok($$ insert into suscripciones (perfil_id, plan_codigo, estado) values (auth.uid(), 'tatuador', 'activa') $$,
  '42501', null, 'no se puede crear una suscripción desde la app');

-- 12-13. Postulación del tatuador y flujo de estados
select lives_ok($$ insert into postulaciones (id, postulante_id, publicacion_id)
  values ('40000000-0000-0000-0000-000000000001', auth.uid(), '20000000-0000-0000-0000-000000000001') $$,
  'el tatuador se postula');
select throws_ok($$ select cambiar_estado_postulacion('40000000-0000-0000-0000-000000000001', 'preaprobada') $$,
  'Cambio de estado no permitido', 'el postulante no se puede preaprobar solo');

-- 14. Otro tatuador no ve esa postulación
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from postulaciones), 0, 'las postulaciones ajenas no se ven');

-- 15. No se puede reseñar sin estadía completada
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select throws_ok($$ insert into resenas (autor_id, postulacion_id, puntajes)
  values (auth.uid(), '40000000-0000-0000-0000-000000000001', '{"experiencia":5}') $$,
  'Solo podés reseñar después de una estadía completada', 'sin estadía completada no hay reseña');

-- 16. Con la estadía completada, sí
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select cambiar_estado_postulacion('40000000-0000-0000-0000-000000000001', 'preaprobada');
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select cambiar_estado_postulacion('40000000-0000-0000-0000-000000000001', 'confirmada');
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select cambiar_estado_postulacion('40000000-0000-0000-0000-000000000001', 'completada');
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select lives_ok($$ insert into resenas (autor_id, postulacion_id, puntajes)
  values (auth.uid(), '40000000-0000-0000-0000-000000000001', '{"experiencia":5}') $$,
  'reseña después de estadía completada');

-- 17. Aprendiz sin membresía no se postula
select pg_temp.como('00000000-0000-0000-0000-00000000000e');
select throws_ok($$ insert into postulaciones (postulante_id, puesto_id)
  values (auth.uid(), '30000000-0000-0000-0000-000000000001') $$,
  '42501', null, 'aprendiz sin membresía no se postula');

-- 18. Galería: sin membresía, máximo 5
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
insert into medios (perfil_id, tipo, ruta) select auth.uid(), 'foto', auth.uid() || '/' || g from generate_series(1, 5) g;
select throws_ok($$ insert into medios (perfil_id, tipo, ruta) values (auth.uid(), 'foto', auth.uid() || '/6') $$,
  'Sin membresía podés subir hasta 5 fotos o videos', 'límite de 5 en la galería sin membresía');

-- 19-20. Ficha de salud: la ven el cliente y su tatuador, nadie más
select pg_temp.como('00000000-0000-0000-0000-00000000000d');
insert into turnos (id, cliente_id, tatuador_id)
  values ('50000000-0000-0000-0000-000000000001', auth.uid(), '00000000-0000-0000-0000-00000000000b');
insert into fichas_salud (turno_id, cliente_id, respuestas, acepta_consentimiento)
  values ('50000000-0000-0000-0000-000000000001', auth.uid(), '{"alergias":true}', true);
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select is((select count(*)::int from fichas_salud), 1, 'el tatuador del turno ve la ficha');
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from fichas_salud), 0, 'otro tatuador no ve la ficha');

-- 21-22. Bloqueos: con bloqueo no se puede abrir chat
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
insert into bloqueos (bloqueador_id, bloqueado_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000c');
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select throws_ok($$ select abrir_conversacion('00000000-0000-0000-0000-00000000000b') $$,
  'No podés escribir a este perfil', 'bloqueado no puede abrir chat');
select throws_ok($$ select * from cuentas_mp $$, '42501', null, 'tokens de Mercado Pago inaccesibles');

-- 23-28. Tatuador con estudio: una cuenta que es las dos cosas
select pg_temp.como('00000000-0000-0000-0000-00000000000f');
select elegir_rol('tatuador');
select lives_ok($$ select elegir_rol('tatuador_estudio') $$, 'un tatuador puede sumar su estudio');
select lives_ok($$ insert into estudios (dueno_id, nombre) values (auth.uid(), 'Mi Estudio') $$,
  'tatuador con estudio crea su estudio');
select throws_ok($$ select elegir_rol('cliente') $$, 'El rol ya fue elegido', 'no puede volver a cambiar de rol');
select is((select count(*)::int from condiciones), 0, 'sin membresía no ve condiciones de otros estudios');
select pg_temp.como_sistema();
insert into suscripciones (perfil_id, plan_codigo, estado, periodo_hasta)
  values ('00000000-0000-0000-0000-00000000000f', 'tatuador_estudio', 'activa', now() + interval '30 days');
select pg_temp.como('00000000-0000-0000-0000-00000000000f');
select is((select count(*)::int from condiciones), 1, 'con membresía combinada ve condiciones como tatuador');
select pg_temp.como('00000000-0000-0000-0000-00000000000d');
select throws_ok($$ select elegir_rol('tatuador_estudio') $$, 'El rol ya fue elegido', 'un cliente no puede pasar a tatuador con estudio');

select * from finish();
rollback;
