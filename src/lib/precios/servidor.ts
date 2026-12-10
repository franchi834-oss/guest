import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { estaVencida, obtenerCotizacion } from "./cotizacion";

export type CotizacionVigente = {
  id: number;
  venta: number;
  obtenidaEn: Date;
  vencida: boolean;
};

/** Última cotización guardada. La usan las pantallas de precios y los pagos. */
export async function cotizacionVigente(): Promise<CotizacionVigente> {
  const { data, error } = await supabaseAdmin()
    .from("cotizaciones")
    .select("id, venta, obtenida_en")
    .eq("fuente", "bna_oficial")
    .order("obtenida_en", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Todavía no hay cotización guardada. Correr /api/cron/cotizacion.");
  const obtenidaEn = new Date(data.obtenida_en);
  return { id: data.id, venta: Number(data.venta), obtenidaEn, vencida: estaVencida(obtenidaEn) };
}

/** Consulta las fuentes y guarda una cotización nueva. La llama el cron diario. */
export async function actualizarCotizacion() {
  const c = await obtenerCotizacion();
  const { data, error } = await supabaseAdmin()
    .from("cotizaciones")
    .insert({
      fuente: c.fuente,
      compra: c.compra,
      venta: c.venta,
      fecha_fuente: c.fechaFuente?.toISOString() ?? null,
    })
    .select("id, venta")
    .single();
  if (error) throw error;
  return { ...data, origen: c.origen };
}
