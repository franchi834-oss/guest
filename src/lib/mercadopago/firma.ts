import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifica la firma de una notificación de Mercado Pago (header `x-signature`).
 *
 * Mismo algoritmo que el SDK oficial (WebhookSignatureValidator):
 * header `ts=<segundos>,v1=<hex>`; se firma con HMAC-SHA256 y la clave secreta
 * del webhook el texto `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`
 * (las partes que no vienen se omiten).
 */
export function verificarFirma({
  xSignature,
  xRequestId,
  dataId,
  secreto,
  toleranciaSeg = 60 * 60 * 24,
  ahora = Date.now(),
}: {
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
  secreto: string;
  toleranciaSeg?: number;
  ahora?: number;
}): boolean {
  if (!xSignature || !secreto) return false;
  let ts: string | undefined;
  let v1: string | undefined;
  for (const parte of xSignature.split(",")) {
    const i = parte.indexOf("=");
    if (i === -1) continue;
    const clave = parte.slice(0, i).trim().toLowerCase();
    const valor = parte.slice(i + 1).trim();
    if (clave === "ts") ts = valor;
    if (clave === "v1") v1 = valor;
  }
  if (!ts || !v1 || !/^\d+$/.test(ts)) return false;
  if (Math.abs(ahora - Number(ts) * 1000) / 1000 > toleranciaSeg) return false;

  const id = dataId?.trim() || "";
  const pedido = xRequestId?.trim() || "";
  // La documentación pide pasar a minúsculas los ids alfanuméricos; probamos ambas formas.
  const candidatos = new Set([id, id.toLowerCase()]);
  for (const c of candidatos) {
    const partes = [];
    if (c) partes.push(`id:${c}`);
    if (pedido) partes.push(`request-id:${pedido}`);
    partes.push(`ts:${ts}`);
    const esperado = createHmac("sha256", secreto).update(partes.join(";") + ";").digest("hex");
    const a = Buffer.from(esperado);
    const b = Buffer.from(v1.toLowerCase());
    if (a.length === b.length && timingSafeEqual(a, b)) return true;
  }
  return false;
}

/** Arma el header como lo haría Mercado Pago. Solo para pruebas. */
export function firmarParaPrueba(secreto: string, dataId: string, xRequestId: string, ts: number): string {
  const manifiesto = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
  return `ts=${ts},v1=${createHmac("sha256", secreto).update(manifiesto).digest("hex")}`;
}
