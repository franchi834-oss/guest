import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Formulario } from "@/components/formulario";
import { catalogos } from "@/lib/catalogos";
import { ESTADOS_PUBLICACION, TIPOS_PUBLICACION } from "@/lib/estudios";
import { usuarioConRol } from "@/lib/usuario";
import { guardarPublicacion } from "../../acciones";

export const metadata: Metadata = { title: "Publicación" };

export default async function EditarPublicacion({ params }: PageProps<"/mi-estudio/publicaciones/[id]">) {
  const { id } = await params;
  const u = await usuarioConRol();
  const { data: estudio } = await u.supabase.from("estudios").select("id").eq("dueno_id", u.id).maybeSingle();
  if (!estudio) redirect("/mi-estudio");
  const { estilos } = await catalogos();

  const nueva = id === "nueva";
  let p = null;
  if (!nueva) {
    const { data } = await u.supabase
      .from("publicaciones")
      .select("*, condiciones(*)")
      .eq("id", id)
      .eq("estudio_id", estudio.id)
      .maybeSingle();
    if (!data) notFound();
    p = data;
  }
  const c = p ? (Array.isArray(p.condiciones) ? p.condiciones[0] : p.condiciones) : null;

  return (
    <>
      <h2>{nueva ? "Nueva publicación" : "Editar publicación"}</h2>
      <div className="card">
        <Formulario accion={guardarPublicacion} boton={nueva ? "Guardar publicación" : "Guardar cambios"}>
          {p && <input type="hidden" name="id" value={p.id} />}
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="fl" style={{ marginBottom: 8 }}>Buscás</legend>
            {Object.entries(TIPOS_PUBLICACION).map(([v, t]) => (
              <label key={v} className="chip">
                <input type="radio" name="tipo" value={v} defaultChecked={(p?.tipo ?? "guest") === v} required />{t}
              </label>
            ))}
          </fieldset>
          <div className="row">
            <label className="fl grow">Desde<input name="desde" type="date" defaultValue={p?.desde ?? ""} /></label>
            <label className="fl grow">Hasta<input name="hasta" type="date" defaultValue={p?.hasta ?? ""} /></label>
          </div>
          <label className="fl">O describilo con palabras (opcional)
            <input name="fechas_texto" defaultValue={p?.fechas_texto ?? ""} placeholder="Ej.: Desde marzo 2027, 6 meses" maxLength={120} />
          </label>
          <fieldset style={{ border: 0, padding: 0, margin: "10px 0 0" }}>
            <legend className="fl" style={{ marginBottom: 8 }}>Estilos que buscás</legend>
            {estilos.map((s) => (
              <label key={s.slug} className="chip">
                <input type="checkbox" name="estilos" value={s.slug} defaultChecked={p?.estilos.includes(s.slug)} />{s.nombre}
              </label>
            ))}
          </fieldset>
          <label className="fl">Descripción
            <textarea name="descripcion" rows={4} maxLength={3000} defaultValue={p?.descripcion ?? ""}
              placeholder="Qué buscás, cómo es el trabajo en el estudio" />
          </label>

          <h3 style={{ marginTop: 18 }}>Condiciones</h3>
          <p className="mute">Solo las ven los tatuadores con membresía.</p>
          <div className="row">
            <label className="fl grow">USD por día<input name="usd_por_dia" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={c?.usd_por_dia ?? ""} /></label>
            <label className="fl grow">USD por mes<input name="usd_por_mes" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={c?.usd_por_mes ?? ""} /></label>
            <label className="fl grow">% comisión<input name="comision_pct" type="number" min={0} max={100} step="0.5" inputMode="decimal" defaultValue={c?.comision_pct ?? 0} /></label>
          </div>
          <label className="fl">Depósito<input name="deposito" defaultValue={c?.deposito ?? ""} placeholder="Ej.: Sin depósito, o USD 100 reembolsables" /></label>
          <label className="fl">Estadía<input name="estadia" defaultValue={c?.estadia ?? ""} placeholder="Ej.: 14 días (mínimo 7)" /></label>
          <label className="fl">Qué ofrece el estudio (uno por renglón)
            <textarea name="ofrece" rows={4} defaultValue={c?.ofrece.join("\n") ?? ""} placeholder={"Cabina privada con estación equipada\nInsumos básicos\nDifusión en redes"} />
          </label>
          <label className="fl">Requisitos para postularse (uno por renglón)
            <textarea name="requisitos" rows={4} defaultValue={c?.requisitos.join("\n") ?? ""} placeholder={"Portfolio con 10 trabajos\n2 años de experiencia"} />
          </label>

          <label className="fl">Estado
            <select name="estado" defaultValue={p?.estado ?? "publicada"}>
              {Object.entries(ESTADOS_PUBLICACION).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
        </Formulario>
      </div>
      <p className="mute"><Link href="/mi-estudio">Volver</Link></p>
    </>
  );
}
