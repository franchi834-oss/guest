"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { enviarMensaje, marcarLeido } from "@/app/(app)/mensajes/acciones";
import { momento } from "@/lib/formato";
import { supabaseNavegador } from "@/lib/supabase/navegador";

type Mensaje = { id: string; autor_id: string; texto: string; creado_en: string };

export function Conversacion({ conversacionId, yo, iniciales, bloqueado }: { conversacionId: string; yo: string; iniciales: Mensaje[]; bloqueado: boolean }) {
  const [mensajes, setMensajes] = useState(iniciales);
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const fin = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Al abrir la conversación se marca como leída y se actualiza el contador del menú.
  useEffect(() => {
    void marcarLeido(conversacionId).then(() => router.refresh());
  }, [conversacionId, router]);

  // Mensajes nuevos en tiempo real. Primero se pasa el token de la sesión:
  // si el canal se abre como anónimo, las reglas de acceso no dejan ver nada.
  useEffect(() => {
    const supabase = supabaseNavegador();
    let canal: ReturnType<typeof supabase.channel> | null = null;
    let cancelado = false;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelado) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      canal = supabase
        .channel(`conversacion:${conversacionId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "mensajes", filter: `conversacion_id=eq.${conversacionId}` },
          (cambio) => {
            const m = cambio.new as Mensaje;
            setMensajes((ms) => (ms.some((x) => x.id === m.id) ? ms : [...ms, m]));
            if (m.autor_id !== yo) void marcarLeido(conversacionId);
          },
        )
        .subscribe();
    })();
    return () => {
      cancelado = true;
      if (canal) void supabase.removeChannel(canal);
    };
  }, [conversacionId, yo]);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end" });
  }, [mensajes.length]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true);
    setError("");
    const r = await enviarMensaje(conversacionId, t);
    setEnviando(false);
    if (r.error) return setError(r.error);
    setTexto("");
    // Si Realtime no está disponible, recargamos los últimos mensajes.
    const { data } = await supabaseNavegador()
      .from("mensajes").select("id, autor_id, texto, creado_en").eq("conversacion_id", conversacionId)
      .order("creado_en", { ascending: false }).limit(20);
    if (data) setMensajes((ms) => {
      const ids = new Set(ms.map((m) => m.id));
      return [...ms, ...data.reverse().filter((m) => !ids.has(m.id))];
    });
  }

  return (
    <>
      <div aria-live="polite">
        {mensajes.map((m) => (
          <div key={m.id} className={`bub ${m.autor_id === yo ? "me" : "in"}`}>
            {m.texto}
            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2, textAlign: "right" }}>{momento(m.creado_en)}</div>
          </div>
        ))}
        {!mensajes.length && <p className="mute">Escribí el primer mensaje.</p>}
        <div ref={fin} />
      </div>
      {bloqueado ? (
        <p className="card mute">No podés enviar mensajes en esta conversación.</p>
      ) : (
        <form className="msgbox" onSubmit={enviar}>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder="Escribí un mensaje"
            aria-label="Mensaje"
          />
          <button className="btn" type="submit" disabled={enviando || !texto.trim()}>Enviar</button>
        </form>
      )}
      {error && <p className="err" role="alert">{error}</p>}
    </>
  );
}
