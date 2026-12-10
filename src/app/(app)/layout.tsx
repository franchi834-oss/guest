import { AplicarTema } from "@/components/aplicar-tema";
import { BarraApp } from "@/components/barra-app";
import { leerPreferencias } from "@/lib/preferencias";
import { navegacionInferior, nombreRol, seccionesDe } from "@/lib/roles";
import { usuarioConRol } from "@/lib/usuario";
import { salir } from "@/app/(auth)/acciones";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const u = await usuarioConRol();
  const [{ data: bandeja }, { data: pref }] = await Promise.all([
    u.supabase.rpc("mi_bandeja"),
    u.supabase.from("preferencias").select("datos").eq("perfil_id", u.id).maybeSingle(),
  ]);
  const prefs = leerPreferencias(pref?.datos);
  const sinLeer = (bandeja ?? []).filter((c) => c.sin_leer).length;
  return (
    <div className="page">
      <AplicarTema tema={prefs.tema} altoContraste={prefs.alto_contraste} />
      <BarraApp
        nombre={u.perfil.nombre}
        rolNombre={nombreRol(u.rol)}
        esMiembro={u.esMiembro}
        menu={seccionesDe(u.rol)}
        inferior={navegacionInferior(u.rol)}
        salir={salir}
        sinLeer={sinLeer}
      />
      <main>{children}</main>
    </div>
  );
}
