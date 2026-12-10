import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccionesPerfil } from "@/components/acciones-perfil";
import { Avatar } from "@/components/avatar";
import { Formulario } from "@/components/formulario";
import { Galeria } from "@/components/galeria";
import { misBloqueados } from "@/lib/bloqueos";
import { catalogos } from "@/lib/catalogos";
import { ACCESIBILIDAD, CHECKLIST_SEGURIDAD, TIPOS_PUBLICACION } from "@/lib/estudios";
import { nombreCiudad, rangoFechas } from "@/lib/formato";
import { urlInstagram } from "@/lib/instagram";
import { NOMBRE_ESTADO, claseEstado } from "@/lib/postulaciones";
import { usuarioConRol } from "@/lib/usuario";
import { postularme } from "../../postulaciones/acciones";

export const metadata: Metadata = { title: "Estudio" };

export default async function Estudio({ params }: PageProps<"/estudios/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const u = await usuarioConRol();
  const { data: e } = await u.supabase
    .from("estudios")
    .select("*, ciudad:ciudades(nombre, pais)")
    .eq("id", id)
    .maybeSingle();
  if (!e) notFound();
  if ((await misBloqueados()).has(e.dueno_id)) notFound();

  const [{ estilos }, { data: pubs }, { data: medios }, { data: puntaje }, { data: resenas }, { data: mias }] = await Promise.all([
    catalogos(),
    u.supabase
      .from("publicaciones")
      .select("id, tipo, desde, hasta, fechas_texto, descripcion, estilos, condiciones(*)")
      .eq("estudio_id", id)
      .eq("estado", "publicada")
      .order("creado_en", { ascending: false }),
    u.supabase.from("medios").select("id, tipo, ruta, epigrafe").eq("estudio_id", id).order("creado_en"),
    u.supabase.from("puntajes_estudios").select("cantidad, promedio").eq("estudio_id", id).maybeSingle(),
    u.supabase.from("resenas").select("id, comentario, creado_en").eq("estudio_id", id).neq("comentario", "").order("creado_en", { ascending: false }).limit(10),
    u.supabase.from("postulaciones").select("publicacion_id, estado").eq("postulante_id", u.id),
  ]);
  const nombreEstilo = (s: string) => estilos.find((x) => x.slug === s)?.nombre ?? s;
  const ciudad = Array.isArray(e.ciudad) ? e.ciudad[0] : e.ciudad;
  const esMio = e.dueno_id === u.id;
  const tatua = u.rol === "tatuador" || u.rol === "tatuador_estudio";
  const postulacion = new Map((mias ?? []).map((m) => [m.publicacion_id, m.estado]));

  return (
    <>
      <div className="card">
        <div className="row">
          <Avatar id={e.id} nombre={e.nombre} tamaño={64} />
          <div className="grow">
            <h2 style={{ margin: 0 }}>{e.nombre}</h2>
            <div className="mute">
              {nombreCiudad(ciudad)}
              {puntaje && <> · <span className="star">★ {puntaje.promedio}</span> ({puntaje.cantidad} reseñas)</>}
            </div>
            {e.verificado_en && <div className="kind">✓ Estudio verificado</div>}
          </div>
        </div>
        {e.estilos.length > 0 && <div>{e.estilos.map((s) => <span key={s} className="tag">{nombreEstilo(s)}</span>)}</div>}
        {e.descripcion && <p style={{ marginTop: 12, whiteSpace: "pre-wrap" }}>{e.descripcion}</p>}
        {e.direccion && <p className="mute" style={{ marginTop: 8 }}>📍 {e.direccion}</p>}
        {e.solo_verificados && <p className="mute" style={{ marginTop: 6 }}>Solo recibe mensajes de perfiles verificados.</p>}
        {e.instagram && (
          <a className="btn alt" href={urlInstagram(e.instagram)} target="_blank" rel="noopener noreferrer">Instagram @{e.instagram}</a>
        )}
      </div>

      {(pubs ?? []).map((p) => {
        const c = Array.isArray(p.condiciones) ? p.condiciones[0] : p.condiciones;
        const estado = postulacion.get(p.id);
        return (
          <div key={p.id} className="card">
            <div className="kind">{TIPOS_PUBLICACION[p.tipo]}</div>
            <h3>{rangoFechas(p.desde, p.hasta, p.fechas_texto)}</h3>
            {p.estilos.length > 0 && <div>{p.estilos.map((s) => <span key={s} className="tag">{nombreEstilo(s)}</span>)}</div>}
            {p.descripcion && <p style={{ marginTop: 10, whiteSpace: "pre-wrap" }}>{p.descripcion}</p>}

            {c ? (
              <div className="sec">
                <b>Condiciones económicas</b>
                <div className="terms">
                  <div><span>Por día</span><b>{c.usd_por_dia ? `USD ${Number(c.usd_por_dia)}` : "—"}</b></div>
                  <div><span>Por mes</span><b>{c.usd_por_mes ? `USD ${Number(c.usd_por_mes)}` : "—"}</b></div>
                  <div><span>Comisión</span><b>{Number(c.comision_pct) ? `${Number(c.comision_pct)}%` : "—"}</b></div>
                </div>
                {c.deposito && <div className="chk"><span>Depósito</span><b style={{ marginLeft: "auto" }}>{c.deposito}</b></div>}
                {c.estadia && <div className="chk"><span>Estadía</span><b style={{ marginLeft: "auto" }}>{c.estadia}</b></div>}
                {c.ofrece.length > 0 && (
                  <div className="sec"><b>El estudio ofrece</b>
                    {c.ofrece.map((t: string, i: number) => <div key={i} className="chk"><b className="ok">✓</b>{t}</div>)}</div>
                )}
                {c.requisitos.length > 0 && (
                  <div className="sec"><b>Requisitos</b>
                    {c.requisitos.map((t: string, i: number) => <div key={i} className="chk"><b>›</b>{t}</div>)}</div>
                )}
              </div>
            ) : u.rol !== "cliente" && !esMio ? (
              <div className="sec card" style={{ background: "var(--bg)" }}>
                <b>🔒 Condiciones reservadas</b>
                <p className="mute" style={{ marginTop: 4 }}>
                  {tatua
                    ? "Las condiciones económicas, lo que ofrece el estudio y los requisitos son solo para tatuadores con membresía."
                    : "Las condiciones económicas son solo para tatuadores con membresía."}
                </p>
                {tatua && <Link className="btn" href="/membresia">Ver membresía</Link>}
              </div>
            ) : null}

            {tatua && !esMio && (
              estado ? (
                <p style={{ marginTop: 12 }}>Tu postulación: <span className={claseEstado(estado)}>{NOMBRE_ESTADO[estado]}</span>{" "}
                  <Link href="/postulaciones">Ver</Link></p>
              ) : (
                <details className="sec">
                  <summary className="btn" style={{ listStyle: "none" }}>Postularme</summary>
                  <Formulario accion={postularme} boton="Enviar postulación">
                    <input type="hidden" name="publicacion_id" value={p.id} />
                    <label className="fl">Mensaje para el estudio
                      <textarea name="mensaje" rows={4} maxLength={2000}
                        placeholder="Presentate, contá tu experiencia y en qué fechas podés" />
                    </label>
                  </Formulario>
                </details>
              )
            )}
          </div>
        );
      })}

      <Galeria medios={medios ?? []} dueño={{ estudioId: e.id }} esMiembro={false} editable={false} />

      <div className="sec">
        <b>Checklist de seguridad</b>
        {CHECKLIST_SEGURIDAD.map((c) => (
          <div key={c.campo} className="chk"><b className={e[c.campo] ? "ok" : "no"}>{e[c.campo] ? "✓" : "✗"}</b>{c.texto}</div>
        ))}
        {ACCESIBILIDAD.filter((c) => e[c.campo]).map((c) => (
          <div key={c.campo} className="chk"><b className="ok">♿</b>{c.texto}</div>
        ))}
        <p className="mute" style={{ marginTop: 6 }}>Lo declara el estudio.</p>
      </div>

      <div className="sec">
        <b>Reseñas</b>
        {resenas?.length ? resenas.map((r) => <div key={r.id} className="rev">{r.comentario}</div>)
          : <p className="mute">Todavía no tiene reseñas.</p>}
      </div>

      {esMio ? (
        <Link className="btn alt" href="/mi-estudio">Volver a mi estudio</Link>
      ) : (
        <AccionesPerfil perfilId={e.dueno_id} estudioId={e.id} textoChat={u.rol === "cliente" ? "Consultar al estudio" : "Enviar mensaje"} />
      )}
    </>
  );
}
