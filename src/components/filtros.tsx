import type { Ciudad, Estilo } from "@/lib/catalogos";

type Props = {
  ciudades: Ciudad[];
  estilos: Estilo[];
  actual: { ciudad?: string; estilo?: string; tipo?: string };
  conTipo?: boolean;
};

/** Filtros por ciudad, estilo y tipo. Formulario GET: funciona sin JS y deja la URL compartible. */
export function Filtros({ ciudades, estilos, actual, conTipo }: Props) {
  return (
    <form method="get" className="card" style={{ padding: 12 }}>
      <div className="row">
        <select name="ciudad" defaultValue={actual.ciudad ?? ""} aria-label="Ciudad" className="input grow" style={{ marginTop: 0 }}>
          <option value="">Todas las ciudades</option>
          {ciudades.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <select name="estilo" defaultValue={actual.estilo ?? ""} aria-label="Estilo" className="input grow" style={{ marginTop: 0 }}>
          <option value="">Todos los estilos</option>
          {estilos.map((e) => <option key={e.slug} value={e.slug}>{e.nombre}</option>)}
        </select>
      </div>
      {conTipo && (
        <div style={{ marginTop: 10 }} role="group" aria-label="Tipo">
          {[["", "Todo"], ["guest", "Guest"], ["residencia", "Residencia"]].map(([v, t]) => (
            <label key={v} className="chip">
              <input type="radio" name="tipo" value={v} defaultChecked={(actual.tipo ?? "") === v} />{t}
            </label>
          ))}
        </div>
      )}
      <button className="btn" type="submit" style={{ marginTop: 6 }}>Filtrar</button>
    </form>
  );
}
