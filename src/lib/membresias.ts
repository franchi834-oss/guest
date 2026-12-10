import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { usdAArs } from "@/lib/precios/conversion";
import { actualizarCotizacion, cotizacionVigente } from "@/lib/precios/servidor";
import { puedeSumarOtraParte, type Rol } from "@/lib/roles";
import {
  actualizarPreapproval,
  buscarPagosAutorizados,
  crearPreapproval,
  obtenerPagoAutorizado,
  obtenerPreapproval,
  type PagoAutorizado,
  type Preapproval,
} from "@/lib/mercadopago/api";
import { estadoLocal, nuevoPeriodoHasta } from "@/lib/mercadopago/estados";

/**
 * Membresías cobradas con suscripciones de Mercado Pago.
 * Todo se escribe con el cliente admin: la app no puede tocar suscripciones ni pagos.
 */

/** Error con un mensaje que se puede mostrar tal cual. */
export class ErrorUsuario extends Error {}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VIVAS = ["pendiente", "activa", "pausada"] as const;

/** Cotización del día; si la guardada está vieja, intenta traer una nueva. */
async function cotizacionParaCobrar() {
  const c = await cotizacionVigente().catch(() => null);
  if (c && !c.vencida) return c;
  try {
    await actualizarCotizacion();
    const nueva = await cotizacionVigente();
    if (!nueva.vencida) return nueva;
  } catch (e) {
    console.error("No se pudo actualizar la cotización para cobrar", e);
  }
  throw new ErrorUsuario("No pudimos consultar el dólar del Banco Nación. Probá de nuevo en un rato.");
}

/** Crea (o reutiliza) la suscripción pendiente y devuelve el link de pago de Mercado Pago. */
export async function iniciarSuscripcion(d: { perfilId: string; email: string; rol: Rol; planCodigo: string; volverA: string }) {
  const db = supabaseAdmin();
  const { data: plan } = await db
    .from("planes")
    .select("codigo, rol, nombre, precio_usd")
    .eq("codigo", d.planCodigo)
    .eq("activo", true)
    .maybeSingle();
  const planValido = plan && (plan.rol === d.rol || (plan.rol === "tatuador_estudio" && puedeSumarOtraParte(d.rol)));
  if (!plan || !planValido) throw new ErrorUsuario("Ese plan no está disponible para tu cuenta.");
  if (!d.email) throw new ErrorUsuario("Tu cuenta no tiene email.");

  const { data: vivas } = await db
    .from("suscripciones")
    .select("id, plan_codigo, estado, mp_preapproval_id, mp_init_point, monto_ars_actual")
    .eq("perfil_id", d.perfilId)
    .in("estado", VIVAS);
  const viva = vivas?.[0];
  if (viva && viva.estado !== "pendiente") {
    throw new ErrorUsuario("Ya tenés una membresía. Para cambiar de plan, primero cancelá la actual.");
  }

  const cotizacion = await cotizacionParaCobrar();
  const montoArs = usdAArs(Number(plan.precio_usd), cotizacion.venta);

  if (viva) {
    // Mismo plan y mismo precio: reutilizamos el link que ya tenía.
    if (viva.plan_codigo === plan.codigo && Number(viva.monto_ars_actual) === montoArs && viva.mp_init_point) {
      return viva.mp_init_point;
    }
    if (viva.mp_preapproval_id) {
      await actualizarPreapproval(viva.mp_preapproval_id, { status: "cancelled" }).catch((e) =>
        console.error("No se pudo cancelar la suscripción pendiente anterior", e),
      );
    }
    await db.from("suscripciones").update({ estado: "cancelada", cancelada_en: new Date().toISOString() }).eq("id", viva.id);
  }

  const { data: nueva, error } = await db
    .from("suscripciones")
    .insert({
      perfil_id: d.perfilId,
      plan_codigo: plan.codigo,
      estado: "pendiente",
      monto_usd: plan.precio_usd,
      cotizacion_id: cotizacion.id,
      cotizacion_venta: cotizacion.venta,
      monto_ars_actual: montoArs,
      monto_actualizado_en: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error) throw error;

  try {
    const pre = await crearPreapproval({
      motivo: `Guest · ${plan.nombre}`,
      referencia: nueva.id,
      email: d.email,
      montoArs,
      volverA: d.volverA,
    });
    if (!pre.init_point) throw new Error("Mercado Pago no devolvió el link de pago");
    await db.from("suscripciones").update({ mp_preapproval_id: pre.id, mp_init_point: pre.init_point }).eq("id", nueva.id);
    return pre.init_point;
  } catch (e) {
    await db.from("suscripciones").delete().eq("id", nueva.id);
    console.error("Error al crear la suscripción en Mercado Pago", e);
    throw new ErrorUsuario("Mercado Pago no respondió. Probá de nuevo en un rato.");
  }
}

/** Trae el estado de una suscripción desde Mercado Pago y lo guarda. Es idempotente. Devuelve lo guardado. */
export async function sincronizarSuscripcion(preapprovalId: string, pre?: Preapproval) {
  const db = supabaseAdmin();
  pre ??= await obtenerPreapproval(preapprovalId);

  let { data: sus } = await db
    .from("suscripciones")
    .select("id, perfil_id, plan_codigo, estado, periodo_hasta, cancelada_en, mp_preapproval_id")
    .eq("mp_preapproval_id", pre.id)
    .maybeSingle();
  if (!sus && pre.external_reference && UUID.test(pre.external_reference)) {
    // Puede llegar la notificación antes de que guardemos el id de Mercado Pago.
    ({ data: sus } = await db
      .from("suscripciones")
      .select("id, perfil_id, plan_codigo, estado, periodo_hasta, cancelada_en, mp_preapproval_id")
      .eq("id", pre.external_reference)
      .is("mp_preapproval_id", null)
      .maybeSingle());
  }
  if (!sus) return null; // No es nuestra (o ya se reemplazó).

  const estado = estadoLocal(pre.status);
  // Una suscripción cancelada en Guest queda cancelada: no la revive una notificación atrasada.
  if (sus.estado === "cancelada") {
    if (estado === "activa") console.error(`La suscripción ${sus.id} está cancelada en Guest pero activa en Mercado Pago`);
    return { id: sus.id, estado: sus.estado, periodo_hasta: sus.periodo_hasta };
  }
  const monto = Number(pre.auto_recurring?.transaction_amount);
  const cambios = {
    estado,
    mp_preapproval_id: pre.id,
    periodo_hasta: estado === "activa" ? nuevoPeriodoHasta(pre.next_payment_date, sus.periodo_hasta) : sus.periodo_hasta,
    cancelada_en: estado === "cancelada" ? (sus.cancelada_en ?? new Date().toISOString()) : null,
    ...(Number.isFinite(monto) && monto > 0 ? { monto_ars_actual: monto } : {}),
  };
  const { error } = await db.from("suscripciones").update(cambios).eq("id", sus.id);
  if (error) throw error;

  // La membresía combinada convierte la cuenta en "tatuador con estudio" al activarse.
  if (estado === "activa") {
    const { data: plan } = await db.from("planes").select("rol").eq("codigo", sus.plan_codigo).single();
    if (plan?.rol === "tatuador_estudio") {
      await db.from("perfiles").update({ rol: "tatuador_estudio" }).eq("id", sus.perfil_id).in("rol", ["tatuador", "estudio"]);
    }
  }
  return { id: sus.id, ...cambios };
}

/** Registra un cobro mensual (authorized_payment) como pago y actualiza la suscripción. Lo llama el webhook. */
export async function registrarCobro(pagoAutorizadoId: string) {
  const cobro = await obtenerPagoAutorizado(pagoAutorizadoId);
  if (!cobro.preapproval_id) return null;
  const sincronizada = await sincronizarSuscripcion(cobro.preapproval_id);
  if (!sincronizada) return null;
  await guardarCobro(sincronizada.id, cobro);
  return sincronizada.id;
}

/**
 * Anota un cobro aprobado en `pagos`. Es idempotente: si ya estaba anotado no lo toca,
 * así no cambia la cotización congelada de cobros viejos. Devuelve true si lo anotó ahora.
 */
async function guardarCobro(suscripcionId: string, cobro: PagoAutorizado): Promise<boolean> {
  const pagoId = cobro.payment?.id ? String(cobro.payment.id) : null;
  if (!pagoId || cobro.payment?.status !== "approved") return false;
  const db = supabaseAdmin();
  const { data: sus } = await db
    .from("suscripciones")
    .select("perfil_id, monto_usd, cotizacion_id, cotizacion_venta")
    .eq("id", suscripcionId)
    .single();
  if (!sus) return false;
  const { data, error } = await db
    .from("pagos")
    .upsert(
      {
        tipo: "membresia",
        pagador_id: sus.perfil_id,
        cobrador_id: null,
        referencia_id: suscripcionId,
        monto_usd: sus.monto_usd ?? 0,
        cotizacion_id: sus.cotizacion_id,
        cotizacion_venta: sus.cotizacion_venta,
        monto_ars: Number(cobro.transaction_amount ?? 0),
        estado: "aprobado",
        mp_payment_id: pagoId,
        detalle: { preapproval_id: cobro.preapproval_id, pago_autorizado_id: String(cobro.id) },
      },
      { onConflict: "mp_payment_id", ignoreDuplicates: true },
    )
    .select("id");
  if (error) throw error;
  return (data?.length ?? 0) > 0;
}

/** Cancela la membresía. Sigue valiendo hasta el final del período ya pagado. */
export async function cancelarSuscripcion(perfilId: string) {
  const db = supabaseAdmin();
  const { data: sus } = await db
    .from("suscripciones")
    .select("id, mp_preapproval_id")
    .eq("perfil_id", perfilId)
    .in("estado", VIVAS)
    .maybeSingle();
  if (!sus) throw new ErrorUsuario("No tenés una membresía para cancelar.");
  if (sus.mp_preapproval_id) {
    try {
      await actualizarPreapproval(sus.mp_preapproval_id, { status: "cancelled" });
    } catch (e) {
      console.error("Error al cancelar en Mercado Pago", e);
      throw new ErrorUsuario("Mercado Pago no respondió. Probá de nuevo en un rato.");
    }
  }
  const { error } = await db
    .from("suscripciones")
    .update({ estado: "cancelada", cancelada_en: new Date().toISOString() })
    .eq("id", sus.id);
  if (error) throw error;
}

/**
 * Tarea diaria:
 * - sincroniza con Mercado Pago las suscripciones vivas (por si se perdió una notificación);
 * - anota en `pagos` los cobros mensuales aprobados que todavía no estén anotados;
 * - una vez por mes, actualiza el monto en pesos de cada membresía al dólar del día.
 */
export async function mantenerMembresias() {
  const db = supabaseAdmin();
  const { data: vivas, error } = await db
    .from("suscripciones")
    .select("id, estado, mp_preapproval_id, monto_usd, monto_ars_actual, monto_actualizado_en, creado_en")
    .in("estado", VIVAS)
    .not("mp_preapproval_id", "is", null);
  if (error) throw error;

  const resultado = { sincronizadas: 0, cobrosAnotados: 0, montosActualizados: 0, errores: 0 };
  const cotizacion = await cotizacionParaCobrar().catch(() => null);
  const haceUnMes = Date.now() - 28 * 86_400_000;

  for (const s of vivas ?? []) {
    try {
      const pre = await obtenerPreapproval(s.mp_preapproval_id!);
      await sincronizarSuscripcion(s.mp_preapproval_id!, pre);
      resultado.sincronizadas++;

      // Cobros del mes: los busca aunque no haya llegado (o no esté configurado) el webhook.
      for (const cobro of await buscarPagosAutorizados(s.mp_preapproval_id!)) {
        if (await guardarCobro(s.id, cobro)) resultado.cobrosAnotados++;
      }

      const ultimo = new Date(s.monto_actualizado_en ?? s.creado_en).getTime();
      if (cotizacion && pre.status === "authorized" && s.monto_usd !== null && ultimo < haceUnMes) {
        const nuevo = usdAArs(Number(s.monto_usd), cotizacion.venta);
        const cambios = { monto_actualizado_en: new Date().toISOString(), cotizacion_id: cotizacion.id, cotizacion_venta: cotizacion.venta };
        if (nuevo !== Number(s.monto_ars_actual)) {
          await actualizarPreapproval(s.mp_preapproval_id!, { montoArs: nuevo });
          resultado.montosActualizados++;
        }
        await db.from("suscripciones").update({ ...cambios, monto_ars_actual: nuevo }).eq("id", s.id);
      }
    } catch (e) {
      resultado.errores++;
      console.error(`Error al mantener la suscripción ${s.id}`, e);
    }
  }
  return resultado;
}
