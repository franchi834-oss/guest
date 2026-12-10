/**
 * Obtención de la cotización del dólar oficial Banco Nación (billete, venta).
 *
 * Fuentes, en orden:
 * 1. Página del Banco Nación (tabla "Billetes").
 * 2. DolarApi "oficial", que publica la misma cotización.
 * Si ambas fallan, el servidor sigue usando la última cotización guardada.
 */

export type Cotizacion = {
  fuente: "bna_oficial";
  origen: "bna" | "dolarapi";
  compra: number;
  venta: number;
  fechaFuente: Date | null;
};

const URL_BNA = "https://www.bna.com.ar/Personas";
const URL_DOLARAPI = "https://dolarapi.com/v1/dolares/oficial";

/** Acepta "1.650,00", "1650,00" o "1650.0000". */
export function parsearNumero(texto: string): number {
  const t = texto.trim();
  const normal = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t;
  const n = Number(normal);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`Número inválido: "${texto}"`);
  return n;
}

function validar(compra: number, venta: number): void {
  // Control de cordura: evita guardar valores absurdos si cambia el formato de la fuente.
  if (venta < compra || venta > compra * 1.2 || venta < 10 || venta > 1_000_000) {
    throw new Error(`Cotización fuera de rango: compra ${compra}, venta ${venta}`);
  }
}

/** La primera fila "Dolar U.S.A" de la página corresponde a la tabla de billetes. */
export function parsearBna(html: string): Cotizacion {
  const m = html.match(
    /<td[^>]*>\s*Dolar U\.S\.A\s*<\/td>\s*<td[^>]*>\s*([\d.,]+)\s*<\/td>\s*<td[^>]*>\s*([\d.,]+)\s*<\/td>/i,
  );
  if (!m) throw new Error("No se encontró la cotización en la página del BNA");
  const compra = parsearNumero(m[1]);
  const venta = parsearNumero(m[2]);
  validar(compra, venta);
  return { fuente: "bna_oficial", origen: "bna", compra, venta, fechaFuente: null };
}

export function parsearDolarApi(json: unknown): Cotizacion {
  const d = json as { casa?: unknown; compra?: unknown; venta?: unknown; fechaActualizacion?: unknown };
  if (d?.casa !== "oficial" || typeof d.compra !== "number" || typeof d.venta !== "number") {
    throw new Error("Respuesta inesperada de DolarApi");
  }
  validar(d.compra, d.venta);
  const fecha = typeof d.fechaActualizacion === "string" ? new Date(d.fechaActualizacion) : null;
  return {
    fuente: "bna_oficial",
    origen: "dolarapi",
    compra: d.compra,
    venta: d.venta,
    fechaFuente: fecha && !Number.isNaN(fecha.getTime()) ? fecha : null,
  };
}

type Fetch = typeof fetch;

export async function obtenerCotizacion(fetchImpl: Fetch = fetch): Promise<Cotizacion> {
  const errores: string[] = [];
  try {
    const r = await fetchImpl(URL_BNA, { signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!r.ok) throw new Error(`BNA respondió ${r.status}`);
    return parsearBna(await r.text());
  } catch (e) {
    errores.push(`BNA: ${(e as Error).message}`);
  }
  try {
    const r = await fetchImpl(URL_DOLARAPI, { signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!r.ok) throw new Error(`DolarApi respondió ${r.status}`);
    return parsearDolarApi(await r.json());
  } catch (e) {
    errores.push(`DolarApi: ${(e as Error).message}`);
  }
  throw new Error(`No se pudo obtener la cotización. ${errores.join(" | ")}`);
}

/** Una cotización se considera vieja después de 36 h (cubre fines de semana con margen del cron diario). */
export const HORAS_VIGENCIA = 36;

export function estaVencida(obtenidaEn: Date, ahora: Date = new Date()): boolean {
  return ahora.getTime() - obtenidaEn.getTime() > HORAS_VIGENCIA * 3600 * 1000;
}
