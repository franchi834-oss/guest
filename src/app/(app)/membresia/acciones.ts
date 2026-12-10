"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { usuarioConRol } from "@/lib/usuario";
import { mpConfigurado } from "@/lib/mercadopago/api";
import { ErrorUsuario, cancelarSuscripcion, iniciarSuscripcion } from "@/lib/membresias";
import type { EstadoForm } from "@/app/(auth)/acciones";

async function urlBase() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

function mensaje(e: unknown): EstadoForm {
  if (e instanceof ErrorUsuario) return { error: e.message };
  console.error("Error en membresía", e);
  return { error: "Algo salió mal. Probá de nuevo." };
}

/** Lleva al checkout de Mercado Pago para suscribirse al plan elegido. */
export async function suscribirme(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const plan = z.string().regex(/^[a-z_]{1,40}$/).safeParse(form.get("plan"));
  if (!plan.success) return { error: "Elegí un plan." };
  if (!mpConfigurado()) return { error: "Los pagos con Mercado Pago todavía no están activados." };
  const u = await usuarioConRol();
  let link: string;
  try {
    link = await iniciarSuscripcion({
      perfilId: u.id,
      email: u.email,
      rol: u.rol,
      planCodigo: plan.data,
      volverA: `${await urlBase()}/membresia?volviste=1`,
    });
  } catch (e) {
    return mensaje(e);
  }
  redirect(link);
}

export async function cancelarMembresia(_: EstadoForm): Promise<EstadoForm> {
  void _;
  const u = await usuarioConRol();
  try {
    await cancelarSuscripcion(u.id);
  } catch (e) {
    return mensaje(e);
  }
  revalidatePath("/", "layout");
  return { ok: "Cancelaste tu membresía. No se te va a cobrar más." };
}
