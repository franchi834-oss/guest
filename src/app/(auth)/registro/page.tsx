import Link from "next/link";
import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { registrar } from "../acciones";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function Registro({ searchParams }: PageProps<"/registro">) {
  const { ref } = await searchParams;
  return (
    <section className="card">
      <h2>Crear cuenta</h2>
      <Formulario accion={registrar} boton="Crear cuenta">
        <label className="fl">Email<input name="email" type="email" autoComplete="email" required /></label>
        <label className="fl">Contraseña<input name="clave" type="password" autoComplete="new-password" minLength={8} required /></label>
        <label className="fl">Repetir contraseña<input name="clave2" type="password" autoComplete="new-password" required /></label>
        <label className="fl">Código de referido (opcional)
          <input name="referido" defaultValue={typeof ref === "string" ? ref : ""} autoCapitalize="characters" />
        </label>
        <label className="chk" style={{ marginTop: 12, borderBottom: 0 }}>
          <input type="checkbox" name="acepta" required />
          <span>Acepto los <Link href="/terminos" target="_blank">términos</Link> y la{" "}
            <Link href="/privacidad" target="_blank">política de privacidad</Link></span>
        </label>
      </Formulario>
      <p className="mute" style={{ marginTop: 14 }}>¿Ya tenés cuenta? <Link href="/ingresar">Ingresá</Link></p>
    </section>
  );
}
