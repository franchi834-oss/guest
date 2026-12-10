import type { Metadata } from "next";
import { formatoArs, formatoUsd, usdAArs } from "@/lib/precios/conversion";
import { cotizacionVigente } from "@/lib/precios/servidor";
import { usuarioConRol } from "@/lib/usuario";
import { puedeSumarOtraParte } from "@/lib/roles";
import { mpConfigurado } from "@/lib/mercadopago/api";
import { NOMBRE_ESTADO_SUSCRIPCION } from "@/lib/mercadopago/estados";
import { sincronizarSuscripcion } from "@/lib/membresias";
import { BotonCancelarMembresia, BotonSuscribirme } from "@/components/boton-membresia";

export const metadata: Metadata = { title: "Membresía" };

const fechaLarga = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Argentina/Buenos_Aires",
});

async function miSuscripcion(u: Awaited<ReturnType<typeof usuarioConRol>>) {
  return u.supabase
    .from("suscripciones")
    .select("id, plan_codigo, estado, periodo_hasta, monto_ars_actual, monto_usd, mp_preapproval_id, mp_init_point, planes(nombre)")
    .eq("perfil_id", u.id)
    .order("creado_en", { ascending: false })
    .limit(1)
    .maybeSingle();
}

export default async function Membresia({ searchParams }: PageProps<"/membresia">) {
  const { volviste } = await searchParams;
  const u = await usuarioConRol();
  let { data: sus } = await miSuscripcion(u);

  // Al volver de Mercado Pago (o con un pago pendiente) consultamos el estado real,
  // por si la notificación todavía no llegó.
  if (sus?.estado === "pendiente" && sus.mp_preapproval_id && mpConfigurado()) {
    const nuevo = await sincronizarSuscripcion(sus.mp_preapproval_id).catch((e) => {
      console.error("No se pudo sincronizar", e);
      return null;
    });
    if (nuevo) sus = { ...sus, ...nuevo };
  }

  const [{ data: planes }, cotizacion] = await Promise.all([
    u.supabase
      .from("planes")
      .select("codigo, rol, nombre, precio_usd, permite_vender")
      // Tatuadores y estudios ven también la membresía combinada.
      .in("rol", puedeSumarOtraParte(u.rol) ? [u.rol, "tatuador_estudio"] : [u.rol])
      .eq("activo", true)
      .order("precio_usd"),
    cotizacionVigente().catch(() => null),
  ]);

  if (!planes?.length) {
    return (
      <>
        <h2>Membresía</h2>
        <div className="card">Tu cuenta es gratuita: no necesitás membresía.</div>
      </>
    );
  }

  const hasta = sus?.periodo_hasta ? fechaLarga.format(new Date(sus.periodo_hasta)) : null;
  const vigente = sus && sus.periodo_hasta && new Date(sus.periodo_hasta) > new Date();
  const mostrarSuscripcion = sus && (sus.estado === "activa" || sus.estado === "pausada" || sus.estado === "pendiente" || vigente);
  const puedeSuscribirse = !sus || !["activa", "pausada"].includes(sus.estado);
  const pagosActivos = mpConfigurado();

  return (
    <>
      <h2>Membresía</h2>

      {volviste && sus?.estado === "activa" && (
        <div className="card" role="status"><b>¡Listo! Tu membresía está activa.</b></div>
      )}
      {volviste && sus?.estado === "pendiente" && (
        <div className="card" role="status">
          Todavía no nos llegó la confirmación de Mercado Pago. Si ya pagaste, en unos minutos se activa sola.
        </div>
      )}

      {mostrarSuscripcion && sus && (
        <div className="card">
          <h3>Tu membresía: {sus.planes?.nombre ?? sus.plan_codigo}</h3>
          <p>
            Estado: <b>{NOMBRE_ESTADO_SUSCRIPCION[sus.estado]}</b>
            {sus.monto_ars_actual !== null && ` · ${formatoArs(Number(sus.monto_ars_actual))}/mes`}
          </p>
          {sus.estado === "activa" && hasta && <p className="mute">Vigente hasta el {hasta}. Se renueva sola cada mes.</p>}
          {sus.estado !== "activa" && vigente && hasta && <p className="mute">La seguís teniendo hasta el {hasta}.</p>}
          {sus.estado === "pendiente" && sus.mp_init_point && (
            <a className="btn" href={sus.mp_init_point} style={{ display: "inline-block", marginTop: 8 }}>
              Completar el pago en Mercado Pago
            </a>
          )}
          {(sus.estado === "activa" || sus.estado === "pausada") && <BotonCancelarMembresia hasta={hasta} />}
        </div>
      )}

      {!pagosActivos && (
        <p className="mute" style={{ marginBottom: 12 }}>Los pagos con Mercado Pago se activan muy pronto.</p>
      )}

      {puedeSuscribirse &&
        planes.map((p) => (
          <div key={p.codigo} className="card">
            <h3>{p.nombre}</h3>
            <div className="price" style={{ fontSize: 32 }}>
              {cotizacion ? formatoArs(usdAArs(Number(p.precio_usd), cotizacion.venta)) : formatoUsd(Number(p.precio_usd))}
              <span className="mute" style={{ fontFamily: "var(--font-sans)", fontSize: 16 }}>
                {" "}/mes{cotizacion && ` · ${formatoUsd(Number(p.precio_usd))}`}
              </span>
            </div>
            {p.permite_vender && <p className="mute">Incluye vender seminarios, ebooks, videos y blogs.</p>}
            {p.rol === "tatuador_estudio" && (
              <p className="mute">
                Para tatuadores que también tienen estudio: una sola cuenta y una sola membresía
                {u.rol !== "tatuador_estudio" && " (al activarla, tu cuenta pasa a ser de tatuador con estudio)"}.
              </p>
            )}
            <BotonSuscribirme
              plan={p.codigo}
              texto={sus?.estado === "pendiente" && sus.plan_codigo === p.codigo ? "Reintentar el pago" : "Suscribirme"}
              deshabilitado={!pagosActivos}
            />
          </div>
        ))}

      {cotizacion && (
        <p className="mute">
          Precio en pesos al dólar oficial Banco Nación (venta) ${cotizacion.venta.toLocaleString("es-AR")}, del{" "}
          {fechaLarga.format(cotizacion.obtenidaEn)}. Se cobra por mes con Mercado Pago; el monto se ajusta una vez
          por mes al dólar del día. Podés cancelar cuando quieras.
        </p>
      )}
    </>
  );
}
