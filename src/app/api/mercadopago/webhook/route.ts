import { verificarFirma } from "@/lib/mercadopago/firma";
import { registrarCobro, sincronizarSuscripcion } from "@/lib/membresias";

/**
 * Notificaciones de Mercado Pago (webhooks). Se configuran en el panel de
 * Mercado Pago Developers → Tus integraciones → Webhooks, con los eventos
 * "Planes y suscripciones", apuntando a /api/mercadopago/webhook.
 *
 * Nunca confiamos en el contenido de la notificación: verificamos la firma y
 * después consultamos el estado real a la API de Mercado Pago.
 */
export async function POST(request: Request) {
  const secreto = process.env.MP_WEBHOOK_SECRET;
  // Sin clave no podemos verificar nada: respondemos OK para que Mercado Pago no reintente.
  // La tarea diaria y el regreso del checkout igual mantienen todo al día.
  if (!secreto) return new Response("Webhook sin configurar: ignorado");

  const url = new URL(request.url);
  const cuerpo = (await request.json().catch(() => ({}))) as { type?: string; data?: { id?: string | number } };
  const tipo = cuerpo.type ?? url.searchParams.get("type") ?? "";
  const dataId = url.searchParams.get("data.id") ?? (cuerpo.data?.id !== undefined ? String(cuerpo.data.id) : null);

  const valida = verificarFirma({
    xSignature: request.headers.get("x-signature"),
    xRequestId: request.headers.get("x-request-id"),
    dataId,
    secreto,
  });
  if (!valida) return new Response("Firma inválida", { status: 401 });
  if (!dataId || !/^[\w-]{1,64}$/.test(dataId)) return new Response("ok");

  try {
    if (tipo === "subscription_preapproval") await sincronizarSuscripcion(dataId);
    else if (tipo === "subscription_authorized_payment") await registrarCobro(dataId);
    // Otros tipos (pagos sueltos) llegan en etapas siguientes.
    return new Response("ok");
  } catch (e) {
    // 500 → Mercado Pago reintenta más tarde.
    console.error(`Error al procesar la notificación ${tipo}`, e);
    return new Response("Error", { status: 500 });
  }
}
