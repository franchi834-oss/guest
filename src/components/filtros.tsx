import type { Ciudad, Estilo } from "@/lib/catalogos";

type Props = {
  ciudades: Ciudad[];
  estilos: Estilo[];
  actual: { ciudad?: string; estilo?: string; tipo?: string };
  conTipo?: boolean;
};

const TIPOS = [
  ["", "✨", "Todo"],
  ["guest", "✈️", "Guest spots"],
  ["residencia", "🏠", "Residencias"],
] as const;

/** Buscador por ciudad, estilo y tipo. Formulario GET: funciona sin JS y deja la URL compartible. */
export function Filtros({ ciudades, estilos, actual, conTipo }: Props) {
  return (
    <form method="get" className="card buscador" role="search">
      <div className="buscador-tit">
        <span className="lupa" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
        </span>
        <div>
          <b>¿Dónde querés tatuar?</b>
          <span className="mute">Elegí ciudad y estilo</span>
        </div>
      </div>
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
        <div className="cats" role="radiogroup" aria-label="Tipo">
          {TIPOS.map(([v, icono, t]) => (
            <label key={v}>
              <input type="radio" name="tipo" value={v} defaultChecked={(actual.tipo ?? "") === v} />
              <span aria-hidden="true">{icono}</span>
              {t}
            </label>
          ))}
        </div>
      )}
      <button className="btn" type="submit" style={{ marginTop: 10 }}>Buscar</button>
    </form>
  );
}
