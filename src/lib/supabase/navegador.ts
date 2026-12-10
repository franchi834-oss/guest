import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./tipos";
import { supabasePublico } from "./entorno";

/** Cliente de Supabase para componentes de cliente. */
export function supabaseNavegador() {
  const { url, clave } = supabasePublico();
  return createBrowserClient<Database>(url, clave);
}
