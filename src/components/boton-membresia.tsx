"use client";

import { useActionState } from "react";
import { cancelarMembresia, suscribirme } from "@/app/(app)/membresia/acciones";

export function BotonSuscribirme({ plan, texto, deshabilitado }: { plan: string; texto: string; deshabilitado?: boolean }) {
  const [res, accion, enviando] = useActionState(suscribirme, {});
  return (
    <form action={accion}>
      <input type="hidden" name="plan" value={plan} />
      <button className="btn" type="submit" disabled={enviando || deshabilitado} style={{ marginTop: 8 }}>
        {enviando ? "Te llevamos a Mercado Pago…" : texto}
      </button>
      {res.error && <p className="err" role="alert">{res.error}</p>}
    </form>
  );
}

export function BotonCancelarMembresia({ hasta }: { hasta: string | null }) {
  const [res, accion, enviando] = useActionState(cancelarMembresia, {});
  if (res.ok) return <p className="ok" role="status">{res.ok}</p>;
  const aviso = hasta
    ? `¿Cancelar la membresía? No se te va a cobrar más y la seguís teniendo hasta el ${hasta}.`
    : "¿Cancelar la membresía?";
  return (
    <form action={accion} onSubmit={(e) => { if (!confirm(aviso)) e.preventDefault(); }}>
      <button className="btn alt" type="submit" disabled={enviando} style={{ marginTop: 8 }}>
        {enviando ? "…" : "Cancelar membresía"}
      </button>
      {res.error && <p className="err" role="alert">{res.error}</p>}
    </form>
  );
}
