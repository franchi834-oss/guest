import { BarraApp } from "@/components/barra-app";
import { navegacionInferior, nombreRol, seccionesDe } from "@/lib/roles";
import { usuarioConRol } from "@/lib/usuario";
import { salir } from "@/app/(auth)/acciones";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const u = await usuarioConRol();
  return (
    <div className="page">
      <BarraApp
        nombre={u.perfil.nombre}
        rolNombre={nombreRol(u.rol)}
        esMiembro={u.esMiembro}
        menu={seccionesDe(u.rol)}
        inferior={navegacionInferior(u.rol)}
        salir={salir}
      />
      <main>{children}</main>
    </div>
  );
}
