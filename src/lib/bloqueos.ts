import "server-only";
import { supabaseServidor } from "@/lib/supabase/servidor";

/** Ids de perfiles que bloqueé (para ocultarlos de los listados). */
export async function misBloqueados(): Promise<Set<string>> {
  const supabase = await supabaseServidor();
  const { data } = await supabase.from("bloqueos").select("bloqueado_id");
  return new Set((data ?? []).map((b) => b.bloqueado_id));
}
