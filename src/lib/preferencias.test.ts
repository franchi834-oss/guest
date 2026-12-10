import { describe, expect, it } from "vitest";
import { leerPreferencias } from "./preferencias";

describe("leerPreferencias", () => {
  it("completa con valores por defecto", () => {
    expect(leerPreferencias({})).toMatchObject({ tema: "sistema", notif_mensajes: true, notif_novedades: false });
    expect(leerPreferencias(null).idioma).toBe("es");
  });
  it("ignora valores inválidos sin romper", () => {
    expect(leerPreferencias({ tema: "violeta", alto_contraste: "si" })).toMatchObject({ tema: "sistema", alto_contraste: false });
  });
});
