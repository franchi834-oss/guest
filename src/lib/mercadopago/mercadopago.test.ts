import { describe, expect, it } from "vitest";
import { firmarParaPrueba, verificarFirma } from "./firma";
import { estadoLocal, nuevoPeriodoHasta } from "./estados";

const secreto = "secreto-de-prueba";
const ts = 1_765_000_000;
const ahora = ts * 1000;

describe("verificarFirma", () => {
  const xSignature = firmarParaPrueba(secreto, "abc123", "req-1", ts);

  it("acepta una firma válida", () => {
    expect(verificarFirma({ xSignature, xRequestId: "req-1", dataId: "abc123", secreto, ahora })).toBe(true);
  });
  it("acepta el id en mayúsculas si Mercado Pago firmó en minúsculas", () => {
    expect(verificarFirma({ xSignature, xRequestId: "req-1", dataId: "ABC123", secreto, ahora })).toBe(true);
  });
  it("rechaza otro id, otro request-id u otra clave", () => {
    expect(verificarFirma({ xSignature, xRequestId: "req-1", dataId: "otro", secreto, ahora })).toBe(false);
    expect(verificarFirma({ xSignature, xRequestId: "req-2", dataId: "abc123", secreto, ahora })).toBe(false);
    expect(verificarFirma({ xSignature, xRequestId: "req-1", dataId: "abc123", secreto: "x", ahora })).toBe(false);
  });
  it("rechaza headers faltantes o mal formados", () => {
    expect(verificarFirma({ xSignature: null, xRequestId: "req-1", dataId: "abc123", secreto, ahora })).toBe(false);
    expect(verificarFirma({ xSignature: "v1=abc", xRequestId: "req-1", dataId: "abc123", secreto, ahora })).toBe(false);
    expect(verificarFirma({ xSignature: "basura", xRequestId: "req-1", dataId: "abc123", secreto, ahora })).toBe(false);
  });
  it("rechaza notificaciones muy viejas (repetidas)", () => {
    const dosDias = ahora + 2 * 86_400_000;
    expect(verificarFirma({ xSignature, xRequestId: "req-1", dataId: "abc123", secreto, ahora: dosDias })).toBe(false);
  });
});

describe("estados de suscripción", () => {
  it("traduce los estados de Mercado Pago", () => {
    expect(estadoLocal("authorized")).toBe("activa");
    expect(estadoLocal("paused")).toBe("pausada");
    expect(estadoLocal("cancelled")).toBe("cancelada");
    expect(estadoLocal("pending")).toBe("pendiente");
    expect(estadoLocal(undefined)).toBe("pendiente");
  });
  it("el período dura hasta el próximo cobro más 3 días, y nunca se acorta", () => {
    const hoy = new Date("2026-12-10T12:00:00Z");
    expect(nuevoPeriodoHasta("2027-01-10T12:00:00Z", null, hoy)).toBe("2027-01-13T12:00:00.000Z");
    expect(nuevoPeriodoHasta(null, null, hoy)).toBe("2026-12-13T12:00:00.000Z");
    expect(nuevoPeriodoHasta("2027-01-10T12:00:00Z", "2027-02-01T00:00:00.000Z", hoy)).toBe("2027-02-01T00:00:00.000Z");
  });
});
