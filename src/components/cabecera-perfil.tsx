import { Avatar } from "@/components/avatar";
import { nombreCiudad } from "@/lib/formato";
import { urlInstagram } from "@/lib/instagram";
import { nombreRol, type Rol } from "@/lib/roles";
import type { Estilo } from "@/lib/catalogos";
import type { PerfilPublico } from "@/lib/perfiles";

export function CabeceraPerfil({ datos, estilos }: { datos: PerfilPublico; estilos: Estilo[] }) {
  const { perfil: p, puntaje, equipo } = datos;
  const nombreEstilo = (s: string) => estilos.find((e) => e.slug === s)?.nombre ?? s;
  const ciudad = Array.isArray(p.ciudad) ? p.ciudad[0] : p.ciudad;
  return (
    <div className="card">
      <div className="row">
        <Avatar id={p.id} nombre={p.nombre} ruta={p.avatar_path} tamaño={64} />
        <div className="grow">
          <h2 style={{ margin: 0 }}>{p.nombre || "Sin nombre"}</h2>
          <div className="mute">
            {nombreRol(p.rol as Rol)}
            {ciudad && <> · {nombreCiudad(ciudad)}</>}
            {puntaje && <> · <span className="star">★ {puntaje.promedio}</span> ({puntaje.cantidad})</>}
            {p.anios_experiencia != null && <> · {p.anios_experiencia} años</>}
          </div>
          {p.verificado_en && <div className="kind" style={{ marginTop: 2 }}>✓ Perfil verificado</div>}
        </div>
      </div>
      {p.estilos.length > 0 && <div>{p.estilos.map((s) => <span key={s} className="tag">{nombreEstilo(s)}</span>)}</div>}
      {p.bio && <p style={{ marginTop: 12, whiteSpace: "pre-wrap" }}>{p.bio}</p>}
      {equipo.map((e, i) => {
        const est = Array.isArray(e.estudio) ? e.estudio[0] : e.estudio;
        return est ? <div key={i} className="mute" style={{ marginTop: 6 }}>Trabaja en {est.nombre}</div> : null;
      })}
      {p.instagram && (
        <a className="btn alt" href={urlInstagram(p.instagram)} target="_blank" rel="noopener noreferrer">
          Instagram @{p.instagram}
        </a>
      )}
    </div>
  );
}
