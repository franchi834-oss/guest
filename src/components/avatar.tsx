import { urlPublica } from "@/lib/archivos";
import { colorAvatar, iniciales } from "@/lib/formato";

export function Avatar({ id, nombre, ruta, tamaño = 46 }: { id: string; nombre: string; ruta?: string | null; tamaño?: number }) {
  const estilo = { width: tamaño, height: tamaño, fontSize: Math.round(tamaño * 0.35) };
  if (ruta) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="av" style={{ ...estilo, objectFit: "cover" }} src={urlPublica("avatares", ruta)} alt="" />;
  }
  return (
    <div className="av" style={{ ...estilo, background: colorAvatar(id) }} aria-hidden="true">
      {iniciales(nombre)}
    </div>
  );
}
