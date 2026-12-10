import type { Database } from "@/lib/supabase/tipos";

export type EstadoSuscripcion = Database["public"]["Enums"]["estado_suscripcion"];

/** Estado de Mercado Pago (pending, authorized, paused, cancelled) → estado en Guest. */
export function estadoLocal(estadoMp: string | undefined): EstadoSuscripcion {
  switch (estadoMp) {
    case "authorized":
      return "activa";
    case "paused":
      return "pausada";
    case "cancelled":
      return "cancelada";
    default:
      return "pendiente";
  }
}

/** Días de gracia después de la fecha de cobro, por si Mercado Pago reintenta. */
export const DIAS_GRACIA = 3;

/**
 * Hasta cuándo vale la membresía: la fecha del próximo cobro más unos días de gracia.
 * Nunca acorta un período ya ganado.
 */
export function nuevoPeriodoHasta(proximoCobro: string | null | undefined, actual: string | null, ahora = new Date()): string {
  const base = proximoCobro ? new Date(proximoCobro) : ahora;
  const hasta = new Date(Math.max(base.getTime(), ahora.getTime()) + DIAS_GRACIA * 86_400_000);
  if (actual && new Date(actual) > hasta) return actual;
  return hasta.toISOString();
}

export const NOMBRE_ESTADO_SUSCRIPCION: Record<EstadoSuscripcion, string> = {
  pendiente: "Esperando el pago",
  activa: "Activa",
  pausada: "Pausada",
  cancelada: "Cancelada",
  vencida: "Vencida",
};
