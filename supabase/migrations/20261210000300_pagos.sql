-- =====================================================================
-- Guest · Cotización del dólar, planes, membresías, cuentas de Mercado Pago,
-- pagos, impulsos y referidos
--
-- Regla de precios: los precios se definen en USD y se cobran en ARS al dólar
-- oficial Banco Nación (venta) del día. Al iniciar un pago el monto en ARS queda
-- congelado y se guarda junto con la cotización usada.
-- =====================================================================

create type public.tipo_pago as enum
  ('membresia', 'seña', 'curso', 'puesto_expo', 'pedido', 'propina', 'impulso');
create type public.estado_pago as enum
  ('pendiente', 'aprobado', 'retenido', 'liberado', 'rechazado', 'reembolsado', 'cancelado');
create type public.estado_suscripcion as enum ('pendiente', 'activa', 'pausada', 'cancelada', 'vencida');

-- ---------------------------------------------------------------------
-- Cotizaciones del dólar
-- ---------------------------------------------------------------------
create table public.cotizaciones (
  id bigint generated always as identity primary key,
  fuente text not null,                 -- ej. 'bna_oficial'
  compra numeric(12,4) not null check (compra > 0),
  venta numeric(12,4) not null check (venta > 0),
  fecha_fuente timestamptz,             -- fecha que informa la fuente
  obtenida_en timestamptz not null default now()
);
create index on public.cotizaciones (fuente, obtenida_en desc);

-- ---------------------------------------------------------------------
-- Comisiones de la app, por tipo de pago (configurable sin tocar código)
-- ---------------------------------------------------------------------
create table public.comisiones (
  tipo public.tipo_pago primary key,
  pct numeric(5,2) not null check (pct between 0 and 100)
);

-- ---------------------------------------------------------------------
-- Planes y membresías
-- ---------------------------------------------------------------------
create table public.planes (
  codigo text primary key,
  rol public.rol not null,
  nombre text not null,
  precio_usd numeric(10,2) not null check (precio_usd >= 0),
  permite_vender boolean not null default false,
  activo boolean not null default true
);

create table public.suscripciones (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  plan_codigo text not null references public.planes(codigo),
  estado public.estado_suscripcion not null default 'pendiente',
  mp_preapproval_id text unique,
  monto_ars_actual numeric(12,2),
  periodo_hasta timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create unique index una_suscripcion_viva on public.suscripciones (perfil_id)
  where estado in ('pendiente', 'activa', 'pausada');
create trigger suscripciones_actualizado before update on public.suscripciones
  for each row execute function public.tocar_actualizado();

create or replace function public.tiene_membresia(uid uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.suscripciones
    where perfil_id = uid and estado = 'activa' and (periodo_hasta is null or periodo_hasta > now())
  );
$$;

create or replace function public.puede_vender(uid uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.suscripciones s join public.planes p on p.codigo = s.plan_codigo
    where s.perfil_id = uid and s.estado = 'activa' and p.permite_vender
      and (s.periodo_hasta is null or s.periodo_hasta > now())
  );
$$;

-- ---------------------------------------------------------------------
-- Cuentas de Mercado Pago de quienes cobran (tatuadores, estudios, tiendas,
-- organizadores). Los tokens solo los usa el servidor: sin acceso desde la app.
-- ---------------------------------------------------------------------
create table public.cuentas_mp (
  perfil_id uuid primary key references public.perfiles(id) on delete cascade,
  mp_user_id text not null,
  access_token text not null,
  refresh_token text,
  expira_en timestamptz,
  conectada_en timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Pagos: un registro por cobro, con conversión congelada
-- ---------------------------------------------------------------------
create table public.pagos (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_pago not null,
  pagador_id uuid not null references public.perfiles(id),
  cobrador_id uuid references public.perfiles(id),        -- null = cobra la app
  referencia_id uuid,                                      -- turno, curso, pedido, etc.
  monto_usd numeric(12,2) not null check (monto_usd >= 0),
  cotizacion_id bigint references public.cotizaciones(id),
  cotizacion_venta numeric(12,4),
  monto_ars numeric(12,2) not null check (monto_ars >= 0),
  comision_pct numeric(5,2) not null default 0,
  comision_ars numeric(12,2) not null default 0,
  estado public.estado_pago not null default 'pendiente',
  mp_preference_id text,
  mp_payment_id text unique,
  detalle jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index on public.pagos (pagador_id);
create index on public.pagos (cobrador_id);
create index on public.pagos (tipo, referencia_id);
create trigger pagos_actualizado before update on public.pagos
  for each row execute function public.tocar_actualizado();

-- ---------------------------------------------------------------------
-- Impulso de perfil (aparecer primero)
-- ---------------------------------------------------------------------
create table public.impulsos (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  plan text not null check (plan in ('1d', '7d', '30d')),
  desde timestamptz not null,
  hasta timestamptz not null,
  pago_id uuid references public.pagos(id),
  check (hasta > desde)
);
create index on public.impulsos (perfil_id, hasta desc);

-- ---------------------------------------------------------------------
-- Referidos: hasta 5 por tatuador con membresía; USD 5 por cada referido
-- que gaste más de USD 50 en seminarios.
-- ---------------------------------------------------------------------
create table public.recompensas_referido (
  referido_id uuid primary key references public.perfiles(id) on delete cascade,
  referente_id uuid not null references public.perfiles(id) on delete cascade,
  monto_usd numeric(10,2) not null default 5,
  calificado_en timestamptz not null default now(),
  pagado_en timestamptz
);

-- ---------------------------------------------------------------------
-- Reglas que dependen de la membresía
-- ---------------------------------------------------------------------

-- Condiciones económicas: solo tatuadores con membresía, el estudio y admins.
create policy "ver condiciones" on public.condiciones for select using (
  public.es_admin()
  or public.gestiona_estudio((select estudio_id from public.publicaciones where id = publicacion_id))
  or (public.tiene_rol('tatuador') and public.tiene_membresia())
);

-- Aprendiz: necesita membresía para postularse.
create or replace function public.puede_postularse(p public.postulaciones) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when public.tiene_rol('tatuador') then
      p.publicacion_id is not null
      or exists (select 1 from public.puestos where id = p.puesto_id and tipo = 'encargado')
    when public.tiene_rol('aprendiz') then
      public.tiene_membresia()
      and exists (select 1 from public.puestos where id = p.puesto_id and tipo = 'aprendiz')
    else false
  end;
$$;

-- Galería: sin membresía, hasta 5 elementos.
create or replace function public.limite_galeria() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  dueño uuid := coalesce(new.perfil_id, (select dueño_id from public.estudios where id = new.estudio_id));
  cantidad int;
begin
  if public.tiene_membresia(dueño) then return new; end if;
  select count(*) into cantidad from public.medios
    where (new.perfil_id is not null and perfil_id = new.perfil_id)
       or (new.estudio_id is not null and estudio_id = new.estudio_id);
  if cantidad >= 5 then
    raise exception 'Sin membresía podés subir hasta 5 fotos o videos';
  end if;
  return new;
end $$;
create trigger antes_de_subir_medio before insert on public.medios
  for each row execute function public.limite_galeria();

-- Equipo: hasta 4 integrantes premium por estudio.
create or replace function public.limite_premium() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.premium and (
    select count(*) from public.equipo
    where estudio_id = new.estudio_id and premium and perfil_id <> new.perfil_id
  ) >= 4 then
    raise exception 'El estudio ya tiene 4 integrantes premium';
  end if;
  return new;
end $$;
create trigger antes_de_premium before insert or update on public.equipo
  for each row execute function public.limite_premium();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.cotizaciones enable row level security;
alter table public.comisiones enable row level security;
alter table public.planes enable row level security;
alter table public.suscripciones enable row level security;
alter table public.cuentas_mp enable row level security;
alter table public.pagos enable row level security;
alter table public.impulsos enable row level security;
alter table public.recompensas_referido enable row level security;

create policy "cotizaciones públicas" on public.cotizaciones for select using (true);
create policy "comisiones públicas" on public.comisiones for select using (true);
create policy "planes públicos" on public.planes for select using (true);
create policy "mi suscripción" on public.suscripciones for select
  using (perfil_id = auth.uid() or public.es_admin());
create policy "mis pagos" on public.pagos for select
  using (pagador_id = auth.uid() or cobrador_id = auth.uid() or public.es_admin());
create policy "impulsos visibles" on public.impulsos for select using (true);
create policy "mis recompensas" on public.recompensas_referido for select
  using (referente_id = auth.uid() or referido_id = auth.uid());
-- cuentas_mp: sin políticas → inaccesible desde la app.

-- Todo lo que mueve plata se escribe solo desde el servidor (service role).
revoke insert, update, delete on public.cotizaciones, public.comisiones, public.planes,
  public.suscripciones, public.cuentas_mp, public.pagos, public.impulsos,
  public.recompensas_referido from anon, authenticated;
revoke select on public.cuentas_mp from anon, authenticated;
