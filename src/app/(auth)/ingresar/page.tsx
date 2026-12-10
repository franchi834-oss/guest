import Link from "next/link";
import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { ingresar } from "../acciones";

export const metadata: Metadata = { title: "Ingresar" };

export default async function Ingresar({ searchParams }: PageProps<"/ingresar">) {
  const { volver, error } = await searchParams;
  return (
    <section className="card">
      <h2>Iniciar sesión</h2>
      {error === "enlace" && <p className="err" role="alert">El enlace venció o ya se usó. Probá de nuevo.</p>}
      <Formulario accion={ingresar} boton="Ingresar">
        <input type="hidden" name="volver" value={typeof volver === "string" ? volver : "/"} />
        <label className="fl">Email<input name="email" type="email" autoComplete="email" required /></label>
        <label className="fl">Contraseña<input name="clave" type="password" autoComplete="current-password" required /></label>
      </Formulario>
      <p className="mute" style={{ marginTop: 14 }}>
        <Link href="/recuperar">Olvidé mi contraseña</Link> · ¿No tenés cuenta? <Link href="/registro">Creala acá</Link>
      </p>
    </section>
  );
}
