import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { nuevaClave } from "@/app/(auth)/acciones";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default function NuevaClave() {
  return (
    <main className="page" style={{ paddingTop: 48 }}>
      <section className="card">
        <h2>Elegí una contraseña nueva</h2>
        <Formulario accion={nuevaClave} boton="Guardar">
          <label className="fl">Contraseña nueva<input name="clave" type="password" autoComplete="new-password" minLength={8} required /></label>
          <label className="fl">Repetir contraseña<input name="clave2" type="password" autoComplete="new-password" required /></label>
        </Formulario>
      </section>
    </main>
  );
}
