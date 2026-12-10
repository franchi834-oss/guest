import { Formulario } from "@/components/formulario";
import { ACCESIBILIDAD, CHECKLIST_SEGURIDAD } from "@/lib/estudios";
import type { Ciudad, Estilo } from "@/lib/catalogos";
import { guardarEstudio } from "@/app/(app)/mi-estudio/acciones";

type Estudio = {
  nombre: string; descripcion: string; ciudad_id: number | null; direccion: string | null;
  instagram: string | null; estilos: string[]; solo_verificados: boolean;
} & Partial<Record<(typeof CHECKLIST_SEGURIDAD)[number]["campo"] | (typeof ACCESIBILIDAD)[number]["campo"], boolean>>;

export function FormEstudio({ estudio, ciudades, estilos, boton }: { estudio?: Estudio; ciudades: Ciudad[]; estilos: Estilo[]; boton: string }) {
  const e = estudio;
  return (
    <Formulario accion={guardarEstudio} boton={boton}>
      <label className="fl">Nombre del estudio<input name="nombre" defaultValue={e?.nombre} required maxLength={80} /></label>
      <label className="fl">Descripción
        <textarea name="descripcion" rows={4} maxLength={3000} defaultValue={e?.descripcion}
          placeholder="Cuántas estaciones tiene, en qué barrio está, cómo trabajan" />
      </label>
      <label className="fl">Ciudad
        <select name="ciudad_id" defaultValue={e?.ciudad_id ?? ""} required>
          <option value="">Elegí la ciudad</option>
          {ciudades.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}{c.provincia ? `, ${c.provincia}` : ""} ({c.pais})</option>
          ))}
        </select>
      </label>
      <label className="fl">Dirección<input name="direccion" defaultValue={e?.direccion ?? ""} placeholder="Calle y número" /></label>
      <label className="fl">Instagram<input name="instagram" defaultValue={e?.instagram ?? ""} placeholder="@tuestudio" autoCapitalize="none" /></label>
      <fieldset style={{ border: 0, padding: 0, margin: "10px 0 0" }}>
        <legend className="fl" style={{ marginBottom: 8 }}>Estilos que trabajan</legend>
        {estilos.map((s) => (
          <label key={s.slug} className="chip">
            <input type="checkbox" name="estilos" value={s.slug} defaultChecked={e?.estilos.includes(s.slug)} />
            {s.nombre}
          </label>
        ))}
      </fieldset>
      <fieldset style={{ border: 0, padding: 0, margin: "14px 0 0" }}>
        <legend className="fl">Checklist de seguridad</legend>
        <p className="mute">Marcá solo lo que cumple tu estudio. Los tatuadores lo ven en tu publicación.</p>
        {CHECKLIST_SEGURIDAD.map((c) => (
          <label key={c.campo} className="sw"><span>{c.texto}</span>
            <input type="checkbox" name={c.campo} defaultChecked={e?.[c.campo]} /></label>
        ))}
      </fieldset>
      <fieldset style={{ border: 0, padding: 0, margin: "14px 0 0" }}>
        <legend className="fl">Accesibilidad</legend>
        {ACCESIBILIDAD.map((c) => (
          <label key={c.campo} className="sw"><span>{c.texto}</span>
            <input type="checkbox" name={c.campo} defaultChecked={e?.[c.campo]} /></label>
        ))}
        <label className="sw"><span>Solo recibir mensajes de perfiles verificados</span>
          <input type="checkbox" name="solo_verificados" defaultChecked={e?.solo_verificados} /></label>
      </fieldset>
    </Formulario>
  );
}
