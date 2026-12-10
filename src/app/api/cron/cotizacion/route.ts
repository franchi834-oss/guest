import { actualizarCotizacion } from "@/lib/precios/servidor";

/**
 * Actualiza la cotización del dólar. Lo llama Vercel Cron (ver vercel.json)
 * con el header Authorization: Bearer $CRON_SECRET.
 */
export async function GET(request: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return new Response("No autorizado", { status: 401 });
  }
  try {
    const c = await actualizarCotizacion();
    return Response.json({ ok: true, ...c });
  } catch (e) {
    console.error("Error al actualizar la cotización", e);
    return Response.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}
