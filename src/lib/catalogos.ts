import "server-only";
import { cache } from "react";
import { supabaseServidor } from "@/lib/supabase/servidor";

export type Ciudad = { id: number; nombre: string; provincia: string | null; pais: string };
export type Estilo = { slug: string; nombre: string };

export const catalogos = cache(async () => {
  const supabase = await supabaseServidor();
  const [ciudades, estilos, paises] = await Promise.all([
    supabase.from("ciudades").select("id, nombre, provincia, pais").order("pais").order("nombre"),
    supabase.from("estilos").select("slug, nombre").order("orden"),
    supabase.from("paises").select("codigo, nombre").order("nombre"),
  ]);
  return {
    ciudades: (ciudades.data ?? []) as Ciudad[],
    estilos: (estilos.data ?? []) as Estilo[],
    paises: paises.data ?? [],
  };
});
