import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Filtros } from "@/components/filtros";
import { misBloqueados } from "@/lib/bloqueos";
import { idCiudad, param } from "@/lib/busqueda";
import { catalogos } from "@/lib/catalogos";
import { bandera, nombreCiudad } from "@/lib/formato";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Tatuadores" };

export default async function Tatuadores({ searchParams }: PageProps<"/tatuadores">) {
  const sp = await searchParams;
  const filtro = { ciudad: param(sp.ciudad), estilo: param(sp.estilo) };
  const u = await usuarioConRol();
  const [{ ciudades, estilos }, bloqueados] = await Promise.all([catalogos(), misBloqueados()]);

  let q = u.supabase
    .from("perfiles")
    .select("id, nombre, estilos, anios_experiencia, avatar_path, verificado_en, pais, ciudad:ciudades(nombre, pais)")
    .in("rol", ["tatuador", "tatuador_estudio"])
    .neq("nombre", "")
    .neq("id", u.id)
    .order("verificado_en", { ascending: false, nullsFirst: false })
    .order("creado_en", { ascending: false })
    .limit(50);
  const ciudad = idCiudad(filtro.ciudad);
  if (ciudad) q = q.eq("ciudad_id", ciudad);
  if (filtro.estilo) q = q.contains("estilos", [filtro.estilo]);
  const { data, error } = await q;
  if (error) throw error;
  const ids = (data ?? []).map((p) => p.id);
  const { data: puntajes } = ids.length
    ? await u.supabase.from("puntajes_tatuadores").select("tatuador_id, promedio").in("tatuador_id", ids)
    : { data: [] };
  const puntaje = new Map((puntajes ?? []).map((p) => [p.tatuador_id, p.promedio]));
  const nombreEstilo = (s: string) => estilos.find((e) => e.slug === s)?.nombre ?? s;
  const lista = (data ?? []).filter((p) => !bloqueados.has(p.id));

  return (
    <>
      <h2>Tatuadores</h2>
      <Filtros ciudades={ciudades} estilos={estilos} actual={filtro} />
      {lista.map((p) => {
        const c = Array.isArray(p.ciudad) ? p.ciudad[0] : p.ciudad;
        return (
          <Link key={p.id} href={`/tatuadores/${p.id}`} className="card" style={{ textDecoration: "none" }}>
            <div className="row">
              <Avatar id={p.id} nombre={p.nombre} ruta={p.avatar_path} />
              <div className="grow">
                <h3>{p.nombre}{p.verificado_en && <span className="kind"> ✓</span>}</h3>
                <div className="mute">
                  {c ? nombreCiudad(c) : bandera(p.pais)}
                  {puntaje.get(p.id) && <> · <span className="star">★ {puntaje.get(p.id)}</span></>}
                  {p.anios_experiencia != null && <> · {p.anios_experiencia} años</>}
                </div>
              </div>
            </div>
            <div>{p.estilos.map((s) => <span key={s} className="tag">{nombreEstilo(s)}</span>)}</div>
          </Link>
        );
      })}
      {!lista.length && <div className="card"><b>No encontramos tatuadores con esos filtros</b></div>}
    </>
  );
}
