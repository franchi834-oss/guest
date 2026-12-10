"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { supabaseServidor } from "@/lib/supabase/servidor";

export type EstadoForm = { error?: string; ok?: string };

const email = z.string().trim().toLowerCase().email("Revisá el email");
const clave = z.string().min(8, "La contraseña debe tener al menos 8 caracteres");

/** Solo rutas internas, para evitar redirecciones a otros sitios. */
function destinoSeguro(v: FormDataEntryValue | null): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
}

async function urlBase() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export async function ingresar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z.object({ email, clave: z.string().min(1, "Poné tu contraseña") }).safeParse({
    email: form.get("email"),
    clave: form.get("clave"),
  });
  if (!datos.success) return { error: datos.error.issues[0].message };

  const supabase = await supabaseServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: datos.data.email,
    password: datos.data.clave,
  });
  if (error) {
    return {
      error: error.code === "email_not_confirmed"
        ? "Todavía no confirmaste tu email. Revisá tu bandeja de entrada."
        : "Email o contraseña incorrectos",
    };
  }
  redirect(destinoSeguro(form.get("volver")));
}

export async function registrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z
    .object({
      email,
      clave,
      clave2: z.string(),
      referido: z.string().trim().toUpperCase().max(12).optional(),
      acepta: z.literal("on", { message: "Tenés que aceptar los términos y la política de privacidad" }),
    })
    .refine((d) => d.clave === d.clave2, { message: "Las contraseñas no coinciden" })
    .safeParse({
      email: form.get("email"),
      clave: form.get("clave"),
      clave2: form.get("clave2"),
      referido: form.get("referido") || undefined,
      acepta: form.get("acepta"),
    });
  if (!datos.success) return { error: datos.error.issues[0].message };

  const supabase = await supabaseServidor();
  const { data, error } = await supabase.auth.signUp({
    email: datos.data.email,
    password: datos.data.clave,
    options: {
      emailRedirectTo: `${await urlBase()}/auth/confirmar?siguiente=/bienvenida`,
      data: { codigo_referido: datos.data.referido ?? null },
    },
  });
  if (error) {
    if (error.code === "weak_password") return { error: "Elegí una contraseña más segura" };
    return { error: "No pudimos crear la cuenta. Probá de nuevo en unos minutos." };
  }
  // Con confirmación de email activada no hay sesión hasta que confirme.
  if (!data.session) {
    return { ok: "Te mandamos un email para confirmar tu cuenta. Abrilo para seguir." };
  }
  redirect("/bienvenida");
}

export async function recuperar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = email.safeParse(form.get("email"));
  if (!datos.success) return { error: "Revisá el email" };
  const supabase = await supabaseServidor();
  await supabase.auth.resetPasswordForEmail(datos.data, {
    redirectTo: `${await urlBase()}/auth/confirmar?siguiente=/auth/nueva-clave`,
  });
  // Mismo mensaje exista o no la cuenta, para no revelar qué emails están registrados.
  return { ok: "Si hay una cuenta con ese email, te llegará un enlace para elegir una contraseña nueva." };
}

export async function nuevaClave(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = z
    .object({ clave, clave2: z.string() })
    .refine((d) => d.clave === d.clave2, { message: "Las contraseñas no coinciden" })
    .safeParse({ clave: form.get("clave"), clave2: form.get("clave2") });
  if (!datos.success) return { error: datos.error.issues[0].message };
  const supabase = await supabaseServidor();
  const { error } = await supabase.auth.updateUser({ password: datos.data.clave });
  if (error) return { error: "El enlace venció. Pedí uno nuevo." };
  redirect("/");
}

export async function salir() {
  const supabase = await supabaseServidor();
  await supabase.auth.signOut();
  redirect("/ingresar");
}
