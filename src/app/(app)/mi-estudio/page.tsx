import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormEstudio } from "@/components/form-estudio";
import { Galeria } from "@/components/galeria";
import { catalogos } from "@/lib/catalogos";
import { ESTADOS_PUBLICACION, TIPOS_PUBLICACION, lineaCondiciones } from "@/lib/estudios";
import { nombreCiudad, rangoFechas } from "@/lib/formato";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Mi estudio" };

export default async function MiEstudio() {
  const u = await usuarioConRol();
  if (!["estudio", "tatuador_estudio"].includes(u.rol)) notFound();
  const [{ ciudades, estilos }, { data: estudio }] = await Promise.all([
    catalogos(),
    u.supabase
      .from("estudios")
      .select("id, nombre, descripcion, direccion, ciudad:ciudades(nombre, pais)")
      .eq("dueno_id", u.id)
      .maybeSingle(),
  ]);

  if (!estudio) {
    return (
      <>
        <h2>Creá tu estudio</h2>
        <p className="mute" style={{ marginBottom: 12 }}>
          Con tu estudio cargado podés publicar lugares para guests y residentes.
        </p>
        <div className="card"><FormEstudio ciudades={ciudades} estilos={estilos} boton="Crear estudio" /></div>
      </>
    );
  }

  const [{ data: publicaciones }, { data: medios }, { count: pendientes }] = await Promise.all([
    u.supabase
      .from("publicaciones")
      .select("id, tipo, estado, desde, hasta, fechas_texto, condiciones(usd_por_dia, usd_por_mes, comision_pct)")
      .eq("estudio_id", estudio.id)
      .order("creado_en", { ascending: false }),
    u.supabase.from("medios").select("id, tipo, ruta, epigrafe").eq("estudio_id", estudio.id).order("creado_en"),
    u.supabase
      .from("postulaciones")
      .select("id, publicacion:publicaciones!inner(estudio_id)", { count: "exact", head: true })
      .eq("publicacion.estudio_id", estudio.id)
      .eq("estado", "pendiente"),
  ]);
  const ciudad = Array.isArray(estudio.ciudad) ? estudio.ciudad[0] : estudio.ciudad;

  return (
    <>
      <div className="card">
        <h2 style={{ margin: 0 }}>{estudio.nombre}</h2>
        <div className="mute">{nombreCiudad(ciudad)}{estudio.direccion ? ` · ${estudio.direccion}` : ""}</div>
        {estudio.descripcion && <p style={{ marginTop: 10, whiteSpace: "pre-wrap" }}>{estudio.descripcion}</p>}
        <div className="row" style={{ gap: 8 }}>
          <Link className="btn alt" href="/mi-estudio/editar">Editar estudio</Link>
          <Link className="btn alt" href={`/estudios/${estudio.id}`}>Ver como lo ven otros</Link>
        </div>
      </div>

      <Link className="card row" href="/postulaciones" style={{ textDecoration: "none" }}>
        <span className="grow"><b>Postulaciones recibidas</b></span>
        {pendientes ? <span className="estado verde">{pendientes} nuevas</span> : <span className="mute">Ver</span>}
      </Link>

      <div className="sec">
        <div className="row"><b className="grow">Publicaciones</b></div>
        {(publicaciones ?? []).map((p) => {
          const c = Array.isArray(p.condiciones) ? p.condiciones[0] : p.condiciones;
          return (
            <Link key={p.id} className="card" href={`/mi-estudio/publicaciones/${p.id}`} style={{ textDecoration: "none", marginTop: 8 }}>
              <div className="row">
                <span className="kind grow">{TIPOS_PUBLICACION[p.tipo]}</span>
                <span className={`estado${p.estado === "publicada" ? " verde" : ""}`}>{ESTADOS_PUBLICACION[p.estado]}</span>
              </div>
              <div>{rangoFechas(p.desde, p.hasta, p.fechas_texto)}</div>
              {c && <div className="mute">{lineaCondiciones(c)}</div>}
            </Link>
          );
        })}
        {!publicaciones?.length && <p className="mute" style={{ marginTop: 6 }}>Todavía no publicaste lugares.</p>}
        <Link className="btn" href="/mi-estudio/publicaciones/nueva">Nueva publicación</Link>
      </div>

      <Galeria medios={medios ?? []} dueño={{ estudioId: estudio.id }} esMiembro={u.esMiembro} editable />
    </>
  );
}
