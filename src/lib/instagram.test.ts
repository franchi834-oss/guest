import { describe, expect, it } from "vitest";
import { limpiarInstagram } from "./instagram";

describe("limpiarInstagram", () => {
  it("acepta usuario, @usuario y enlaces", () => {
    expect(limpiarInstagram("tinta.norte")).toBe("tinta.norte");
    expect(limpiarInstagram("@tinta_norte")).toBe("tinta_norte");
    expect(limpiarInstagram("https://www.instagram.com/tintanorte/?hl=es")).toBe("tintanorte");
  });
  it("rechaza valores inválidos", () => {
    expect(limpiarInstagram("")).toBeNull();
    expect(limpiarInstagram("con espacio")).toBeNull();
    expect(limpiarInstagram("javascript:alert(1)")).toBeNull();
  });
});
