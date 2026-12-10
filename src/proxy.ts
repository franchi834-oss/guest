import type { NextRequest } from "next/server";
import { actualizarSesion } from "@/lib/supabase/sesion-proxy";

export async function proxy(request: NextRequest) {
  return actualizarSesion(request);
}

export const config = {
  // Todo menos archivos estáticos, imágenes, el manifest y los endpoints del sistema.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icono|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
