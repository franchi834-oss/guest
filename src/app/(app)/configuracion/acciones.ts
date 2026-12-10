"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { esquemaPreferencias } from "@/lib/preferencias";
import type { EstadoForm } from "@/app/(auth)/acciones";

async function sesion() {
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/ingresar");
  return { supabase, user: data.user };
}

const texto = (max: number) => z.string().trim().max(max).transform((v) => v || null);

export async function guardarDatosPersonales(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z
    .object({
      nombre_legal: texto(120),
      documento: z.string().trim().regex(/^[0-9.]{0,12}$/, "El documento solo lleva números").transform((v) => v.replace(/\./g, "") || null),
      fecha_nacimiento: z.preprocess((v) => (v === "" ? null : v), z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable()),
      telefono: z.string().trim().regex(/^[0-9+()\s-]{0,25}$/, "Revisá el teléfono").transform((v) => v || null),
      direccion: texto(200),
      cuit: z.string().trim().regex(/^(\d{2}-?\d{8}-?\d)?$/, "El CUIT/CUIL tiene 11 números").transform((v) => v.replace(/-/g, "") || null),
    })
    .safeParse(Object.fromEntries(["nombre_legal", "documento", "fecha_nacimiento", "telefono", "direccion", "cuit"].map((k) => [k, form.get(k) ?? ""])));
  if (!datos.success) return { error: datos.error.issues[0].message };
  const { supabase, user } = await sesion();
  const { error } = await supabase.from("datos_privados").update(datos.data).eq("perfil_id", user.id);
  if (error) return { error: "No pudimos guardar tus datos." };
  revalidatePath("/configuracion");
  return { ok: "Datos guardados. Solo los ves vos." };
}

export async function guardarPreferencias(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const prefs = esquemaPreferencias.parse({
    tema: form.get("tema"),
    alto_contraste: form.get("alto_contraste") === "on",
    idioma: form.get("idioma"),
    notif_mensajes: form.get("notif_mensajes") === "on",
    notif_postulaciones: form.get("notif_postulaciones") === "on",
    notif_novedades: form.get("notif_novedades") === "on",
  });
  const { supabase, user } = await sesion();
  const { error } = await supabase.from("preferencias").update({ datos: prefs }).eq("perfil_id", user.id);
  if (error) return { error: "No pudimos guardar tus preferencias." };
  revalidatePath("/", "layout");
  return { ok: "Preferencias guardadas." };
}

export async function cambiarClave(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z
    .object({ actual: z.string().min(1, "Poné tu contraseña actual"), clave: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres"), clave2: z.string() })
    .refine((d) => d.clave === d.clave2, { message: "Las contraseñas nuevas no coinciden" })
    .safeParse({ actual: form.get("actual"), clave: form.get("clave"), clave2: form.get("clave2") });
  if (!datos.success) return { error: datos.error.issues[0].message };
  const { supabase, user } = await sesion();
  // Confirmar la contraseña actual antes de cambiarla.
  const { error: e1 } = await supabase.auth.signInWithPassword({ email: user.email!, password: datos.data.actual });
  if (e1) return { error: "La contraseña actual no es correcta" };
  const { error } = await supabase.auth.updateUser({ password: datos.data.clave });
  if (error) return { error: error.code === "same_password" ? "La nueva contraseña es igual a la actual" : "No pudimos cambiar la contraseña" };
  return { ok: "Contraseña actualizada." };
}

export async function cambiarEmail(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const email = z.string().trim().toLowerCase().email("Revisá el email").safeParse(form.get("email"));
  if (!email.success) return { error: email.error.issues[0].message };
  const { supabase } = await sesion();
  const { error } = await supabase.auth.updateUser({ email: email.data });
  if (error) return { error: "No pudimos cambiar el email. Puede que ya esté en uso." };
  return { ok: "Te mandamos un email para confirmar el cambio. Hasta que lo confirmes, seguís con el email actual." };
}
