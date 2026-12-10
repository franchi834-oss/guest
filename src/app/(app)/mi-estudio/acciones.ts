"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { limpiarInstagram } from "@/lib/instagram";
import { ACCESIBILIDAD, CHECKLIST_SEGURIDAD, lineas } from "@/lib/estudios";
import type { EstadoForm } from "@/app/(auth)/acciones";

async function usuarioId() {
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/ingresar");
  return { supabase, id: data.user.id };
}

const esquemaEstudio = z.object({
  nombre: z.string().trim().min(2, "Poné el nombre del estudio").max(80),
  descripcion: z.string().trim().max(3000, "La descripción es muy larga"),
  ciudad_id: z.coerce.number().int().positive({ message: "Elegí la ciudad" }),
  direccion: z.string().trim().max(200).transform((v) => v || null),
  estilos: z.array(z.string()).max(7),
});

export async function guardarEstudio(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = esquemaEstudio.safeParse({
    nombre: form.get("nombre"),
    descripcion: form.get("descripcion") ?? "",
    ciudad_id: form.get("ciudad_id"),
    direccion: form.get("direccion") ?? "",
    estilos: form.getAll("estilos").map(String),
  });
  if (!datos.success) return { error: datos.error.issues[0].message };
  const ig = String(form.get("instagram") ?? "").trim();
  const instagram = ig ? limpiarInstagram(ig) : null;
  if (ig && !instagram) return { error: "Revisá el usuario de Instagram" };

  const casillas = Object.fromEntries(
    [...CHECKLIST_SEGURIDAD, ...ACCESIBILIDAD].map((c) => [c.campo, form.get(c.campo) === "on"]),
  );
  const fila = { ...datos.data, instagram, ...casillas, solo_verificados: form.get("solo_verificados") === "on" };

  const { supabase, id } = await usuarioId();
  const { data: actual } = await supabase.from("estudios").select("id").eq("dueno_id", id).maybeSingle();
  const { error } = actual
    ? await supabase.from("estudios").update(fila).eq("id", actual.id)
    : await supabase.from("estudios").insert({ ...fila, dueno_id: id });
  if (error) return { error: "No pudimos guardar el estudio. Probá de nuevo." };
  revalidatePath("/mi-estudio");
  redirect("/mi-estudio");
}

const numeroOpcional = z.preprocess(
  (v) => (v === "" || v == null ? null : v),
  z.coerce.number().min(0, "Los montos no pueden ser negativos").max(100000).nullable(),
);
const fechaOpcional = z.preprocess(
  (v) => (v === "" || v == null ? null : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
);

const esquemaPublicacion = z
  .object({
    tipo: z.enum(["guest", "residencia"], { message: "Elegí si buscás guest o residente" }),
    estado: z.enum(["borrador", "publicada", "cerrada"]),
    desde: fechaOpcional,
    hasta: fechaOpcional,
    fechas_texto: z.string().trim().max(120).transform((v) => v || null),
    estilos: z.array(z.string()).max(7),
    descripcion: z.string().trim().max(3000, "La descripción es muy larga"),
    usd_por_dia: numeroOpcional,
    usd_por_mes: numeroOpcional,
    comision_pct: z.coerce.number().min(0).max(100, "La comisión va de 0 a 100 %"),
    deposito: z.string().trim().max(120).transform((v) => v || null),
    estadia: z.string().trim().max(120).transform((v) => v || null),
  })
  .refine((d) => !d.desde || !d.hasta || d.hasta >= d.desde, { message: "La fecha de fin es anterior a la de inicio" });

export async function guardarPublicacion(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const datos = esquemaPublicacion.safeParse({
    tipo: form.get("tipo"),
    estado: form.get("estado") ?? "borrador",
    desde: form.get("desde"),
    hasta: form.get("hasta"),
    fechas_texto: form.get("fechas_texto") ?? "",
    estilos: form.getAll("estilos").map(String),
    descripcion: form.get("descripcion") ?? "",
    usd_por_dia: form.get("usd_por_dia"),
    usd_por_mes: form.get("usd_por_mes"),
    comision_pct: form.get("comision_pct") || 0,
    deposito: form.get("deposito") ?? "",
    estadia: form.get("estadia") ?? "",
  });
  if (!datos.success) return { error: datos.error.issues[0].message };
  const d = datos.data;

  const { supabase, id } = await usuarioId();
  const { data: estudio } = await supabase.from("estudios").select("id").eq("dueno_id", id).maybeSingle();
  if (!estudio) return { error: "Primero creá tu estudio" };

  const publicacion = {
    tipo: d.tipo, estado: d.estado, desde: d.desde, hasta: d.hasta,
    fechas_texto: d.fechas_texto, estilos: d.estilos, descripcion: d.descripcion,
  };
  const pubId = String(form.get("id") ?? "");
  let idFinal = pubId;
  if (pubId) {
    const { error } = await supabase.from("publicaciones").update(publicacion).eq("id", pubId).eq("estudio_id", estudio.id);
    if (error) return { error: "No pudimos guardar la publicación." };
  } else {
    const { data, error } = await supabase
      .from("publicaciones")
      .insert({ ...publicacion, estudio_id: estudio.id })
      .select("id")
      .single();
    if (error || !data) return { error: "No pudimos crear la publicación." };
    idFinal = data.id;
  }

  const { error } = await supabase.from("condiciones").upsert({
    publicacion_id: idFinal,
    usd_por_dia: d.usd_por_dia,
    usd_por_mes: d.usd_por_mes,
    comision_pct: d.comision_pct,
    deposito: d.deposito,
    estadia: d.estadia,
    ofrece: lineas(form.get("ofrece")),
    requisitos: lineas(form.get("requisitos")),
  });
  if (error) return { error: "Se guardó la publicación pero no las condiciones. Probá de nuevo." };
  revalidatePath("/mi-estudio");
  revalidatePath("/");
  redirect("/mi-estudio");
}
