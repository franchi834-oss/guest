"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import type { EstadoForm } from "@/app/(auth)/acciones";

type Accion = (estado: EstadoForm, form: FormData) => Promise<EstadoForm>;

/** Formulario con estado de envío, error y mensaje de éxito. */
/** `mantener`: al terminar bien, deja el formulario a la vista y muestra el mensaje abajo. */
export function Formulario({ accion, boton, children, mantener }: { accion: Accion; boton: string; children: ReactNode; mantener?: boolean }) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  // Con JS enviamos a mano para que React no vacíe los campos cuando hay un error.
  // `action` queda como respaldo: si se envía antes de que cargue el JS, va por POST
  // a la acción del servidor (nunca por GET con la contraseña en la URL).
  function alEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => enviar(datos));
  }
  if (estado.ok && !mantener) {
    return <div className="card" role="status">{estado.ok}</div>;
  }
  return (
    <form action={enviar} onSubmit={alEnviar} noValidate>
      {children}
      {estado.error && <p className="err" role="alert">{estado.error}</p>}
      {estado.ok && <p className="ok" role="status" style={{ marginTop: 8, fontWeight: 700 }}>{estado.ok}</p>}
      <button className="btn" type="submit" disabled={enviando}>
        {enviando ? "Un momento…" : boton}
      </button>
    </form>
  );
}
