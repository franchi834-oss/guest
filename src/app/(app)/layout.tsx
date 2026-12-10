import { BarraApp } from "@/components/barra-app";
import { navegacionInferior, nombreRol, seccionesDe } from "@/lib/roles";
import { usuarioConRol } from "@/lib/usuario";
import { salir } from "@/app/(auth)/acciones";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const u = await usuarioConRol();
  const { data: bandeja } = await u.supabase.rpc("mi_bandeja");
  const sinLeer = (bandeja ?? []).filter((c) => c.sin_leer).length;
  return (
    <div className="page">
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
