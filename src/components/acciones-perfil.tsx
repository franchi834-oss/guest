"use client";

import { useState } from "react";
import { Formulario } from "@/components/formulario";
import { abrirChat, bloquear, reportar } from "@/app/(app)/mensajes/acciones";

const MOTIVOS = [
  ["perfil_falso", "Perfil falso o suplantación"],
  ["acoso", "Acoso o mensajes ofensivos"],
  ["pago_fuera", "Me pidió pagar fuera de la app"],
  ["contenido_inapropiado", "Contenido inapropiado"],
  ["otro", "Otro motivo"],
] as const;

/** Botones de contacto, reporte y bloqueo para un perfil o estudio ajeno. */
export function AccionesPerfil({ perfilId, estudioId, textoChat = "Enviar mensaje" }: { perfilId: string; estudioId?: string; textoChat?: string }) {
  const [panel, setPanel] = useState<"" | "reportar" | "bloquear">("");
  return (
    <div className="sec">
      <Formulario accion={abrirChat} boton={textoChat}>
        <input type="hidden" name="perfil_id" value={perfilId} />
      </Formulario>
      <div className="row" style={{ gap: 8, marginTop: 4 }}>
        <button type="button" className="btn alt" onClick={() => setPanel(panel === "reportar" ? "" : "reportar")}>Reportar</button>
        <button type="button" className="btn alt" onClick={() => setPanel(panel === "bloquear" ? "" : "bloquear")}>Bloquear</button>
      </div>
      {panel === "reportar" && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3>Reportar</h3>
          <p className="mute">Tu reporte es anónimo para la otra persona.</p>
          <Formulario accion={reportar} boton="Enviar reporte">
            {estudioId ? <input type="hidden" name="estudio_id" value={estudioId} /> : <input type="hidden" name="perfil_id" value={perfilId} />}
            {MOTIVOS.map(([v, t]) => (
              <label key={v} className="sw"><span>{t}</span><input type="radio" name="motivo" value={v} required /></label>
            ))}
            <label className="fl">Contanos qué pasó (opcional)<textarea name="detalle" rows={3} maxLength={2000} /></label>
          </Formulario>
        </div>
      )}
      {panel === "bloquear" && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3>¿Bloquear?</h3>
          <p className="mute">No vas a ver más este perfil y no va a poder escribirte. No le avisamos.</p>
          <Formulario accion={bloquear} boton="Sí, bloquear">
            <input type="hidden" name="perfil_id" value={perfilId} />
          </Formulario>
        </div>
      )}
    </div>
  );
}
