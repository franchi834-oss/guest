"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Seccion } from "@/lib/roles";

type Props = {
  nombre: string;
  rolNombre: string;
  esMiembro: boolean;
  menu: Seccion[];
  inferior: Seccion[];
  salir: () => Promise<void>;
  sinLeer: number;
};

function activa(ruta: string, actual: string) {
  return ruta === "/" ? actual === "/" : actual === ruta || actual.startsWith(`${ruta}/`);
}

/** Barra superior, menú lateral y navegación inferior, como en el prototipo. */
export function BarraApp({ nombre, rolNombre, esMiembro, menu, inferior, salir, sinLeer }: Props) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const cerrar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", cerrar);
    return () => window.removeEventListener("keydown", cerrar);
  }, [abierto]);

  return (
    <>
      <header className="flex items-center justify-between" style={{ marginBottom: 14 }}>
        <div className="flex items-center">
          <button
            type="button"
            className="hb"
            aria-label="Abrir menú"
            aria-expanded={abierto}
            onClick={() => setAbierto(true)}
          >
            ☰{sinLeer > 0 && <span className="badge on" style={{ marginLeft: 4 }}>{sinLeer}</span>}
          </button>
          <h1>Guest</h1>
        </div>
        <span className={`badge${esMiembro ? " on" : ""}`}>{esMiembro ? "Miembro" : "Gratis"}</span>
      </header>

      {abierto && (
        <div className="capa" onClick={() => setAbierto(false)}>
          <nav className="cajon" aria-label="Menú" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ marginBottom: 12 }}>
              <b>{nombre || "Mi cuenta"}</b>
              <div className="mute">{rolNombre}</div>
            </div>
            {menu.map((s) => (
              <Link key={s.ruta} href={s.ruta} className="mi" onClick={() => setAbierto(false)} aria-current={activa(s.ruta, ruta) ? "page" : undefined}>
                {s.nombre}
                {s.ruta === "/mensajes" && sinLeer > 0 && <span className="badge on" style={{ marginLeft: 8 }}>{sinLeer}</span>}
              </Link>
            ))}
            <form action={salir}>
              <button className="mi" type="submit">Cerrar sesión</button>
            </form>
          </nav>
        </div>
      )}

      <nav className="nav" aria-label="Principal">
        <div className="nav-in">
          {inferior.map((s) => (
            <Link key={s.ruta} href={s.ruta} aria-current={activa(s.ruta, ruta) ? "page" : undefined}>
              {s.nombre}
              {s.ruta === "/mensajes" && sinLeer > 0 && <span className="badge on" style={{ marginLeft: 6 }}>{sinLeer}</span>}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
