import Link from "next/link";
import { Filtros } from "@/components/filtros";
import { misBloqueados } from "@/lib/bloqueos";
import { idCiudad, param } from "@/lib/busqueda";
import { catalogos } from "@/lib/catalogos";
import { TIPOS_PUBLICACION, lineaCondiciones } from "@/lib/estudios";
import { colorAvatar, iniciales, nombreCiudad, rangoFechas } from "@/lib/formato";
import { urlPublica } from "@/lib/archivos";
import { usuarioConRol } from "@/lib/usuario";

export default async function Explorar({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const filtro = { ciudad: param(sp.ciudad), estilo: param(sp.estilo), tipo: param(sp.tipo) };
  const u = await usuarioConRol();
  const [{ ciudades, estilos }, bloqueados] = await Promise.all([catalogos(), misBloqueados()]);

  let q = u.supabase
    .from("publicaciones")
    .select(
      "id, tipo, desde, hasta, fechas_texto, estilos, condiciones(usd_por_dia, usd_por_mes, comision_pct), estudio:estudios!inner(id, nombre, dueno_id, verificado_en, ciudad_id, ciudad:ciudades(nombre, pais))",
    )
    .eq("estado", "publicada")
    .order("creado_en", { ascending: false })
    .limit(50);
  const ciudad = idCiudad(filtro.ciudad);
  if (ciudad) q = q.eq("estudio.ciudad_id", ciudad);
  if (filtro.estilo) q = q.contains("estilos", [filtro.estilo]);
  if (filtro.tipo === "guest" || filtro.tipo === "residencia") q = q.eq("tipo", filtro.tipo);
  const { data, error } = await q;
  if (error) throw error;

  const nombreEstilo = (s: string) => estilos.find((e) => e.slug === s)?.nombre ?? s;
  const lista = (data ?? []).filter((p) => !bloqueados.has(p.estudio.dueno_id));
  const esCliente = u.rol === "cliente";

  // Una foto por estudio para la tarjeta: la primera de su galería.
  const idsEstudios = [...new Set(lista.map((p) => p.estudio.id))];
  const portadas = new Map<string, string>();
  if (idsEstudios.length) {
    const { data: fotos } = await u.supabase
      .from("medios")
      .select("estudio_id, ruta")
      .in("estudio_id", idsEstudios)
      .eq("tipo", "foto")
      .order("orden")
      .order("creado_en");
    for (const f of fotos ?? []) if (f.estudio_id && !portadas.has(f.estudio_id)) portadas.set(f.estudio_id, f.ruta);
  }

  return (
    <>
      <h2>Explorá estudios</h2>
      <p className="mute" style={{ marginBottom: 12 }}>Guest spots y residencias en estudios que buscan tatuadores.</p>
      <Filtros ciudades={ciudades} estilos={estilos} actual={filtro} conTipo />
      {lista.map((p) => {
        const e = p.estudio;
        const c = Array.isArray(p.condiciones) ? p.condiciones[0] : p.condiciones;
        const ciudadE = Array.isArray(e.ciudad) ? e.ciudad[0] : e.ciudad;
        return (
          <Link key={p.id} href={`/estudios/${e.id}`} className="tarjeta">
            <div className="tarjeta-foto">
              {portadas.has(e.id) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urlPublica("galeria", portadas.get(e.id)!)} alt={`Foto de ${e.nombre}`} loading="lazy" />
              ) : (
                <div className="tarjeta-portada" style={{ background: `linear-gradient(135deg, ${colorAvatar(e.id)}, #1b1b22)` }} aria-hidden="true">
                  {iniciales(e.nombre)}
                </div>
              )}
              <span className="tarjeta-chip">
                {e.verificado_en ? "✓ Verificado · " : ""}{TIPOS_PUBLICACION[p.tipo]}
              </span>
            </div>
            <div className="tarjeta-datos">
              <span>{e.nombre} · {nombreCiudad(ciudadE)}</span>
            </div>
            <div className="mute">{rangoFechas(p.desde, p.hasta, p.fechas_texto)}{p.estilos.length ? ` · ${p.estilos.map(nombreEstilo).join(", ")}` : ""}</div>
            <div style={{ marginTop: 4, fontSize: 14.5 }}>
              {c ? <b>{lineaCondiciones(c)}</b> : esCliente ? "Tocá para ver el estudio" : "🔒 Condiciones solo para miembros"}
            </div>
          </Link>
        );
      })}
      {!lista.length && (
        <div className="card"><b>No hay publicaciones con esos filtros</b>
          <p className="mute">Probá con otra ciudad o estilo.</p></div>
      )}
    </>
  );
}
