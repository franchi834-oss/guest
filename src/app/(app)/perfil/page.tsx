import type { Metadata } from "next";
import Link from "next/link";
import { CabeceraPerfil } from "@/components/cabecera-perfil";
import { Formulario } from "@/components/formulario";
import { Galeria } from "@/components/galeria";
import { catalogos } from "@/lib/catalogos";
import { perfilPublico } from "@/lib/perfiles";
import { puedeSumarOtraParte } from "@/lib/roles";
import { usuarioConRol } from "@/lib/usuario";
import { pasarATatuadorEstudio } from "./acciones";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function Perfil() {
  const u = await usuarioConRol();
  const [datos, { estilos }] = await Promise.all([perfilPublico(u.id), catalogos()]);
  if (!datos) throw new Error("Perfil no encontrado");
  const conGaleria = ["tatuador", "tatuador_estudio", "aprendiz"].includes(u.rol);

  return (
    <>
      <CabeceraPerfil datos={datos} estilos={estilos} />
      <Link className="btn alt" href="/perfil/editar" style={{ marginTop: 0, marginBottom: 12 }}>Editar perfil</Link>

      {conGaleria && <Galeria medios={datos.medios} dueño={{ perfilId: u.id }} esMiembro={u.esMiembro} editable />}

      <div className="card sec">
        <div className="chk"><span>Email</span><b style={{ marginLeft: "auto" }}>{u.email}</b></div>
        <div className="chk"><span>Identidad</span><b style={{ marginLeft: "auto" }}>
          {u.perfil.verificado_en ? "Verificada" : "Sin verificar"}</b></div>
        <div className="chk"><span>Membresía</span><b style={{ marginLeft: "auto" }}>
          {u.esMiembro ? "Activa" : <Link href="/membresia">Sin activar</Link>}</b></div>
        <div className="chk" style={{ borderBottom: 0 }}><span>Tu código de referido</span><b style={{ marginLeft: "auto" }}>
          {u.perfil.codigo_referido}</b></div>
      </div>

      {puedeSumarOtraParte(u.rol) && (
        <div className="card">
          <h3>{u.rol === "tatuador" ? "¿También tenés estudio?" : "¿También tatuás?"}</h3>
          <p className="mute" style={{ marginTop: 4 }}>
            Pasá tu cuenta a <b>tatuador con estudio</b> para manejar las dos cosas desde acá.
            Si tenés membresía, después podés cambiarla por la combinada.
          </p>
          <Formulario accion={pasarATatuadorEstudio} boton={u.rol === "tatuador" ? "Sumar mi estudio" : "Sumar mi perfil de tatuador"}>
            {null}
          </Formulario>
        </div>
      )}
    </>
  );
}
