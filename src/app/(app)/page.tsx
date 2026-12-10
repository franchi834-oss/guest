import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Filtros } from "@/components/filtros";
import { misBloqueados } from "@/lib/bloqueos";
import { idCiudad, param } from "@/lib/busqueda";
import { catalogos } from "@/lib/catalogos";
import { TIPOS_PUBLICACION, lineaCondiciones } from "@/lib/estudios";
import { nombreCiudad, rangoFechas } from "@/lib/formato";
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

  return (
    <>
      <h2>Estudios que buscan tatuadores</h2>
      <Filtros ciudades={ciudades} estilos={estilos} actual={filtro} conTipo />
      {lista.map((p) => {
        const e = p.estudio;
        const c = Array.isArray(p.condiciones) ? p.condiciones[0] : p.condiciones;
        const ciudadE = Array.isArray(e.ciudad) ? e.ciudad[0] : e.ciudad;
        return (
          <Link key={p.id} href={`/estudios/${e.id}`} className="card" style={{ textDecoration: "none" }}>
            <div className="row">
              <Avatar id={e.id} nombre={e.nombre} />
              <div className="grow">
                <div className="kind">{TIPOS_PUBLICACION[p.tipo]} · {rangoFechas(p.desde, p.hasta, p.fechas_texto)}</div>
                <h3>{e.nombre}{e.verificado_en && <span className="kind"> ✓</span>}</h3>
                <div className="mute">{nombreCiudad(ciudadE)}</div>
              </div>
            </div>
            <div>{p.estilos.map((s) => <span key={s} className="tag">{nombreEstilo(s)}</span>)}</div>
            <div className="mute" style={{ marginTop: 8 }}>
              {c ? lineaCondiciones(c) : esCliente ? "Tocá para ver el estudio" : "🔒 Condiciones solo para miembros"}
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
