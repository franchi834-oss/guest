"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { extension, LIMITE_GALERIA_GRATIS, TAMAÑO_MAXIMO_MB, TIPOS_GALERIA, urlPublica } from "@/lib/archivos";
import { supabaseNavegador } from "@/lib/supabase/navegador";

export type Medio = { id: string; tipo: string; ruta: string; epigrafe: string };

type Props = {
  medios: Medio[];
  /** Dueño: un perfil o un estudio. */
  dueño: { perfilId: string } | { estudioId: string };
  esMiembro: boolean;
  editable: boolean;
};

export function Galeria({ medios, dueño, esMiembro, editable }: Props) {
  const router = useRouter();
  const [estado, setEstado] = useState<{ subiendo?: boolean; error?: string }>({});
  const lleno = !esMiembro && medios.length >= LIMITE_GALERIA_GRATIS;

  async function subir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!archivos.length) return;
    setEstado({ subiendo: true });
    const supabase = supabaseNavegador();
    const carpeta = "perfilId" in dueño ? dueño.perfilId : `estudios/${dueño.estudioId}`;
    for (const archivo of archivos) {
      if (!TIPOS_GALERIA.includes(archivo.type)) {
        setEstado({ error: `"${archivo.name}" no es una foto o video compatible` });
        continue;
      }
      if (archivo.size > TAMAÑO_MAXIMO_MB * 1024 * 1024) {
        setEstado({ error: `"${archivo.name}" pesa más de ${TAMAÑO_MAXIMO_MB} MB` });
        continue;
      }
      const ruta = `${carpeta}/${crypto.randomUUID()}.${extension(archivo.name, archivo.type)}`;
      const subida = await supabase.storage.from("galeria").upload(ruta, archivo, { contentType: archivo.type });
      if (subida.error) {
        setEstado({ error: "No pudimos subir el archivo. Probá de nuevo." });
        break;
      }
      const fila = {
        tipo: archivo.type.startsWith("video/") ? "video" : "foto",
        ruta,
        perfil_id: "perfilId" in dueño ? dueño.perfilId : null,
        estudio_id: "estudioId" in dueño ? dueño.estudioId : null,
      };
      const { error } = await supabase.from("medios").insert(fila);
      if (error) {
        await supabase.storage.from("galeria").remove([ruta]);
        setEstado({
          error: error.message.includes("hasta 5")
            ? "Sin membresía podés tener hasta 5 fotos o videos."
            : "No pudimos guardar el archivo.",
        });
        break;
      }
    }
    setEstado((s) => ({ ...s, subiendo: false }));
    router.refresh();
  }

  async function quitar(m: Medio) {
    if (!confirm("¿Quitar este archivo de tu galería?")) return;
    const supabase = supabaseNavegador();
    const { error } = await supabase.from("medios").delete().eq("id", m.id);
    if (error) return setEstado({ error: "No pudimos quitarlo" });
    await supabase.storage.from("galeria").remove([m.ruta]);
    router.refresh();
  }

  return (
    <div className="sec">
      <b>
        {editable ? "Mi galería" : "Galería"} ({medios.length}
        {editable && !esMiembro ? ` de ${LIMITE_GALERIA_GRATIS}` : ""})
      </b>
      {medios.length > 0 ? (
        <div className="mg">
          {medios.map((m) => (
            <div key={m.id}>
              {m.tipo === "video" ? (
                <video src={urlPublica("galeria", m.ruta)} controls preload="metadata" playsInline />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urlPublica("galeria", m.ruta)} alt={m.epigrafe || "Trabajo"} loading="lazy" />
              )}
              {editable && (
                <button type="button" className="quitar" aria-label="Quitar" onClick={() => quitar(m)}>×</button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="mute" style={{ margin: "6px 0" }}>{editable ? "Todavía no subiste trabajos." : "Sin trabajos publicados."}</p>
      )}
      {editable && (
        <>
          <p className="mute">
            Fotos y videos de hasta {TAMAÑO_MAXIMO_MB} MB.{" "}
            {esMiembro ? "Con tu membresía no tenés límite." : `Sin membresía, hasta ${LIMITE_GALERIA_GRATIS}.`}
          </p>
          <label className="btn alt" style={{ cursor: lleno ? "not-allowed" : "pointer", opacity: lleno ? 0.45 : 1 }}>
            {estado.subiendo ? "Subiendo…" : lleno ? "Llegaste al límite gratis" : "Subir fotos o videos"}
            <input type="file" accept={TIPOS_GALERIA.join(",")} multiple hidden onChange={subir}
              disabled={estado.subiendo || lleno} />
          </label>
          {estado.error && <p className="err" role="alert">{estado.error}</p>}
        </>
      )}
    </div>
  );
}
