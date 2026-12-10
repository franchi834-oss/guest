import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./tipos";
import { supabasePublico } from "./entorno";

/**
 * Cliente con permisos totales (ignora RLS). Solo para tareas del sistema:
 * webhooks de pagos, cotización del dólar, verificaciones. Nunca con datos
 * que vengan del usuario sin validar.
 */
export function supabaseAdmin() {
  const { url } = supabasePublico();
  const secreta = process.env.SUPABASE_SECRET_KEY;
  if (!secreta) throw new Error("Falta SUPABASE_SECRET_KEY");
  return createClient<Database>(url, secreta, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
