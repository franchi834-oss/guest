import Link from "next/link";
import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { recuperar } from "../acciones";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function Recuperar() {
  return (
    <section className="card">
      <h2>Recuperar contraseña</h2>
      <p className="mute">Te mandamos un enlace para elegir una contraseña nueva.</p>
      <Formulario accion={recuperar} boton="Enviar enlace">
        <label className="fl">Email<input name="email" type="email" autoComplete="email" required /></label>
      </Formulario>
      <p className="mute" style={{ marginTop: 14 }}><Link href="/ingresar">Volver</Link></p>
    </section>
  );
}
