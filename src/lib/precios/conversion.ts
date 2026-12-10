/**
 * Conversión de precios USD → ARS.
 *
 * Regla del negocio (docs/decisiones.md):
 * - Los precios se definen en USD y se cobran en ARS al dólar oficial
 *   Banco Nación, precio de venta.
 * - El monto en ARS se redondea hacia arriba a la centena ($ 7.383,50 → $ 7.400).
 * - Al iniciar un pago, el monto queda congelado junto con la cotización usada.
 *
 * Todo el cálculo se hace en centavos enteros para evitar errores de coma flotante.
 */

export type Moneda = "USD" | "ARS";

const CENTENA_EN_CENTAVOS = 100 * 100;

function aCentavos(valor: number): number {
  if (!Number.isFinite(valor) || valor < 0) {
    throw new RangeError(`Monto inválido: ${valor}`);
  }
  return Math.round(valor * 100);
}

/** Convierte un monto en USD a ARS con la cotización de venta, redondeado hacia arriba a la centena. */
export function usdAArs(usd: number, cotizacionVenta: number): number {
  if (!Number.isFinite(cotizacionVenta) || cotizacionVenta <= 0) {
    throw new RangeError(`Cotización inválida: ${cotizacionVenta}`);
  }
  const centavos = Math.round((aCentavos(usd) * aCentavos(cotizacionVenta)) / 100);
  if (centavos === 0) return 0;
  return (Math.ceil(centavos / CENTENA_EN_CENTAVOS) * CENTENA_EN_CENTAVOS) / 100;
}

/** Monto a cobrar en ARS para un precio cargado en USD o en ARS. Los precios en ARS se cobran tal cual. */
export function montoArs(precio: number, moneda: Moneda, cotizacionVenta: number): number {
  return moneda === "ARS" ? aCentavos(precio) / 100 : usdAArs(precio, cotizacionVenta);
}

/** Comisión de la app sobre un monto en ARS, redondeada al centavo. */
export function comisionArs(montoArs: number, pct: number): number {
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
    throw new RangeError(`Porcentaje inválido: ${pct}`);
  }
  return Math.round((aCentavos(montoArs) * pct) / 100) / 100;
}

const fmtArs = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** "$ 7.400" (los centavos solo aparecen si los hay). */
export function formatoArs(monto: number): string {
  return fmtArs.format(monto).replace(/ /g, " ");
}

/** "USD 5" o "USD 5,50". */
export function formatoUsd(monto: number): string {
  const n = new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: Number.isInteger(monto) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(monto);
  return `USD ${n}`;
}

/** Texto para mostrar un precio: "$ 7.400 (USD 5)" si es en USD, "$ 12.000" si es en ARS. */
export function precioVisible(precio: number, moneda: Moneda, cotizacionVenta: number): string {
  const ars = formatoArs(montoArs(precio, moneda, cotizacionVenta));
  return moneda === "USD" ? `${ars} (${formatoUsd(precio)})` : ars;
}
