import { describe, expect, it, vi } from "vitest";
import { comisionArs, formatoArs, formatoUsd, montoArs, precioVisible, usdAArs } from "./conversion";
import { estaVencida, obtenerCotizacion, parsearBna, parsearDolarApi, parsearNumero } from "./cotizacion";

describe("usdAArs", () => {
  it("convierte y redondea hacia arriba a la centena", () => {
    expect(usdAArs(5, 1650)).toBe(8300); // 8.250 → 8.300
    expect(usdAArs(9, 1650)).toBe(14900); // 14.850 → 14.900
    expect(usdAArs(13, 1650)).toBe(21500); // 21.450 → 21.500
  });
  it("no redondea si ya es centena exacta", () => {
    expect(usdAArs(2, 1650)).toBe(3300);
  });
  it("maneja centavos sin errores de coma flotante", () => {
    expect(usdAArs(0.1, 1000.1)).toBe(200); // 100,01 → sube a 200
    expect(usdAArs(1.1, 1000)).toBe(1100); // 1100 exacto, sin error de coma flotante
  });
  it("cero es cero", () => {
    expect(usdAArs(0, 1650)).toBe(0);
  });
  it("rechaza valores inválidos", () => {
    expect(() => usdAArs(-1, 1650)).toThrow();
    expect(() => usdAArs(5, 0)).toThrow();
    expect(() => usdAArs(Number.NaN, 1650)).toThrow();
  });
});

describe("montoArs", () => {
  it("los precios en ARS se cobran tal cual", () => {
    expect(montoArs(12345.67, "ARS", 1650)).toBe(12345.67);
  });
  it("los precios en USD se convierten", () => {
    expect(montoArs(5, "USD", 1650)).toBe(8300);
  });
});

describe("comisionArs", () => {
  it("calcula el porcentaje redondeado al centavo", () => {
    expect(comisionArs(8300, 2)).toBe(166);
    expect(comisionArs(14900, 5)).toBe(745);
    expect(comisionArs(1234.56, 2)).toBe(24.69);
  });
});

describe("formatos", () => {
  it("formatea pesos y dólares en castellano argentino", () => {
    expect(formatoArs(8300)).toBe("$ 8.300");
    expect(formatoArs(1234.5)).toBe("$ 1.234,5");
    expect(formatoUsd(5)).toBe("USD 5");
    expect(formatoUsd(5.5)).toBe("USD 5,50");
  });
  it("muestra el precio en pesos con su referencia en dólares", () => {
    expect(precioVisible(5, "USD", 1650)).toBe("$ 8.300 (USD 5)");
    expect(precioVisible(12000, "ARS", 1650)).toBe("$ 12.000");
  });
});

const HTML_BNA = `
<table class="table cotizacion"><tbody>
  <tr><td class="tit">Dolar U.S.A</td><td>1600,00</td><td>1650,00</td></tr>
  <tr><td class="tit">Euro</td><td>1850,00</td><td>1950,00</td></tr>
</tbody></table>
<table class="table cotizacion"><tbody>
  <tr><td class="tit">Dolar U.S.A</td><td>1616.0000</td><td>1625.0000</td></tr>
</tbody></table>`;

describe("parsers de cotización", () => {
  it("parsea números con formato argentino o con punto decimal", () => {
    expect(parsearNumero("1.650,00")).toBe(1650);
    expect(parsearNumero("1650,50")).toBe(1650.5);
    expect(parsearNumero("1625.0000")).toBe(1625);
  });
  it("toma la tabla de billetes del BNA (la primera)", () => {
    const c = parsearBna(HTML_BNA);
    expect(c).toMatchObject({ origen: "bna", compra: 1600, venta: 1650 });
  });
  it("falla si la página cambió", () => {
    expect(() => parsearBna("<html>mantenimiento</html>")).toThrow();
  });
  it("rechaza valores absurdos", () => {
    expect(() => parsearBna(HTML_BNA.replace("1650,00", "165000,00"))).toThrow(/fuera de rango/);
  });
  it("parsea DolarApi", () => {
    const c = parsearDolarApi({ casa: "oficial", compra: 1600, venta: 1650, fechaActualizacion: "2026-12-09T18:05:00.000Z" });
    expect(c).toMatchObject({ origen: "dolarapi", venta: 1650 });
    expect(c.fechaFuente?.toISOString()).toBe("2026-12-09T18:05:00.000Z");
  });
});

describe("obtenerCotizacion", () => {
  it("usa el BNA si responde", async () => {
    const f = vi.fn().mockResolvedValueOnce(new Response(HTML_BNA));
    await expect(obtenerCotizacion(f)).resolves.toMatchObject({ origen: "bna", venta: 1650 });
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("si el BNA falla, usa DolarApi", async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(new Response("error", { status: 503 }))
      .mockResolvedValueOnce(Response.json({ casa: "oficial", compra: 1600, venta: 1651 }));
    await expect(obtenerCotizacion(f)).resolves.toMatchObject({ origen: "dolarapi", venta: 1651 });
  });
  it("si fallan las dos, avisa con el detalle", async () => {
    const f = vi.fn().mockRejectedValue(new Error("sin red"));
    await expect(obtenerCotizacion(f)).rejects.toThrow(/BNA: sin red.*DolarApi: sin red/);
  });
});

describe("estaVencida", () => {
  const ahora = new Date("2026-12-10T12:00:00Z");
  it("vigente hasta 36 h", () => {
    expect(estaVencida(new Date("2026-12-09T01:00:00Z"), ahora)).toBe(false);
    expect(estaVencida(new Date("2026-12-08T23:00:00Z"), ahora)).toBe(true);
  });
});
