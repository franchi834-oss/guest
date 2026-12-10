import type { Metadata } from "next";
import { nombreRol } from "@/lib/roles";
import { usuarioConRol } from "@/lib/usuario";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function Perfil() {
  const u = await usuarioConRol();
  return (
    <>
      <h2>Mi perfil</h2>
      <div className="card">
        <h3>{u.perfil.nombre || "Sin nombre"}</h3>
        <div className="mute">{nombreRol(u.rol)} · {u.email}</div>
        <div className="sec">
          <div className="chk"><span>Identidad</span><b style={{ marginLeft: "auto" }}>
            {u.perfil.verificado_en ? "Verificada" : "Sin verificar"}</b></div>
          <div className="chk"><span>Membresía</span><b style={{ marginLeft: "auto" }}>
            {u.esMiembro ? "Activa" : "Sin activar"}</b></div>
          <div className="chk"><span>Tu código de referido</span><b style={{ marginLeft: "auto" }}>
            {u.perfil.codigo_referido}</b></div>
        </div>
      </div>
      <p className="mute">La edición del perfil, la galería y la verificación de identidad llegan en las etapas 1 y 2.</p>
    </>
  );
}
