-- =====================================================================
-- Guest · Base: extensiones, tipos, catálogos, perfiles y funciones de ayuda
-- =====================================================================

create extension if not exists postgis with schema extensions;
create extension if not exists citext with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
-- 'tatuador_estudio': una sola cuenta que es tatuador y además tiene estudio.
create type public.rol as enum
  ('tatuador', 'estudio', 'tatuador_estudio', 'cliente', 'aprendiz', 'tienda', 'organizador');

-- ---------------------------------------------------------------------
-- Catálogos
-- ---------------------------------------------------------------------
create table public.paises (
  codigo text primary key check (codigo ~ '^[A-Z]{2}$'),  -- ISO 3166-1 alfa-2
  nombre text not null
);

create table public.ciudades (
  id bigint generated always as identity primary key,
  nombre text not null,
  provincia text,
  pais text not null references public.paises(codigo),
  ubicacion extensions.geography(Point, 4326),
  unique (nombre, provincia, pais)
);

create table public.estilos (
  slug text primary key,
  nombre text not null,
  orden int not null default 0
);

-- ---------------------------------------------------------------------
-- Perfiles
-- Un perfil por usuario. El rol se elige una sola vez (ver elegir_rol()).
-- ---------------------------------------------------------------------
create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  rol public.rol,
  nombre text not null default '' check (char_length(nombre) <= 80),
  usuario extensions.citext unique check (usuario ~ '^[a-z0-9._]{3,30}$'),
  bio text not null default '' check (char_length(bio) <= 1000),
  ciudad_id bigint references public.ciudades(id),
  pais text references public.paises(codigo),
  instagram text check (instagram is null or instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  estilos text[] not null default '{}',
  anios_experiencia int check (anios_experiencia between 0 and 80),
  avatar_path text,
  -- Seguridad
  verificado_en timestamptz,               -- lo escribe solo el sistema (verificación de identidad)
  solo_verificados boolean not null default false,  -- solo recibe mensajes de perfiles verificados
  codigo_referido text unique,
  referido_por uuid references public.perfiles(id),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index on public.perfiles (rol);
create index on public.perfiles (ciudad_id);
create index on public.perfiles using gin (estilos);

-- Datos personales sensibles: solo los ve el dueño (y el sistema).
create table public.datos_privados (
  perfil_id uuid primary key references public.perfiles(id) on delete cascade,
  nombre_legal text,
  documento text,
  fecha_nacimiento date,
  telefono text,
  direccion text,
  cuit text,
  actualizado_en timestamptz not null default now()
);

-- Preferencias de configuración (notificaciones, idioma, accesibilidad, privacidad, viajes).
create table public.preferencias (
  perfil_id uuid primary key references public.perfiles(id) on delete cascade,
  datos jsonb not null default '{}'::jsonb,
  actualizado_en timestamptz not null default now()
);

-- Administradores del panel interno. Se cargan a mano desde el panel de Supabase.
create table public.admins (
  perfil_id uuid primary key references public.perfiles(id) on delete cascade,
  creado_en timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Funciones de ayuda
-- ---------------------------------------------------------------------
create or replace function public.tocar_actualizado() returns trigger
language plpgsql as $$
begin
  new.actualizado_en := now();
  return new;
end $$;

create trigger perfiles_actualizado before update on public.perfiles
  for each row execute function public.tocar_actualizado();
create trigger datos_privados_actualizado before update on public.datos_privados
  for each row execute function public.tocar_actualizado();
create trigger preferencias_actualizado before update on public.preferencias
  for each row execute function public.tocar_actualizado();

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where perfil_id = auth.uid());
$$;

create or replace function public.mi_rol() returns public.rol
language sql stable security definer set search_path = '' as $$
  select rol from public.perfiles where id = auth.uid();
$$;

-- ¿El usuario actual actúa con este rol? La cuenta 'tatuador_estudio' cuenta como ambos.
create or replace function public.tiene_rol(r public.rol) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select rol = r or (rol = 'tatuador_estudio' and r in ('tatuador', 'estudio'))
    from public.perfiles where id = auth.uid()
  ), false);
$$;

-- Código de referido corto y legible (sin caracteres ambiguos).
create or replace function public.nuevo_codigo_referido() returns text
language plpgsql volatile set search_path = '' as $$
declare
  abc constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  c text;
begin
  loop
    c := '';
    for i in 1..6 loop
      c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1);
    end loop;
    exit when not exists (select 1 from public.perfiles where codigo_referido = c);
  end loop;
  return c;
end $$;

-- Crea el perfil apenas se registra un usuario.
create or replace function public.crear_perfil_nuevo_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  ref_code text := upper(nullif(trim(new.raw_user_meta_data ->> 'codigo_referido'), ''));
  ref_id uuid;
begin
  if ref_code is not null then
    select id into ref_id from public.perfiles where codigo_referido = ref_code;
  end if;
  insert into public.perfiles (id, codigo_referido, referido_por)
  values (new.id, public.nuevo_codigo_referido(), ref_id);
  insert into public.datos_privados (perfil_id) values (new.id);
  insert into public.preferencias (perfil_id) values (new.id);
  return new;
end $$;

create trigger al_crear_usuario after insert on auth.users
  for each row execute function public.crear_perfil_nuevo_usuario();

-- El rol se elige una sola vez, después del registro. Única excepción: un
-- tatuador o un estudio puede pasar a 'tatuador_estudio' (sumar la otra parte).
create or replace function public.elegir_rol(nuevo public.rol) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Tenés que iniciar sesión';
  end if;
  update public.perfiles set rol = nuevo
  where id = auth.uid()
    and (rol is null or (nuevo = 'tatuador_estudio' and rol in ('tatuador', 'estudio')));
  if not found then
    raise exception 'El rol ya fue elegido';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Permisos y RLS
-- ---------------------------------------------------------------------
alter table public.paises enable row level security;
alter table public.ciudades enable row level security;
alter table public.estilos enable row level security;
alter table public.perfiles enable row level security;
alter table public.datos_privados enable row level security;
alter table public.preferencias enable row level security;
alter table public.admins enable row level security;

create policy "catálogo público" on public.paises for select using (true);
create policy "catálogo público" on public.ciudades for select using (true);
create policy "catálogo público" on public.estilos for select using (true);

create policy "perfiles visibles" on public.perfiles for select using (true);
create policy "editar mi perfil" on public.perfiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- Columnas que el usuario puede cambiar. rol, verificado_en, codigo_referido y referido_por no.
revoke update on public.perfiles from anon, authenticated;
grant update (nombre, usuario, bio, ciudad_id, pais, instagram, estilos, anios_experiencia,
              avatar_path, solo_verificados)
  on public.perfiles to authenticated;
revoke insert, delete on public.perfiles from anon, authenticated;

create policy "mis datos privados" on public.datos_privados for select using (perfil_id = auth.uid());
create policy "editar mis datos privados" on public.datos_privados for update
  using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
revoke insert, delete on public.datos_privados from anon, authenticated;

create policy "mis preferencias" on public.preferencias for select using (perfil_id = auth.uid());
create policy "editar mis preferencias" on public.preferencias for update
  using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
revoke insert, delete on public.preferencias from anon, authenticated;

create policy "admins se ven a sí mismos" on public.admins for select using (perfil_id = auth.uid());
revoke insert, update, delete on public.admins from anon, authenticated;

revoke execute on function public.elegir_rol(public.rol) from anon, public;
grant execute on function public.elegir_rol(public.rol) to authenticated;
