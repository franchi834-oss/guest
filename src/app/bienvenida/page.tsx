import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Formulario } from "@/components/formulario";
import { ROLES } from "@/lib/roles";
import { usuarioActual } from "@/lib/usuario";
import { elegirRol } from "./acciones";

export const metadata: Metadata = { title: "Bienvenida" };

export default async function Bienvenida() {
  const u = await usuarioActual();
  if (u.perfil.rol) redirect("/");
  return (
    <main className="page" style={{ paddingTop: 32 }}>
      <h1>Bienvenida a Guest</h1>
      <p className="mute" style={{ margin: "6px 0 16px" }}>
        Contanos cómo vas a usar la app. Esta elección no se puede cambiar después.
      </p>
      <Formulario accion={elegirRol} boton="Continuar">
        <label className="fl">Tu nombre o el de tu estudio, tienda o evento
          <input name="nombre" autoComplete="name" required defaultValue={u.perfil.nombre} />
        </label>
        <fieldset style={{ border: 0, padding: 0, margin: "16px 0 0" }}>
          <legend className="fl" style={{ marginBottom: 8 }}>Soy…</legend>
          {ROLES.map((r) => (
            <label key={r.rol} className="card row" style={{ display: "flex", gap: 12, cursor: "pointer" }}>
              <input type="radio" name="rol" value={r.rol} required />
              <span>
                <b>{r.nombre}</b>
                <span className="mute" style={{ display: "block" }}>{r.descripcion}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </Formulario>
    </main>
  );
}
