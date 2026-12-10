import { mpConfigurado } from "@/lib/mercadopago/api";
import { mantenerMembresias } from "@/lib/membresias";

/**
 * Tarea diaria de membresías (ver vercel.json): sincroniza con Mercado Pago y,
 * una vez por mes, actualiza el monto en pesos al dólar del día.
 */
export async function GET(request: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return new Response("No autorizado", { status: 401 });
  }
  if (!mpConfigurado()) return Response.json({ ok: true, omitido: "Mercado Pago sin configurar" });
  try {
    return Response.json({ ok: true, ...(await mantenerMembresias()) });
  } catch (e) {
    console.error("Error al mantener las membresías", e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
