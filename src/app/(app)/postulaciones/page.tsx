import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { BotonEstado } from "@/components/boton-estado";
import { TIPOS_PUBLICACION } from "@/lib/estudios";
import { fecha, rangoFechas } from "@/lib/formato";
import { NOMBRE_ESTADO, claseEstado } from "@/lib/postulaciones";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Postulaciones" };

export default async function Postulaciones() {
  const u = await usuarioConRol();
  const tatua = ["tatuador", "tatuador_estudio", "aprendiz"].includes(u.rol);
  const estudio = ["estudio", "tatuador_estudio"].includes(u.rol);
  if (!tatua && !estudio) notFound();

  const campos =
    "id, estado, mensaje, creado_en, postulante:perfiles!postulante_id(id, nombre, avatar_path), publicacion:publicaciones(id, tipo, desde, hasta, fechas_texto, estudio:estudios(id, nombre, dueno_id)), eventos:postulacion_eventos(estado, creado_en)";
  const { data, error } = await u.supabase.from("postulaciones").select(campos).order("creado_en", { ascending: false });
  if (error) throw error;
  const uno = <T,>(x: T | T[] | null): T | null => (Array.isArray(x) ? x[0] ?? null : x);
  const todas = (data ?? []).map((p) => {
    const pub = uno(p.publicacion);
    return { ...p, postulante: uno(p.postulante), pub, est: pub ? uno(pub.estudio) : null };
  });
  const mias = todas.filter((p) => p.postulante?.id === u.id);
  const recibidas = todas.filter((p) => p.est?.dueno_id === u.id);

  return (
    <>
      {tatua && (
        <>
          <h2>Mis postulaciones</h2>
          {mias.map((p) => (
            <div key={p.id} className="card">
              <div className="row">
                <span className="kind grow">{p.pub ? TIPOS_PUBLICACION[p.pub.tipo] : ""}</span>
                <span className={claseEstado(p.estado)}>{NOMBRE_ESTADO[p.estado]}</span>
              </div>
              <h3>{p.est ? <Link href={`/estudios/${p.est.id}`}>{p.est.nombre}</Link> : "Publicación eliminada"}</h3>
              {p.pub && <div className="mute">{rangoFechas(p.pub.desde, p.pub.hasta, p.pub.fechas_texto)}</div>}
              <div className="sec" style={{ marginTop: 8 }}>
                {[...(p.eventos ?? [])].sort((a, b) => a.creado_en.localeCompare(b.creado_en)).map((ev, i) => (
                  <div key={i} className="mute">{fecha(ev.creado_en)} · {NOMBRE_ESTADO[ev.estado]}</div>
                ))}
              </div>
              <div className="row" style={{ gap: 8 }}>
                {p.estado === "preaprobada" && <BotonEstado id={p.id} estado="confirmada" texto="Confirmar mi lugar" />}
                {["pendiente", "preaprobada", "confirmada"].includes(p.estado) && (
                  <BotonEstado id={p.id} estado="retirada" texto="Retirar" alt confirmar="¿Retirar tu postulación?" />
                )}
              </div>
            </div>
          ))}
          {!mias.length && (
            <div className="card"><b>Todavía no te postulaste</b>
              <p className="mute">Buscá estudios en <Link href="/">Explorar</Link>.</p></div>
          )}
        </>
      )}

      {estudio && (
        <>
          <h2 style={{ marginTop: tatua ? 24 : 0 }}>Postulaciones recibidas</h2>
          {recibidas.map((p) => (
            <div key={p.id} className="card">
              <div className="row">
                {p.postulante && <Avatar id={p.postulante.id} nombre={p.postulante.nombre} ruta={p.postulante.avatar_path} />}
                <div className="grow">
                  <h3>{p.postulante ? <Link href={`/tatuadores/${p.postulante.id}`}>{p.postulante.nombre || "Sin nombre"}</Link> : "Perfil eliminado"}</h3>
                  <div className="mute">
                    {p.pub ? `${TIPOS_PUBLICACION[p.pub.tipo]} · ${rangoFechas(p.pub.desde, p.pub.hasta, p.pub.fechas_texto)}` : ""} · {fecha(p.creado_en)}
                  </div>
                </div>
                <span className={claseEstado(p.estado)}>{NOMBRE_ESTADO[p.estado]}</span>
              </div>
              {p.mensaje && <p className="rev" style={{ whiteSpace: "pre-wrap" }}>{p.mensaje}</p>}
              <div className="row" style={{ gap: 8 }}>
                {p.estado === "pendiente" && <BotonEstado id={p.id} estado="preaprobada" texto="Pre-aprobar" />}
                {["pendiente", "preaprobada"].includes(p.estado) && (
                  <BotonEstado id={p.id} estado="rechazada" texto="No seleccionar" alt confirmar="¿No seleccionar esta postulación?" />
                )}
                {p.estado === "confirmada" && (
                  <BotonEstado id={p.id} estado="completada" texto="Marcar estadía como completada" confirmar="¿La estadía ya terminó?" />
                )}
              </div>
            </div>
          ))}
          {!recibidas.length && <div className="card"><b>Todavía no recibiste postulaciones</b></div>}
        </>
      )}
    </>
  );
}
