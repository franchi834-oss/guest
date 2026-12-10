"use server";

import { revalidatePath } from "next/cache";
import { supabaseServidor } from "@/lib/supabase/servidor";
import type { EstadoForm } from "@/app/(auth)/acciones";

/** Un tatuador suma su estudio, o un estudio suma su perfil de tatuador. */
export async function pasarATatuadorEstudio(): Promise<EstadoForm> {
  const supabase = await supabaseServidor();
  const { error } = await supabase.rpc("elegir_rol", { nuevo: "tatuador_estudio" });
  if (error) return { error: "No pudimos cambiar tu cuenta. Probá de nuevo." };
  revalidatePath("/", "layout");
  return { ok: "Listo: tu cuenta ahora es de tatuador con estudio." };
}
