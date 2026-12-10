-- =====================================================================
-- Guest · Membresías cobradas con suscripciones de Mercado Pago
--
-- - Al suscribirse se congela el precio en pesos (USD × dólar BNA venta) y la
--   cotización usada. Una vez por mes el servidor puede actualizar el monto
--   de la suscripción en Mercado Pago a la cotización del día.
-- - Si alguien cancela, conserva la membresía hasta el final del período pago.
-- =====================================================================

alter table public.suscripciones
  add column monto_usd numeric(10,2),
  add column cotizacion_id bigint references public.cotizaciones(id),
  add column cotizacion_venta numeric(12,4),
  add column mp_init_point text,
  add column monto_actualizado_en timestamptz,
  add column cancelada_en timestamptz;

-- Una membresía cancelada o pausada vale hasta el final del período ya pagado.
create or replace function public.tiene_membresia(uid uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.suscripciones
    where perfil_id = uid
      and (
        (estado = 'activa' and (periodo_hasta is null or periodo_hasta > now()))
        or (estado in ('cancelada', 'pausada') and periodo_hasta > now())
      )
  );
$$;

create or replace function public.puede_vender(uid uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.suscripciones s join public.planes p on p.codigo = s.plan_codigo
    where s.perfil_id = uid and p.permite_vender
      and (
        (s.estado = 'activa' and (s.periodo_hasta is null or s.periodo_hasta > now()))
        or (s.estado in ('cancelada', 'pausada') and s.periodo_hasta > now())
      )
  );
$$;

-- El link de pago de Mercado Pago solo lo ve su dueño (ya cubierto por "mi suscripción").
