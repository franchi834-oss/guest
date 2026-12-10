import { z } from "zod";

/** Preferencias guardadas en `preferencias.datos` (jsonb). Siempre leer con este esquema. */
export const esquemaPreferencias = z.object({
  tema: z.enum(["sistema", "claro", "oscuro"]).catch("sistema"),
  alto_contraste: z.boolean().catch(false),
  idioma: z.enum(["es", "en", "pt"]).catch("es"),
  notif_mensajes: z.boolean().catch(true),
  notif_postulaciones: z.boolean().catch(true),
  notif_novedades: z.boolean().catch(false),
});

export type Preferencias = z.infer<typeof esquemaPreferencias>;

export function leerPreferencias(datos: unknown): Preferencias {
  return esquemaPreferencias.parse(datos && typeof datos === "object" ? datos : {});
}
