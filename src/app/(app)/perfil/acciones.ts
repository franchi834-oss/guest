"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { limpiarInstagram } from "@/lib/instagram";
import type { EstadoForm } from "@/app/(auth)/acciones";

/** Un tatuador suma su estudio, o un estudio suma su perfil de tatuador. */
export async function pasarATatuadorEstudio(): Promise<EstadoForm> {
  const supabase = await supabaseServidor();
  const { error } = await supabase.rpc("elegir_rol", { nuevo: "tatuador_estudio" });
  if (error) return { error: "No pudimos cambiar tu cuenta. Probá de nuevo." };
  revalidatePath("/", "layout");
  return { ok: "Listo: tu cuenta ahora es de tatuador con estudio." };
}

const esquemaPerfil = z.object({
  nombre: z.string().trim().min(2, "Poné tu nombre").max(80, "El nombre es muy largo"),
  usuario: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => v.replace(/^@/, ""))
    .pipe(z.string().regex(/^[a-z0-9._]{3,30}$/, "El usuario puede tener letras, números, punto y guion bajo (3 a 30)"))
    .or(z.literal("").transform(() => null)),
  bio: z.string().trim().max(1000, "La descripción es muy larga (máximo 1000 caracteres)"),
  ciudad_id: z.coerce.number().int().positive().nullable().catch(null),
  pais: z.string().regex(/^[A-Z]{2}$/).nullable().catch(null),
  instagram: z.string().optional(),
  estilos: z.array(z.string()).max(7),
  anios_experiencia: z.coerce.number().int().min(0).max(80).nullable().catch(null),
  solo_verificados: z.boolean(),
});

export async function guardarPerfil(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const ig = String(form.get("instagram") ?? "").trim();
  const datos = esquemaPerfil.safeParse({
    nombre: form.get("nombre"),
    usuario: form.get("usuario") ?? "",
    bio: form.get("bio") ?? "",
    ciudad_id: form.get("ciudad_id") || null,
    pais: form.get("pais") || null,
    instagram: ig,
    estilos: form.getAll("estilos").map(String),
    anios_experiencia: form.get("anios_experiencia") || null,
    solo_verificados: form.get("solo_verificados") === "on",
  });
  if (!datos.success) return { error: datos.error.issues[0].message };
  const instagram = ig ? limpiarInstagram(ig) : null;
  if (ig && !instagram) return { error: "Revisá el usuario de Instagram" };

  const supabase = await supabaseServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/ingresar");

  const { instagram: _ig, ...resto } = datos.data;
  void _ig;
  const { error } = await supabase
    .from("perfiles")
    .update({ ...resto, instagram })
    .eq("id", auth.user.id);
  if (error) {
    if (error.code === "23505") return { error: "Ese nombre de usuario ya está en uso" };
    return { error: "No pudimos guardar los cambios. Probá de nuevo." };
  }
  revalidatePath("/", "layout");
  redirect("/perfil");
}
