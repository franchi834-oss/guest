import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormEstudio } from "@/components/form-estudio";
import { catalogos } from "@/lib/catalogos";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Editar estudio" };

export default async function EditarEstudio() {
  const u = await usuarioConRol();
  const [{ ciudades, estilos }, { data: estudio }] = await Promise.all([
    catalogos(),
    u.supabase.from("estudios").select("*").eq("dueno_id", u.id).maybeSingle(),
  ]);
  if (!estudio) redirect("/mi-estudio");
  return (
    <>
      <h2>Editar estudio</h2>
      <div className="card"><FormEstudio estudio={estudio} ciudades={ciudades} estilos={estilos} boton="Guardar cambios" /></div>
      <p className="mute"><Link href="/mi-estudio">Volver</Link></p>
    </>
  );
}
