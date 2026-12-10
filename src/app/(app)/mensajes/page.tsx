import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { momento } from "@/lib/formato";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Mensajes" };

export default async function Mensajes() {
  const u = await usuarioConRol();
  const { data, error } = await u.supabase.rpc("mi_bandeja");
  if (error) throw error;
  return (
    <>
      <h2>Mensajes</h2>
      {(data ?? []).map((c) => (
        <Link key={c.conversacion_id} href={`/mensajes/${c.conversacion_id}`} className="card" style={{ textDecoration: "none" }}>
          <div className="row">
            <Avatar id={c.otro_id} nombre={c.otro_nombre} ruta={c.otro_avatar} />
            <div className="grow">
              <div className="row" style={{ gap: 8 }}>
                <b className="grow">{c.otro_nombre || "Sin nombre"}</b>
                <span className="mute">{momento(c.ultimo_en)}</span>
              </div>
              <div className="mute" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: c.sin_leer ? 700 : 400, color: c.sin_leer ? "var(--ink)" : undefined }}>
                {c.ultimo_texto ? `${c.ultimo_es_mio ? "Vos: " : ""}${c.ultimo_texto}` : "Sin mensajes todavía"}
              </div>
            </div>
            {c.sin_leer && <span className="punto" aria-label="Sin leer" />}
          </div>
        </Link>
      ))}
      {!data?.length && (
        <div className="card"><b>No tenés mensajes</b>
          <p className="mute">Escribile a un estudio o a un tatuador desde su perfil.</p></div>
      )}
    </>
  );
}
