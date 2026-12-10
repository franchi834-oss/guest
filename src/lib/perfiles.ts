import "server-only";
import { supabaseServidor } from "@/lib/supabase/servidor";

const CAMPOS =
  "id, rol, nombre, usuario, bio, instagram, estilos, anios_experiencia, avatar_path, verificado_en, solo_verificados, pais, ciudad:ciudades(id, nombre, pais)";

/** Perfil público con su galería y puntaje. */
export async function perfilPublico(id: string) {
  const supabase = await supabaseServidor();
  const [{ data: perfil }, { data: medios }, { data: puntaje }, { data: equipo }] = await Promise.all([
    supabase.from("perfiles").select(CAMPOS).eq("id", id).maybeSingle(),
    supabase.from("medios").select("id, tipo, ruta, epigrafe").eq("perfil_id", id).order("orden").order("creado_en"),
    supabase.from("puntajes_tatuadores").select("cantidad, promedio").eq("tatuador_id", id).maybeSingle(),
    supabase.from("equipo").select("rol, estudio:estudios(id, nombre)").eq("perfil_id", id).neq("rol", "dueño"),
  ]);
  if (!perfil) return null;
  return { perfil, medios: medios ?? [], puntaje, equipo: equipo ?? [] };
}

export type PerfilPublico = NonNullable<Awaited<ReturnType<typeof perfilPublico>>>;
