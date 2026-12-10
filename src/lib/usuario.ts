import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/supabase/servidor";

/**
 * Usuario actual con su perfil. Verifica la sesión contra Supabase (no confía
 * solo en la cookie). Si no hay sesión, redirige a /ingresar.
 */
export const usuarioActual = cache(async () => {
  const supabase = await supabaseServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/ingresar");

  const { data: perfil, error } = await supabase
    .from("perfiles")
    .select("id, rol, nombre, usuario, codigo_referido, verificado_en")
    .eq("id", auth.user.id)
    .single();
  if (error || !perfil) throw new Error("No se encontró el perfil del usuario");

  const { data: miembro } = await supabase.rpc("tiene_membresia");
  return { id: auth.user.id, email: auth.user.email ?? "", perfil, esMiembro: miembro === true, supabase };
});

/** Igual que usuarioActual, pero además exige que ya haya elegido rol. */
export async function usuarioConRol() {
  const u = await usuarioActual();
  if (!u.perfil.rol) redirect("/bienvenida");
  return { ...u, rol: u.perfil.rol };
}
