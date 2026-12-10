import "server-only";
import { randomUUID } from "node:crypto";

/**
 * Cliente mínimo de la API de Mercado Pago (suscripciones sin plan).
 * El token es del vendedor (la cuenta de Guest) y solo vive en el servidor.
 * MP_API_URL permite apuntar a un simulador en las pruebas.
 */

export type Preapproval = {
  id: string;
  status: "pending" | "authorized" | "paused" | "cancelled" | string;
  init_point?: string;
  external_reference?: string;
  payer_email?: string;
  next_payment_date?: string | null;
  auto_recurring?: { transaction_amount?: number | string; currency_id?: string };
};

export type PagoAutorizado = {
  id: number | string;
  preapproval_id?: string;
  status?: string;
  transaction_amount?: number;
  currency_id?: string;
  payment?: { id?: number | string; status?: string; status_detail?: string };
};

export function mpConfigurado(): boolean {
  return Boolean(process.env.MP_ACCESS_TOKEN);
}

async function mp<T>(ruta: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) throw new Error("Falta MP_ACCESS_TOKEN");
  const base = process.env.MP_API_URL || "https://api.mercadopago.com";
  const res = await fetch(base + ruta, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.method === "POST" ? { "X-Idempotency-Key": randomUUID() } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    // Sin datos personales en el log: solo ruta y código.
    const detalle = await res.text().catch(() => "");
    throw new Error(`Mercado Pago ${init.method ?? "GET"} ${ruta.split("?")[0]} → ${res.status} ${detalle.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

export function crearPreapproval(datos: {
  motivo: string;
  referencia: string;
  email: string;
  montoArs: number;
  volverA: string;
}) {
  return mp<Preapproval>("/preapproval", {
    method: "POST",
    body: {
      reason: datos.motivo,
      external_reference: datos.referencia,
      payer_email: datos.email,
      back_url: datos.volverA,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: datos.montoArs,
        currency_id: "ARS",
      },
      status: "pending",
    },
  });
}

export function obtenerPreapproval(id: string) {
  return mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`);
}

export function actualizarPreapproval(id: string, cambios: { status?: "cancelled" | "paused" | "authorized"; montoArs?: number }) {
  return mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: {
      ...(cambios.status ? { status: cambios.status } : {}),
      ...(cambios.montoArs !== undefined
        ? { auto_recurring: { transaction_amount: cambios.montoArs, currency_id: "ARS" } }
        : {}),
    },
  });
}

export function obtenerPagoAutorizado(id: string) {
  return mp<PagoAutorizado>(`/authorized_payments/${encodeURIComponent(id)}`);
}

/** Cobros (authorized_payments) de una suscripción, los más recientes. */
export async function buscarPagosAutorizados(preapprovalId: string) {
  const r = await mp<{ results?: PagoAutorizado[] }>(
    `/authorized_payments/search?preapproval_id=${encodeURIComponent(preapprovalId)}&limit=50`,
  );
  return r.results ?? [];
}
