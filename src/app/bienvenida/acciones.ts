"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServidor } from "@/lib/supabase/servidor";
import type { EstadoForm } from "@/app/(auth)/acciones";

const roles = ["tatuador", "estudio", "tatuador_estudio", "cliente", "aprendiz", "tienda", "organizador"] as const;

export async function elegirRol(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const rol = z.enum(roles).safeParse(form.get("rol"));
  if (!rol.success) return { error: "Elegí cómo vas a usar Guest" };
  const nombre = z.string().trim().min(2, "Poné tu nombre").max(80).safeParse(form.get("nombre"));
  if (!nombre.success) return { error: nombre.error.issues[0].message };

  const supabase = await supabaseServidor();
  const { error } = await supabase.rpc("elegir_rol", { nuevo: rol.data });
  if (error && !error.message.includes("ya fue elegido")) {
    return { error: "No pudimos guardar tu elección. Probá de nuevo." };
  }
  const { data: auth } = await supabase.auth.getUser();
  if (auth.user) await supabase.from("perfiles").update({ nombre: nombre.data }).eq("id", auth.user.id);
  redirect("/");
}
