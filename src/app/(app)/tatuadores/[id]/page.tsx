import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccionesPerfil } from "@/components/acciones-perfil";
import { CabeceraPerfil } from "@/components/cabecera-perfil";
import { Galeria } from "@/components/galeria";
import { misBloqueados } from "@/lib/bloqueos";
import { catalogos } from "@/lib/catalogos";
import { perfilPublico } from "@/lib/perfiles";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Tatuador" };

export default async function Tatuador({ params }: PageProps<"/tatuadores/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const u = await usuarioConRol();
  if (id === u.id) redirect("/perfil");
  const [datos, { estilos }, bloqueados] = await Promise.all([perfilPublico(id), catalogos(), misBloqueados()]);
  if (!datos || bloqueados.has(id) || !["tatuador", "tatuador_estudio"].includes(datos.perfil.rol ?? "")) notFound();
  const { data: resenas } = await u.supabase
    .from("resenas").select("id, comentario").eq("tatuador_id", id).neq("comentario", "").order("creado_en", { ascending: false }).limit(10);

  return (
    <>
      <CabeceraPerfil datos={datos} estilos={estilos} />
      {datos.perfil.solo_verificados && <p className="mute">Solo recibe mensajes de perfiles verificados.</p>}
      <Galeria medios={datos.medios} dueño={{ perfilId: id }} esMiembro={false} editable={false} />
      {resenas && resenas.length > 0 && (
        <div className="sec"><b>Reseñas</b>{resenas.map((r) => <div key={r.id} className="rev">{r.comentario}</div>)}</div>
      )}
      <AccionesPerfil
        perfilId={id}
        textoChat={u.rol === "cliente" ? "Pedir cotización" : u.rol === "estudio" || u.rol === "tatuador_estudio" ? "Invitar a mi estudio" : "Enviar mensaje"}
      />
    </>
  );
}
