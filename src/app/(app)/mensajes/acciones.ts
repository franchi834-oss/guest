"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServidor } from "@/lib/supabase/servidor";
import type { EstadoForm } from "@/app/(auth)/acciones";

/** Abre (o reutiliza) el chat con otro perfil y lleva a la conversación. */
export async function abrirChat(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const otro = z.string().uuid().safeParse(form.get("perfil_id"));
  if (!otro.success) return { error: "Perfil inválido" };
  const supabase = await supabaseServidor();
  const { data, error } = await supabase.rpc("abrir_conversacion", { otro: otro.data });
  if (error || !data) {
    const m = error?.message ?? "";
    if (m.includes("verificados")) return { error: "Este perfil solo recibe mensajes de perfiles verificados." };
    if (m.includes("No podés escribir")) return { error: "No podés escribirle a este perfil." };
    return { error: "No pudimos abrir el chat. Probá de nuevo." };
  }
  redirect(`/mensajes/${data}`);
}

const MOTIVOS = ["perfil_falso", "acoso", "pago_fuera", "contenido_inapropiado", "otro"] as const;

export async function reportar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z
    .object({
      perfil_id: z.string().uuid().nullable(),
      estudio_id: z.string().uuid().nullable(),
      motivo: z.enum(MOTIVOS, { message: "Elegí un motivo" }),
      detalle: z.string().trim().max(2000),
    })
    .safeParse({
      perfil_id: form.get("perfil_id") || null,
      estudio_id: form.get("estudio_id") || null,
      motivo: form.get("motivo"),
      detalle: form.get("detalle") ?? "",
    });
  if (!datos.success) return { error: datos.error.issues[0].message };
  const supabase = await supabaseServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/ingresar");
  const { error } = await supabase.from("reportes").insert({ ...datos.data, autor_id: auth.user.id });
  if (error) return { error: "No pudimos enviar el reporte. Probá de nuevo." };
  return { ok: "Gracias. Recibimos tu reporte y lo vamos a revisar. Nadie más sabe que lo enviaste." };
}

export async function bloquear(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const id = z.string().uuid().safeParse(form.get("perfil_id"));
  if (!id.success) return { error: "Perfil inválido" };
  const supabase = await supabaseServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/ingresar");
  const { error } = await supabase.from("bloqueos").insert({ bloqueador_id: auth.user.id, bloqueado_id: id.data });
  if (error && error.code !== "23505") return { error: "No pudimos bloquear este perfil." };
  revalidatePath("/", "layout");
  return { ok: "Bloqueado. No vas a ver más este perfil y no podrá escribirte. Podés desbloquearlo desde Configuración." };
}

export async function desbloquear(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const id = z.string().uuid().safeParse(form.get("perfil_id"));
  if (!id.success) return { error: "Perfil inválido" };
  const supabase = await supabaseServidor();
  await supabase.from("bloqueos").delete().eq("bloqueado_id", id.data);
  revalidatePath("/", "layout");
  return {};
}

export async function enviarMensaje(conversacionId: string, texto: string): Promise<{ error?: string }> {
  const datos = z
    .object({ c: z.string().uuid(), t: z.string().trim().min(1).max(4000) })
    .safeParse({ c: conversacionId, t: texto });
  if (!datos.success) return { error: "Mensaje inválido" };
  const supabase = await supabaseServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Tu sesión venció" };
  const { error } = await supabase
    .from("mensajes")
    .insert({ conversacion_id: datos.data.c, autor_id: auth.user.id, texto: datos.data.t });
  if (error) return { error: error.message.includes("No podés") ? "No podés escribirle a este perfil." : "No se pudo enviar" };
  return {};
}

export async function marcarLeido(conversacionId: string) {
  const c = z.string().uuid().safeParse(conversacionId);
  if (!c.success) return;
  const supabase = await supabaseServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  await supabase
    .from("participantes")
    .update({ leido_hasta: new Date().toISOString() })
    .eq("conversacion_id", c.data)
    .eq("perfil_id", auth.user.id);
}
