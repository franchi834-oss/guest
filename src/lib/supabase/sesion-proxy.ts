import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./tipos";
import { supabasePublico } from "./entorno";

/** Rutas que se pueden ver sin iniciar sesión. */
const PUBLICAS = ["/ingresar", "/registro", "/auth", "/recuperar", "/terminos", "/privacidad"];

/**
 * Renueva la sesión en cada navegación y redirige a /ingresar si no hay sesión.
 * Es solo un control optimista: cada página y acción vuelve a verificar al usuario.
 */
export async function actualizarSesion(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  const { url, clave } = supabasePublico();

  const supabase = createServerClient<Database>(url, clave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(aGuardar, headers) {
        aGuardar.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        aGuardar.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => respuesta.headers.set(k, v));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const ruta = request.nextUrl.pathname;
  const esPublica = PUBLICAS.some((p) => ruta === p || ruta.startsWith(`${p}/`));

  if (!data?.claims && !esPublica) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/ingresar";
    destino.search = ruta === "/" ? "" : `?volver=${encodeURIComponent(ruta)}`;
    return NextResponse.redirect(destino);
  }
  return respuesta;
}
