import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Conversacion } from "@/components/conversacion";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Conversación" };

export default async function Chat({ params }: PageProps<"/mensajes/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const u = await usuarioConRol();
  const [{ data: participantes }, { data: mensajes }] = await Promise.all([
    u.supabase.from("participantes").select("perfil:perfiles(id, nombre, avatar_path, rol)").eq("conversacion_id", id),
    u.supabase.from("mensajes").select("id, autor_id, texto, creado_en").eq("conversacion_id", id)
      .order("creado_en", { ascending: false }).limit(200),
  ]);
  if (!participantes?.length) notFound();
  const otro = participantes
    .map((p) => (Array.isArray(p.perfil) ? p.perfil[0] : p.perfil))
    .find((p) => p && p.id !== u.id);
  if (!otro) notFound();
  const { data: bloqueo } = await u.supabase.rpc("hay_bloqueo", { a: u.id, b: otro.id });
  const { data: estudio } = await u.supabase.from("estudios").select("id").eq("dueno_id", otro.id).maybeSingle();
  const enlace = estudio ? `/estudios/${estudio.id}` : `/tatuadores/${otro.id}`;

  return (
    <>
      <Link href={enlace} className="row" style={{ textDecoration: "none", marginBottom: 8 }}>
        <Avatar id={otro.id} nombre={otro.nombre} ruta={otro.avatar_path} tamaño={40} />
        <h3>{otro.nombre || "Sin nombre"}</h3>
      </Link>
      <p className="mute" style={{ marginBottom: 8 }}>
        🛡️ Nunca pagues fuera de Guest. Si te lo piden, reportalo desde su perfil.
      </p>
      <Conversacion
        conversacionId={id}
        yo={u.id}
        iniciales={[...(mensajes ?? [])].reverse()}
        bloqueado={bloqueo === true}
      />
    </>
  );
}
