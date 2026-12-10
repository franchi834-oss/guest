import type { Metadata } from "next";
import Link from "next/link";
import { Formulario } from "@/components/formulario";
import { SubirAvatar } from "@/components/subir-avatar";
import { catalogos } from "@/lib/catalogos";
import { usuarioConRol } from "@/lib/usuario";
import { guardarPerfil } from "../acciones";

export const metadata: Metadata = { title: "Editar perfil" };

export default async function EditarPerfil() {
  const u = await usuarioConRol();
  const [{ ciudades, estilos, paises }, { data: p }] = await Promise.all([
    catalogos(),
    u.supabase
      .from("perfiles")
      .select("nombre, usuario, bio, ciudad_id, pais, instagram, estilos, anios_experiencia, solo_verificados, avatar_path")
      .eq("id", u.id)
      .single(),
  ]);
  if (!p) throw new Error("Perfil no encontrado");
  const tatua = ["tatuador", "tatuador_estudio", "aprendiz"].includes(u.rol);

  return (
    <>
      <h2>Editar perfil</h2>
      <div className="card">
        <SubirAvatar id={u.id} nombre={p.nombre} ruta={p.avatar_path} />
      </div>
      <div className="card">
        <Formulario accion={guardarPerfil} boton="Guardar cambios">
          <label className="fl">Nombre<input name="nombre" defaultValue={p.nombre} required maxLength={80} /></label>
          <label className="fl">Usuario (opcional)
            <input name="usuario" defaultValue={p.usuario ?? ""} placeholder="tu.usuario" autoCapitalize="none" />
          </label>
          <label className="fl">Sobre vos
            <textarea name="bio" rows={4} defaultValue={p.bio} maxLength={1000}
              placeholder="Contá tu experiencia, qué te gusta tatuar y cómo trabajás" />
          </label>
          <label className="fl">Ciudad
            <select name="ciudad_id" defaultValue={p.ciudad_id ?? ""}>
              <option value="">Elegí tu ciudad</option>
              {ciudades.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}{c.provincia ? `, ${c.provincia}` : ""} ({c.pais})</option>
              ))}
            </select>
          </label>
          <label className="fl">País de origen
            <select name="pais" defaultValue={p.pais ?? ""}>
              <option value="">Elegí tu país</option>
              {paises.map((x) => <option key={x.codigo} value={x.codigo}>{x.nombre}</option>)}
            </select>
          </label>
          {tatua && (
            <>
              <fieldset style={{ border: 0, padding: 0, margin: "10px 0 0" }}>
                <legend className="fl" style={{ marginBottom: 8 }}>Estilos</legend>
                {estilos.map((e) => (
                  <label key={e.slug} className="chip">
                    <input type="checkbox" name="estilos" value={e.slug} defaultChecked={p.estilos.includes(e.slug)} />
                    {e.nombre}
                  </label>
                ))}
              </fieldset>
              <label className="fl">Años de experiencia
                <input name="anios_experiencia" type="number" min={0} max={80} inputMode="numeric"
                  defaultValue={p.anios_experiencia ?? ""} />
              </label>
            </>
          )}
          <label className="fl">Instagram
            <input name="instagram" defaultValue={p.instagram ?? ""} placeholder="@tuusuario" autoCapitalize="none" />
          </label>
          <label className="sw" style={{ marginTop: 10 }}>
            <span>Solo recibir mensajes de perfiles verificados</span>
            <input type="checkbox" name="solo_verificados" defaultChecked={p.solo_verificados} />
          </label>
        </Formulario>
      </div>
      <p className="mute"><Link href="/perfil">Volver a mi perfil</Link></p>
    </>
  );
}
