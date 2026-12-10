"use client";

import { useActionState } from "react";
import { cambiarEstado } from "@/app/(app)/postulaciones/acciones";

export function BotonEstado({ id, estado, texto, alt, confirmar }: { id: string; estado: string; texto: string; alt?: boolean; confirmar?: string }) {
  const [res, accion, enviando] = useActionState(cambiarEstado, {});
  return (
    <form
      action={accion}
      onSubmit={(e) => { if (confirmar && !confirm(confirmar)) e.preventDefault(); }}
      className="grow"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="estado" value={estado} />
      <button className={`btn${alt ? " alt" : ""}`} type="submit" disabled={enviando} style={{ marginTop: 8 }}>
        {enviando ? "…" : texto}
      </button>
      {res.error && <p className="err" role="alert">{res.error}</p>}
    </form>
  );
}
