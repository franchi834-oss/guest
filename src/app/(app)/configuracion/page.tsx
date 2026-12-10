import type { Metadata } from "next";
import Link from "next/link";
import { Formulario } from "@/components/formulario";
import { leerPreferencias } from "@/lib/preferencias";
import { usuarioConRol } from "@/lib/usuario";
import { desbloquear } from "../mensajes/acciones";
import { cambiarClave, cambiarEmail, guardarDatosPersonales, guardarPreferencias } from "./acciones";

export const metadata: Metadata = { title: "Configuración de la cuenta" };

function Seccion({ titulo, children, abierta }: { titulo: string; children: React.ReactNode; abierta?: boolean }) {
  return (
    <details className="card" open={abierta}>
      <summary style={{ cursor: "pointer" }}><b>{titulo}</b></summary>
      <div style={{ marginTop: 8 }}>{children}</div>
    </details>
  );
}

export default async function Configuracion() {
  const u = await usuarioConRol();
  const [{ data: dp }, { data: pref }, { data: bloqueos }] = await Promise.all([
    u.supabase.from("datos_privados").select("*").eq("perfil_id", u.id).single(),
    u.supabase.from("preferencias").select("datos").eq("perfil_id", u.id).single(),
    u.supabase.from("bloqueos").select("bloqueado:perfiles!bloqueado_id(id, nombre)"),
  ]);
  const p = leerPreferencias(pref?.datos);

  return (
    <>
      <h2>Configuración de la cuenta</h2>

      <Seccion titulo="Información personal">
        <p className="mute">Estos datos son privados: no se muestran en tu perfil. Los usamos para pagos, cobros y verificación.</p>
        <Formulario mantener accion={guardarDatosPersonales} boton="Guardar datos">
          <label className="fl">Nombre y apellido (como en el DNI)<input name="nombre_legal" defaultValue={dp?.nombre_legal ?? ""} autoComplete="name" /></label>
          <label className="fl">DNI<input name="documento" defaultValue={dp?.documento ?? ""} inputMode="numeric" /></label>
          <label className="fl">Fecha de nacimiento<input name="fecha_nacimiento" type="date" defaultValue={dp?.fecha_nacimiento ?? ""} autoComplete="bday" /></label>
          <label className="fl">Teléfono<input name="telefono" type="tel" defaultValue={dp?.telefono ?? ""} autoComplete="tel" /></label>
          <label className="fl">Dirección<input name="direccion" defaultValue={dp?.direccion ?? ""} autoComplete="street-address" /></label>
          <label className="fl">CUIT / CUIL (para cobros)<input name="cuit" defaultValue={dp?.cuit ?? ""} inputMode="numeric" /></label>
        </Formulario>
      </Seccion>

      <Seccion titulo="Seguridad">
        <p className="mute">Email actual: <b>{u.email}</b></p>
        <Formulario mantener accion={cambiarEmail} boton="Cambiar email">
          <label className="fl">Email nuevo<input name="email" type="email" autoComplete="email" /></label>
        </Formulario>
        <div className="sec">
          <Formulario mantener accion={cambiarClave} boton="Cambiar contraseña">
            <label className="fl">Contraseña actual<input name="actual" type="password" autoComplete="current-password" /></label>
            <label className="fl">Contraseña nueva<input name="clave" type="password" autoComplete="new-password" minLength={8} /></label>
            <label className="fl">Repetir contraseña nueva<input name="clave2" type="password" autoComplete="new-password" /></label>
          </Formulario>
        </div>
      </Seccion>

      <Seccion titulo="Notificaciones, idioma y accesibilidad">
        <Formulario mantener accion={guardarPreferencias} boton="Guardar preferencias">
          <b className="fl">Avisos por email</b>
          <label className="sw"><span>Mensajes nuevos</span><input type="checkbox" name="notif_mensajes" defaultChecked={p.notif_mensajes} /></label>
          <label className="sw"><span>Novedades de mis postulaciones</span><input type="checkbox" name="notif_postulaciones" defaultChecked={p.notif_postulaciones} /></label>
          <label className="sw"><span>Novedades de Guest</span><input type="checkbox" name="notif_novedades" defaultChecked={p.notif_novedades} /></label>
          <label className="fl">Idioma
            <select name="idioma" defaultValue={p.idioma}>
              <option value="es">Castellano</option>
              <option value="en">English (próximamente)</option>
              <option value="pt">Português (próximamente)</option>
            </select>
          </label>
          <label className="fl">Tema
            <select name="tema" defaultValue={p.tema}>
              <option value="sistema">Igual que mi celular</option>
              <option value="claro">Claro</option>
              <option value="oscuro">Oscuro</option>
            </select>
          </label>
          <label className="sw"><span>Alto contraste</span><input type="checkbox" name="alto_contraste" defaultChecked={p.alto_contraste} /></label>
        </Formulario>
      </Seccion>

      <Seccion titulo={`Perfiles bloqueados (${bloqueos?.length ?? 0})`}>
        {bloqueos?.length ? bloqueos.map((b) => {
          const x = Array.isArray(b.bloqueado) ? b.bloqueado[0] : b.bloqueado;
          return x ? (
            <div key={x.id} className="row" style={{ borderBottom: "1px solid var(--line)" }}>
              <span className="grow">{x.nombre || "Sin nombre"}</span>
              <div style={{ width: 140 }}>
                <Formulario accion={desbloquear} boton="Desbloquear"><input type="hidden" name="perfil_id" value={x.id} /></Formulario>
              </div>
            </div>
          ) : null;
        }) : <p className="mute">No bloqueaste a nadie.</p>}
      </Seccion>

      <Seccion titulo="Membresía y pagos">
        <p className="mute">Estado: {u.esMiembro ? "activa" : "sin activar"}.</p>
        <Link className="btn alt" href="/membresia">Ver membresía</Link>
      </Seccion>

      <p className="mute" style={{ marginTop: 12 }}>
        <Link href="/terminos">Términos</Link> · <Link href="/privacidad">Privacidad</Link>
      </p>
    </>
  );
}
