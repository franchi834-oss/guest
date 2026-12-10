import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseServidor } from "@/lib/supabase/servidor";

/** Destino de los enlaces de los emails (confirmar cuenta, recuperar contraseña). */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const tokenHash = p.get("token_hash");
  const tipo = p.get("type") as EmailOtpType | null;
  const code = p.get("code");
  const sig = p.get("siguiente") ?? "/";
  const siguiente = sig.startsWith("/") && !sig.startsWith("//") ? sig : "/";

  const supabase = await supabaseServidor();
  const { error } = tokenHash && tipo
    ? await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash })
    : code
      ? await supabase.auth.exchangeCodeForSession(code)
      : { error: new Error("Enlace incompleto") };

  const destino = new URL(error ? "/ingresar?error=enlace" : siguiente, request.url);
  return NextResponse.redirect(destino);
}
