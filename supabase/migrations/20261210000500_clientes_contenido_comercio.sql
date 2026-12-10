-- =====================================================================
-- Guest · Turnos de clientes y ficha de salud, contenido (seminarios, ebooks,
-- videos, blogs), tiendas y pedidos, exposiciones, sponsors, premios y novedades
-- =====================================================================

-- Precios que cargan los usuarios: eligen USD o ARS.
create type public.moneda as enum ('USD', 'ARS');

-- ---------------------------------------------------------------------
-- Turnos (cotización → reserva con seña → realizado)
-- ---------------------------------------------------------------------
create type public.estado_turno as enum
  ('cotizacion', 'reservado', 'confirmado', 'realizado', 'cancelado', 'disputa');

create table public.turnos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.perfiles(id) on delete restrict,
  tatuador_id uuid not null references public.perfiles(id) on delete restrict,
  estudio_id uuid references public.estudios(id) on delete set null,
  descripcion text not null default '' check (char_length(descripcion) <= 2000),
  inicio timestamptz,
  duracion_min int check (duracion_min between 15 and 720),
  precio numeric(12,2) check (precio >= 0),
  moneda public.moneda not null default 'USD',
  seña_pct numeric(5,2) not null default 30 check (seña_pct between 0 and 100),
  cancelacion_horas int not null default 48 check (cancelacion_horas >= 0),
  estado public.estado_turno not null default 'cotizacion',
  pago_seña_id uuid references public.pagos(id),
  notas_tatuador text not null default '',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (cliente_id <> tatuador_id)
);
create index on public.turnos (cliente_id);
create index on public.turnos (tatuador_id, inicio);
create trigger turnos_actualizado before update on public.turnos
  for each row execute function public.tocar_actualizado();

alter table public.reseñas
  add constraint reseñas_turno_fk foreign key (turno_id) references public.turnos(id) on delete set null;

-- Reseña de cliente: solo con un turno realizado propio.
create or replace function public.validar_reseña_estadia() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  p public.postulaciones;
  t public.turnos;
begin
  if new.postulacion_id is not null then
    select * into p from public.postulaciones where id = new.postulacion_id;
    if p.postulante_id <> new.autor_id or p.estado <> 'completada' or p.publicacion_id is null then
      raise exception 'Solo podés reseñar después de una estadía completada';
    end if;
    new.estudio_id := public.estudio_de_postulacion(p);
    new.tatuador_id := null;
  else
    select * into t from public.turnos where id = new.turno_id;
    if t.cliente_id <> new.autor_id or t.estado <> 'realizado' then
      raise exception 'Solo podés reseñar después de un turno realizado';
    end if;
    new.tatuador_id := t.tatuador_id;
    new.estudio_id := t.estudio_id;
  end if;
  return new;
end $$;

-- Ficha de salud y consentimiento. Dato sensible (Ley 25.326):
-- solo la ven el cliente y el tatuador del turno.
create table public.fichas_salud (
  turno_id uuid primary key references public.turnos(id) on delete cascade,
  cliente_id uuid not null references public.perfiles(id) on delete cascade,
  respuestas jsonb not null,             -- alergias, medicación, embarazo, coagulación, piel, sobriedad
  detalle text not null default '' check (char_length(detalle) <= 2000),
  acepta_consentimiento boolean not null,
  acepta_fotos boolean not null default false,
  firmado_en timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Contenido: seminarios pagos y gratis, ebooks, videos de experiencias y blogs
-- ---------------------------------------------------------------------
create type public.tipo_contenido as enum ('seminario_pago', 'seminario_gratis', 'ebook', 'video', 'blog');

create table public.contenidos (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references public.perfiles(id) on delete cascade,
  estudio_id uuid references public.estudios(id) on delete set null,
  tipo public.tipo_contenido not null,
  titulo text not null check (char_length(titulo) between 3 and 140),
  descripcion text not null default '' check (char_length(descripcion) <= 5000),
  formato text check (formato in ('grabado', 'en_vivo')),
  audiencia text not null default 'tatuadores' check (audiencia in ('tatuadores', 'para_empezar', 'ambos')),
  duracion text,
  estilos text[] not null default '{}',
  precio numeric(12,2) not null default 0 check (precio >= 0),
  moneda public.moneda not null default 'USD',
  estado public.estado_publicacion not null default 'borrador',
  creado_en timestamptz not null default now(),
  check (tipo not in ('seminario_gratis', 'blog') or precio = 0),
  check (tipo <> 'seminario_pago' or precio > 0)
);
create index on public.contenidos (tipo, estado);

create table public.contenido_archivos (
  id uuid primary key default gen_random_uuid(),
  contenido_id uuid not null references public.contenidos(id) on delete cascade,
  ruta text not null,
  nombre text not null,
  orden int not null default 0
);

create table public.compras_contenido (
  contenido_id uuid not null references public.contenidos(id) on delete restrict,
  comprador_id uuid not null references public.perfiles(id) on delete cascade,
  pago_id uuid references public.pagos(id),
  creado_en timestamptz not null default now(),
  primary key (contenido_id, comprador_id)
);

-- ---------------------------------------------------------------------
-- Tiendas: insumos y proveedores
-- ---------------------------------------------------------------------
create table public.productos (
  id uuid primary key default gen_random_uuid(),
  tienda_id uuid not null references public.perfiles(id) on delete cascade,
  categoria text not null check (categoria in ('maquinas', 'tintas', 'agujas', 'descartables', 'otros')),
  nombre text not null check (char_length(nombre) between 2 and 140),
  descripcion text not null default '' check (char_length(descripcion) <= 3000),
  precio numeric(12,2) not null check (precio > 0),
  moneda public.moneda not null default 'ARS',
  stock int not null default 0 check (stock >= 0),
  envio_mismo_dia boolean not null default false,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
create index on public.productos (tienda_id);
create index on public.productos (categoria) where activo;

create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  comprador_id uuid not null references public.perfiles(id) on delete restrict,
  tienda_id uuid not null references public.perfiles(id) on delete restrict,
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado')),
  envio_metodo text not null check (envio_metodo in ('mismo_dia', 'correo', 'retiro')),
  envio_ars numeric(12,2) not null default 0,
  envio_datos jsonb not null default '{}'::jsonb,   -- nombre, dirección, ciudad, CP, teléfono
  pago_id uuid references public.pagos(id),
  creado_en timestamptz not null default now()
);

create table public.pedido_items (
  pedido_id uuid not null references public.pedidos(id) on delete cascade,
  producto_id uuid not null references public.productos(id) on delete restrict,
  cantidad int not null check (cantidad > 0),
  precio_unitario_ars numeric(12,2) not null,
  primary key (pedido_id, producto_id)
);

-- ---------------------------------------------------------------------
-- Exposiciones: organizador publica, tatuadores se postulan y pagan su puesto
-- ---------------------------------------------------------------------
create table public.exposiciones (
  id uuid primary key default gen_random_uuid(),
  organizador_id uuid not null references public.perfiles(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 3 and 140),
  descripcion text not null default '' check (char_length(descripcion) <= 5000),
  desde date not null,
  hasta date not null,
  ciudad_id bigint references public.ciudades(id),
  direccion text,
  ubicacion extensions.geography(Point, 4326),
  requisitos text[] not null default '{}',
  reglas text[] not null default '{}',
  estado public.estado_publicacion not null default 'borrador',
  creado_en timestamptz not null default now(),
  check (hasta >= desde)
);

create table public.puestos_expo (
  id uuid primary key default gen_random_uuid(),
  exposicion_id uuid not null references public.exposiciones(id) on delete cascade,
  tipo text not null check (tipo in ('individual', 'compartido')),
  nombre text not null,
  precio numeric(12,2) not null check (precio >= 0),
  moneda public.moneda not null default 'USD',
  cupo int not null check (cupo > 0)
);

create table public.postulaciones_expo (
  id uuid primary key default gen_random_uuid(),
  puesto_expo_id uuid not null references public.puestos_expo(id) on delete cascade,
  tatuador_id uuid not null references public.perfiles(id) on delete cascade,
  estilo text,
  mensaje text not null default '' check (char_length(mensaje) <= 2000),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'aprobada', 'rechazada', 'pagada', 'retirada')),
  pago_id uuid references public.pagos(id),
  creado_en timestamptz not null default now(),
  unique (puesto_expo_id, tatuador_id)
);

-- ---------------------------------------------------------------------
-- Sponsors, premios y novedades
-- ---------------------------------------------------------------------
create table public.marcas (
  id bigint generated always as identity primary key,
  nombre text not null unique
);

create table public.patrocinios (
  id uuid primary key default gen_random_uuid(),
  marca_id bigint not null references public.marcas(id),
  perfil_id uuid references public.perfiles(id) on delete cascade,
  estudio_id uuid references public.estudios(id) on delete cascade,
  exposicion_id uuid references public.exposiciones(id) on delete cascade,
  check (num_nonnulls(perfil_id, estudio_id, exposicion_id) = 1)
);

-- Premios: los calcula el sistema a partir de reseñas.
create table public.premios (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid references public.perfiles(id) on delete cascade,
  estudio_id uuid references public.estudios(id) on delete cascade,
  tipo text not null check (tipo in ('favorito_clientes', 'favorito_tatuadores', 'cliente_gold')),
  periodo text not null,                 -- ej. '2027'
  check ((perfil_id is null) <> (estudio_id is null))
);

create table public.novedades (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  cuerpo text not null,
  publicado_en timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.turnos enable row level security;
alter table public.fichas_salud enable row level security;
alter table public.contenidos enable row level security;
alter table public.contenido_archivos enable row level security;
alter table public.compras_contenido enable row level security;
alter table public.productos enable row level security;
alter table public.pedidos enable row level security;
alter table public.pedido_items enable row level security;
alter table public.exposiciones enable row level security;
alter table public.puestos_expo enable row level security;
alter table public.postulaciones_expo enable row level security;
alter table public.marcas enable row level security;
alter table public.patrocinios enable row level security;
alter table public.premios enable row level security;
alter table public.novedades enable row level security;

-- Turnos: los crea el cliente como cotización; los cambios de estado van por
-- funciones del servidor (pagos, cancelaciones).
create policy "mis turnos" on public.turnos for select
  using (cliente_id = auth.uid() or tatuador_id = auth.uid() or public.es_admin());
create policy "pedir cotización" on public.turnos for insert
  with check (cliente_id = auth.uid() and estado = 'cotizacion' and public.tiene_rol('cliente')
              and not public.hay_bloqueo(cliente_id, tatuador_id));
create policy "tatuador edita turno" on public.turnos for update
  using (tatuador_id = auth.uid()) with check (tatuador_id = auth.uid());
revoke update, delete on public.turnos from anon, authenticated;
grant update (inicio, duracion_min, precio, moneda, seña_pct, cancelacion_horas, notas_tatuador)
  on public.turnos to authenticated;

create policy "ver ficha" on public.fichas_salud for select using (
  cliente_id = auth.uid()
  or exists (select 1 from public.turnos t where t.id = turno_id and t.tatuador_id = auth.uid())
);
create policy "completar ficha" on public.fichas_salud for insert with check (
  cliente_id = auth.uid()
  and exists (select 1 from public.turnos t where t.id = turno_id and t.cliente_id = auth.uid())
);
revoke update, delete on public.fichas_salud from anon, authenticated;

create policy "contenido visible" on public.contenidos for select
  using (estado = 'publicada' or autor_id = auth.uid());
create policy "publicar contenido" on public.contenidos for insert
  with check (autor_id = auth.uid() and public.puede_vender());
create policy "editar mi contenido" on public.contenidos for update
  using (autor_id = auth.uid()) with check (autor_id = auth.uid());
create policy "borrar mi contenido" on public.contenidos for delete using (autor_id = auth.uid());

-- Archivos: el autor siempre; los demás si es gratis o lo compraron.
create policy "ver archivos" on public.contenido_archivos for select using (
  exists (
    select 1 from public.contenidos c where c.id = contenido_id and (
      c.autor_id = auth.uid()
      or (c.estado = 'publicada' and c.precio = 0)
      or exists (select 1 from public.compras_contenido k
                 where k.contenido_id = c.id and k.comprador_id = auth.uid())
    )
  )
);
create policy "gestionar archivos" on public.contenido_archivos for all
  using (exists (select 1 from public.contenidos c where c.id = contenido_id and c.autor_id = auth.uid()))
  with check (exists (select 1 from public.contenidos c where c.id = contenido_id and c.autor_id = auth.uid()));

create policy "mis compras" on public.compras_contenido for select using (
  comprador_id = auth.uid()
  or exists (select 1 from public.contenidos c where c.id = contenido_id and c.autor_id = auth.uid())
);
revoke insert, update, delete on public.compras_contenido from anon, authenticated;

create policy "productos visibles" on public.productos for select using (activo or tienda_id = auth.uid());
create policy "gestionar productos" on public.productos for all
  using (tienda_id = auth.uid()) with check (tienda_id = auth.uid() and public.tiene_rol('tienda'));

create policy "mis pedidos" on public.pedidos for select
  using (comprador_id = auth.uid() or tienda_id = auth.uid() or public.es_admin());
create policy "tienda actualiza pedido" on public.pedidos for update
  using (tienda_id = auth.uid()) with check (tienda_id = auth.uid());
revoke insert, delete on public.pedidos from anon, authenticated;
revoke update on public.pedidos from anon, authenticated;
grant update (estado) on public.pedidos to authenticated;

create policy "items de mis pedidos" on public.pedido_items for select
  using (exists (select 1 from public.pedidos p where p.id = pedido_id));
revoke insert, update, delete on public.pedido_items from anon, authenticated;

create policy "expos visibles" on public.exposiciones for select
  using (estado <> 'borrador' or organizador_id = auth.uid());
create policy "gestionar expos" on public.exposiciones for all
  using (organizador_id = auth.uid())
  with check (organizador_id = auth.uid() and public.tiene_rol('organizador'));

create policy "puestos expo visibles" on public.puestos_expo for select
  using (exists (select 1 from public.exposiciones e where e.id = exposicion_id));
create policy "gestionar puestos expo" on public.puestos_expo for all
  using (exists (select 1 from public.exposiciones e where e.id = exposicion_id and e.organizador_id = auth.uid()))
  with check (exists (select 1 from public.exposiciones e where e.id = exposicion_id and e.organizador_id = auth.uid()));

create policy "ver postulaciones expo" on public.postulaciones_expo for select using (
  tatuador_id = auth.uid()
  or exists (select 1 from public.puestos_expo p join public.exposiciones e on e.id = p.exposicion_id
             where p.id = puesto_expo_id and e.organizador_id = auth.uid())
);
create policy "postularme a expo" on public.postulaciones_expo for insert
  with check (tatuador_id = auth.uid() and estado = 'pendiente' and public.tiene_rol('tatuador'));
revoke update, delete on public.postulaciones_expo from anon, authenticated;

create policy "marcas públicas" on public.marcas for select using (true);
revoke insert, update, delete on public.marcas from anon, authenticated;

create policy "patrocinios visibles" on public.patrocinios for select using (true);
create policy "gestionar mis patrocinios" on public.patrocinios for all
  using (perfil_id = auth.uid()
         or (estudio_id is not null and public.gestiona_estudio(estudio_id))
         or exists (select 1 from public.exposiciones e where e.id = exposicion_id and e.organizador_id = auth.uid()))
  with check (perfil_id = auth.uid()
         or (estudio_id is not null and public.gestiona_estudio(estudio_id))
         or exists (select 1 from public.exposiciones e where e.id = exposicion_id and e.organizador_id = auth.uid()));

create policy "premios públicos" on public.premios for select using (true);
revoke insert, update, delete on public.premios from anon, authenticated;

create policy "novedades públicas" on public.novedades for select using (true);
revoke insert, update, delete on public.novedades from anon, authenticated;
