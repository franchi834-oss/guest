import { notFound } from "next/navigation";
import { Proximamente } from "@/components/proximamente";
import { seccionesDe } from "@/lib/roles";
import { usuarioConRol } from "@/lib/usuario";

/** Secciones que todavía no se construyeron. Cada una se reemplaza por su propia página. */
export default async function SeccionPendiente({ params }: PageProps<"/[seccion]">) {
  const { seccion } = await params;
  const { rol } = await usuarioConRol();
  const s = seccionesDe(rol).find((x) => x.ruta === `/${seccion}`);
  if (!s) notFound();
  return <Proximamente titulo={s.nombre} etapa={s.etapa} />;
}
