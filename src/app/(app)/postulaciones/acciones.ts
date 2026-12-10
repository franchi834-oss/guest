"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServidor } from "@/lib/supabase/servidor";
import type { EstadoForm } from "@/app/(auth)/acciones";

export async function postularme(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z
    .object({
      publicacion_id: z.string().uuid(),
      mensaje: z.string().trim().max(2000, "El mensaje es muy largo"),
    })
    .safeParse({ publicacion_id: form.get("publicacion_id"), mensaje: form.get("mensaje") ?? "" });
  if (!datos.success) return { error: datos.error.issues[0].message };

  const supabase = await supabaseServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/ingresar");
  const { error } = await supabase.from("postulaciones").insert({ ...datos.data, postulante_id: auth.user.id });
  if (error) {
    if (error.code === "23505") return { error: "Ya te postulaste a esta publicación" };
    if (error.code === "42501") return { error: "Tu cuenta no puede postularse a esta publicación" };
    return { error: "No pudimos enviar la postulación. Probá de nuevo." };
  }
  revalidatePath("/postulaciones");
  return { ok: "¡Postulación enviada! El estudio la va a revisar y te avisamos cuando responda." };
}

const ESTADOS = ["preaprobada", "confirmada", "rechazada", "retirada", "completada"] as const;

export async function cambiarEstado(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z
    .object({ id: z.string().uuid(), estado: z.enum(ESTADOS) })
    .safeParse({ id: form.get("id"), estado: form.get("estado") });
  if (!datos.success) return { error: "Acción inválida" };
  const supabase = await supabaseServidor();
  const { error } = await supabase.rpc("cambiar_estado_postulacion", { p_id: datos.data.id, nuevo: datos.data.estado });
  if (error) return { error: "No se puede hacer ese cambio ahora" };
  revalidatePath("/postulaciones");
  return {};
}
