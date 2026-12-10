import type { Metadata } from "next";
import { formatoArs, formatoUsd, usdAArs } from "@/lib/precios/conversion";
import { cotizacionVigente } from "@/lib/precios/servidor";
import { usuarioConRol } from "@/lib/usuario";
import { puedeSumarOtraParte } from "@/lib/roles";

export const metadata: Metadata = { title: "Membresía" };

const fechaCorta = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", timeZone: "America/Argentina/Buenos_Aires" });

export default async function Membresia() {
  const u = await usuarioConRol();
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

  return (
    <>
      <h2>Membresía</h2>
      <p className="mute" style={{ marginBottom: 12 }}>
        Estado: {u.esMiembro ? "activa" : "sin activar"}. El cobro con Mercado Pago llega en la etapa 1.
      </p>
      {planes.map((p) => (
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
              {u.rol !== "tatuador_estudio" && " (tu cuenta pasa a ser de tatuador con estudio)"}.
            </p>
          )}
        </div>
      ))}
      {cotizacion && (
        <p className="mute">
          Precio en pesos al dólar oficial Banco Nación (venta) ${cotizacion.venta.toLocaleString("es-AR")}, del{" "}
          {fechaCorta.format(cotizacion.obtenidaEn)}.
        </p>
      )}
    </>
  );
}
