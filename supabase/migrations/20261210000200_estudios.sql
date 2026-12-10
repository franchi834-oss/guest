-- =====================================================================
-- Guest · Estudios, publicaciones (guest / residencia), puestos, postulaciones,
-- reseñas y galerías
-- =====================================================================

create type public.rol_equipo as enum ('dueño', 'admin', 'tatuador', 'encargado', 'aprendiz');
create type public.tipo_publicacion as enum ('guest', 'residencia');
create type public.estado_publicacion as enum ('borrador', 'publicada', 'cerrada');
create type public.tipo_puesto as enum ('encargado', 'aprendiz');
create type public.estado_postulacion as enum
  ('pendiente', 'preaprobada', 'confirmada', 'rechazada', 'retirada', 'completada');

-- ---------------------------------------------------------------------
-- Estudios
-- ---------------------------------------------------------------------
create table public.estudios (
  id uuid primary key default gen_random_uuid(),
  dueño_id uuid not null references public.perfiles(id) on delete restrict,
  nombre text not null check (char_length(nombre) between 2 and 80),
  descripcion text not null default '' check (char_length(descripcion) <= 3000),
  ciudad_id bigint references public.ciudades(id),
  direccion text,
  ubicacion extensions.geography(Point, 4326),
  instagram text check (instagram is null or instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  estilos text[] not null default '{}',
  -- Checklist de seguridad (lo declara el estudio; ver docs)
  seg_autoclave boolean not null default false,
  seg_descartables boolean not null default false,
  seg_area_separada boolean not null default false,
  seg_residuos boolean not null default false,
  seg_licencia boolean not null default false,
  -- Accesibilidad
  acc_rampa boolean not null default false,
  acc_baño boolean not null default false,
  verificado_en timestamptz,
  solo_verificados boolean not null default false,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index on public.estudios (ciudad_id);
create index on public.estudios using gist (ubicacion);
create index on public.estudios using gin (estilos);
create trigger estudios_actualizado before update on public.estudios
  for each row execute function public.tocar_actualizado();

create table public.equipo (
  estudio_id uuid not null references public.estudios(id) on delete cascade,
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  rol public.rol_equipo not null,
  premium boolean not null default false,          -- hasta 4 integrantes premium por estudio
  disponibilidad text not null default '' check (char_length(disponibilidad) <= 300),
  creado_en timestamptz not null default now(),
  primary key (estudio_id, perfil_id)
);
create index on public.equipo (perfil_id);

-- El dueño queda como integrante automáticamente.
create or replace function public.estudio_agregar_dueño() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.equipo (estudio_id, perfil_id, rol) values (new.id, new.dueño_id, 'dueño');
  return new;
end $$;
create trigger al_crear_estudio after insert on public.estudios
  for each row execute function public.estudio_agregar_dueño();

create or replace function public.gestiona_estudio(e uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.equipo
    where estudio_id = e and perfil_id = auth.uid() and rol in ('dueño', 'admin')
  );
$$;

create or replace function public.integra_estudio(e uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.equipo where estudio_id = e and perfil_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Publicaciones: el estudio busca guest o residente
-- ---------------------------------------------------------------------
create table public.publicaciones (
  id uuid primary key default gen_random_uuid(),
  estudio_id uuid not null references public.estudios(id) on delete cascade,
  tipo public.tipo_publicacion not null,
  estado public.estado_publicacion not null default 'borrador',
  desde date,
  hasta date,
  fechas_texto text,                     -- ej. "Desde marzo 2027, 6 meses"
  estilos text[] not null default '{}',
  descripcion text not null default '' check (char_length(descripcion) <= 3000),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (hasta is null or desde is null or hasta >= desde)
);
create index on public.publicaciones (estudio_id);
create index on public.publicaciones (estado, tipo);
create index on public.publicaciones using gin (estilos);
create trigger publicaciones_actualizado before update on public.publicaciones
  for each row execute function public.tocar_actualizado();

-- Condiciones económicas: separadas para que solo las vean miembros (ver RLS).
create table public.condiciones (
  publicacion_id uuid primary key references public.publicaciones(id) on delete cascade,
  usd_por_dia numeric(10,2) check (usd_por_dia >= 0),
  usd_por_mes numeric(10,2) check (usd_por_mes >= 0),
  comision_pct numeric(5,2) not null default 0 check (comision_pct between 0 and 100),
  deposito text,
  estadia text,
  ofrece text[] not null default '{}',
  requisitos text[] not null default '{}',
  actualizado_en timestamptz not null default now()
);
create trigger condiciones_actualizado before update on public.condiciones
  for each row execute function public.tocar_actualizado();

-- ---------------------------------------------------------------------
-- Puestos: encargado o aprendiz
-- ---------------------------------------------------------------------
create table public.puestos (
  id uuid primary key default gen_random_uuid(),
  estudio_id uuid not null references public.estudios(id) on delete cascade,
  tipo public.tipo_puesto not null,
  titulo text not null check (char_length(titulo) between 3 and 120),
  descripcion text not null default '' check (char_length(descripcion) <= 3000),
  requisitos text[] not null default '{}',
  pago text,
  horario text,
  estado public.estado_publicacion not null default 'borrador',
  creado_en timestamptz not null default now()
);
create index on public.puestos (estudio_id);

-- ---------------------------------------------------------------------
-- Postulaciones (a una publicación o a un puesto) con historial
-- ---------------------------------------------------------------------
create table public.postulaciones (
  id uuid primary key default gen_random_uuid(),
  postulante_id uuid not null references public.perfiles(id) on delete cascade,
  publicacion_id uuid references public.publicaciones(id) on delete cascade,
  puesto_id uuid references public.puestos(id) on delete cascade,
  mensaje text not null default '' check (char_length(mensaje) <= 2000),
  estado public.estado_postulacion not null default 'pendiente',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check ((publicacion_id is null) <> (puesto_id is null))
);
create unique index on public.postulaciones (postulante_id, publicacion_id) where publicacion_id is not null;
create unique index on public.postulaciones (postulante_id, puesto_id) where puesto_id is not null;
create trigger postulaciones_actualizado before update on public.postulaciones
  for each row execute function public.tocar_actualizado();

create table public.postulacion_eventos (
  id bigint generated always as identity primary key,
  postulacion_id uuid not null references public.postulaciones(id) on delete cascade,
  estado public.estado_postulacion not null,
  autor_id uuid references public.perfiles(id),
  creado_en timestamptz not null default now()
);

create or replace function public.estudio_de_postulacion(p public.postulaciones) returns uuid
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select estudio_id from public.publicaciones where id = p.publicacion_id),
    (select estudio_id from public.puestos where id = p.puesto_id)
  );
$$;

-- Cambio de estado con reglas de quién puede hacer qué.
-- Tatuadores: a publicaciones y a puestos de encargado.
-- Aprendices: a puestos de aprendiz (con membresía; se completa en pagos.sql).
create or replace function public.puede_postularse(p public.postulaciones) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when public.tiene_rol('tatuador') then
      p.publicacion_id is not null
      or exists (select 1 from public.puestos where id = p.puesto_id and tipo = 'encargado')
    when public.tiene_rol('aprendiz') then
      exists (select 1 from public.puestos where id = p.puesto_id and tipo = 'aprendiz')
    else false
  end;
$$;

create or replace function public.cambiar_estado_postulacion(p_id uuid, nuevo public.estado_postulacion)
returns void language plpgsql security definer set search_path = '' as $$
declare
  p public.postulaciones;
  es_postulante boolean;
  es_estudio boolean;
begin
  select * into p from public.postulaciones where id = p_id for update;
  if not found then raise exception 'Postulación inexistente'; end if;
  es_postulante := p.postulante_id = auth.uid();
  es_estudio := public.gestiona_estudio(public.estudio_de_postulacion(p));

  if not (
    (es_estudio and p.estado = 'pendiente' and nuevo in ('preaprobada', 'rechazada')) or
    (es_estudio and p.estado = 'preaprobada' and nuevo = 'rechazada') or
    (es_estudio and p.estado = 'confirmada' and nuevo = 'completada') or
    (es_postulante and p.estado = 'preaprobada' and nuevo = 'confirmada') or
    (es_postulante and p.estado in ('pendiente', 'preaprobada', 'confirmada') and nuevo = 'retirada')
  ) then
    raise exception 'Cambio de estado no permitido';
  end if;

  update public.postulaciones set estado = nuevo where id = p_id;
  insert into public.postulacion_eventos (postulacion_id, estado, autor_id) values (p_id, nuevo, auth.uid());
end $$;

create or replace function public.registrar_postulacion() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.postulacion_eventos (postulacion_id, estado, autor_id)
  values (new.id, new.estado, new.postulante_id);
  return new;
end $$;
create trigger al_crear_postulacion after insert on public.postulaciones
  for each row execute function public.registrar_postulacion();

-- ---------------------------------------------------------------------
-- Reseñas
-- Un tatuador reseña un estudio después de una estadía completada.
-- Un cliente reseña al tatuador/estudio después de un turno (ver clientes.sql).
-- ---------------------------------------------------------------------
create table public.reseñas (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references public.perfiles(id) on delete cascade,
  estudio_id uuid references public.estudios(id) on delete cascade,
  tatuador_id uuid references public.perfiles(id) on delete cascade,
  postulacion_id uuid unique references public.postulaciones(id) on delete set null,
  turno_id uuid unique,                 -- FK se agrega en clientes.sql
  puntajes jsonb not null,               -- { "criterio": 1..5 }
  comentario text not null default '' check (char_length(comentario) <= 2000),
  creado_en timestamptz not null default now(),
  check (estudio_id is not null or tatuador_id is not null),
  check ((postulacion_id is null) <> (turno_id is null))
);
create index on public.reseñas (estudio_id);
create index on public.reseñas (tatuador_id);

-- Solo se puede reseñar con una estadía completada propia.
create or replace function public.validar_reseña_estadia() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p public.postulaciones;
begin
  if new.postulacion_id is null then return new; end if;
  select * into p from public.postulaciones where id = new.postulacion_id;
  if p.postulante_id <> new.autor_id or p.estado <> 'completada' or p.publicacion_id is null then
    raise exception 'Solo podés reseñar después de una estadía completada';
  end if;
  new.estudio_id := public.estudio_de_postulacion(p);
  new.tatuador_id := null;
  return new;
end $$;
create trigger antes_de_reseñar before insert on public.reseñas
  for each row execute function public.validar_reseña_estadia();

-- ---------------------------------------------------------------------
-- Galería (fotos y videos). Sin membresía: hasta 5.
-- ---------------------------------------------------------------------
create table public.medios (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid references public.perfiles(id) on delete cascade,
  estudio_id uuid references public.estudios(id) on delete cascade,
  tipo text not null check (tipo in ('foto', 'video')),
  ruta text not null,                    -- ruta en Supabase Storage
  epigrafe text not null default '' check (char_length(epigrafe) <= 300),
  orden int not null default 0,
  creado_en timestamptz not null default now(),
  check ((perfil_id is null) <> (estudio_id is null))
);
create index on public.medios (perfil_id);
create index on public.medios (estudio_id);

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.estudios enable row level security;
alter table public.equipo enable row level security;
alter table public.publicaciones enable row level security;
alter table public.condiciones enable row level security;
alter table public.puestos enable row level security;
alter table public.postulaciones enable row level security;
alter table public.postulacion_eventos enable row level security;
alter table public.reseñas enable row level security;
alter table public.medios enable row level security;

create policy "estudios visibles" on public.estudios for select using (true);
create policy "crear mi estudio" on public.estudios for insert
  with check (dueño_id = auth.uid() and public.tiene_rol('estudio'));
create policy "editar mi estudio" on public.estudios for update
  using (public.gestiona_estudio(id)) with check (public.gestiona_estudio(id));
-- verificado_en y dueño_id no se pueden cambiar desde la app.
revoke update on public.estudios from anon, authenticated;
grant update (nombre, descripcion, ciudad_id, direccion, ubicacion, instagram, estilos,
              seg_autoclave, seg_descartables, seg_area_separada, seg_residuos, seg_licencia,
              acc_rampa, acc_baño, solo_verificados)
  on public.estudios to authenticated;

create policy "equipo visible" on public.equipo for select using (true);
create policy "gestionar equipo" on public.equipo for all
  using (public.gestiona_estudio(estudio_id) and rol <> 'dueño')
  with check (public.gestiona_estudio(estudio_id) and rol <> 'dueño');
create policy "salir del equipo" on public.equipo for delete
  using (perfil_id = auth.uid() and rol <> 'dueño');

create policy "publicaciones visibles" on public.publicaciones for select
  using (estado <> 'borrador' or public.integra_estudio(estudio_id));
create policy "gestionar publicaciones" on public.publicaciones for all
  using (public.gestiona_estudio(estudio_id)) with check (public.gestiona_estudio(estudio_id));

-- Condiciones: el estudio dueño, tatuadores con membresía activa y admins.
-- (tiene_membresia() se define en pagos.sql)
create policy "gestionar condiciones" on public.condiciones for all
  using (public.gestiona_estudio((select estudio_id from public.publicaciones where id = publicacion_id)))
  with check (public.gestiona_estudio((select estudio_id from public.publicaciones where id = publicacion_id)));

create policy "puestos visibles" on public.puestos for select
  using (estado <> 'borrador' or public.integra_estudio(estudio_id));
create policy "gestionar puestos" on public.puestos for all
  using (public.gestiona_estudio(estudio_id)) with check (public.gestiona_estudio(estudio_id));

create policy "ver postulaciones" on public.postulaciones for select
  using (postulante_id = auth.uid() or public.gestiona_estudio(public.estudio_de_postulacion(postulaciones)));
create policy "postularme" on public.postulaciones for insert
  with check (postulante_id = auth.uid() and estado = 'pendiente' and public.puede_postularse(postulaciones));
revoke update, delete on public.postulaciones from anon, authenticated;

create policy "ver historial" on public.postulacion_eventos for select
  using (exists (select 1 from public.postulaciones p where p.id = postulacion_id));
revoke insert, update, delete on public.postulacion_eventos from anon, authenticated;

create policy "reseñas visibles" on public.reseñas for select using (true);
create policy "reseñar" on public.reseñas for insert with check (autor_id = auth.uid());
revoke update, delete on public.reseñas from anon, authenticated;

create policy "medios visibles" on public.medios for select using (true);
create policy "mis medios" on public.medios for all
  using (perfil_id = auth.uid() or (estudio_id is not null and public.gestiona_estudio(estudio_id)))
  with check (perfil_id = auth.uid() or (estudio_id is not null and public.gestiona_estudio(estudio_id)));

revoke execute on function public.cambiar_estado_postulacion(uuid, public.estado_postulacion) from anon, public;
grant execute on function public.cambiar_estado_postulacion(uuid, public.estado_postulacion) to authenticated;
