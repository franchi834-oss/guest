import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./tipos";
import { supabasePublico } from "./entorno";

/**
 * Cliente de Supabase para Server Components, Server Actions y Route Handlers.
 * Actúa con la sesión del usuario: las reglas de acceso (RLS) se aplican.
 * Crear uno nuevo por request.
 */
export async function supabaseServidor() {
  const { url, clave } = supabasePublico();
  const almacen = await cookies();
  return createServerClient<Database>(url, clave, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(aGuardar) {
        try {
          aGuardar.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // Llamado desde un Server Component: no puede escribir cookies.
          // El proxy (src/proxy.ts) ya renueva la sesión en cada navegación.
        }
      },
    },
  });
}
