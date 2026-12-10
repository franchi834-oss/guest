"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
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

/** Íconos de la navegación inferior (trazo, heredan el color del texto). */
const ICONOS: Record<string, ReactNode> = {
  "/": <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  "/tatuadores": <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><circle cx="17" cy="9" r="2.5" /><path d="M16.5 14.6c2.6.2 4.4 1.9 5 4.9" /></>,
  "/mensajes": <path d="M4 5.5h16v10.5H9.5L5 20v-4H4z" />,
  "/descubrir": <path d="M12 3c1 3.5 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.4 1.2-3.9 2.3-5 .3 1.7 1.2 2.6 2.2 2.9C10.5 8.7 11 5.8 12 3z" />,
  "/perfil": <><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" /></>,
};

function Icono({ ruta }: { ruta: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONOS[ruta]}
    </svg>
  );
}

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
          <Link href="/" className="logo" aria-label="Guest, ir al inicio">Guest</Link>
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
              <Icono ruta={s.ruta} />
              {s.ruta === "/perfil" ? "Perfil" : s.nombre}
              {s.ruta === "/mensajes" && sinLeer > 0 && <span className="badge on">{sinLeer}</span>}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
