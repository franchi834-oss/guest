import type { Database } from "@/lib/supabase/tipos";

export type Rol = Database["public"]["Enums"]["rol"];

export const ROLES: { rol: Rol; nombre: string; descripcion: string }[] = [
  { rol: "tatuador", nombre: "Tatuador", descripcion: "Buscá guest spots y residencias, mostrá tu trabajo y recibí clientes." },
  { rol: "estudio", nombre: "Estudio", descripcion: "Publicá lugares para guests y residentes, armá tu equipo y recibí reservas." },
  { rol: "cliente", nombre: "Cliente", descripcion: "Encontrá tatuadores y estudios, pedí cotizaciones y reservá tu turno." },
  { rol: "aprendiz", nombre: "Aprendiz", descripcion: "Postulate a estudios de tu ciudad y aprendé con seminarios." },
  { rol: "tienda", nombre: "Tienda", descripcion: "Vendé máquinas, tintas, agujas y descartables." },
  { rol: "organizador", nombre: "Organizador de exposiciones", descripcion: "Publicá convenciones y vendé puestos a tatuadores." },
];

export function nombreRol(rol: Rol | null | undefined): string {
  return ROLES.find((r) => r.rol === rol)?.nombre ?? "Sin rol";
}

/** Secciones de la app. La etapa indica cuándo se construye cada una. */
export type Seccion = { ruta: string; nombre: string; etapa: number; roles: Rol[] | "todos" };

export const SECCIONES: Seccion[] = [
  { ruta: "/", nombre: "Explorar", etapa: 1, roles: "todos" },
  { ruta: "/tatuadores", nombre: "Tatuadores", etapa: 1, roles: "todos" },
  { ruta: "/descubrir", nombre: "Descubrir", etapa: 3, roles: ["cliente"] },
  { ruta: "/mensajes", nombre: "Mensajes", etapa: 1, roles: "todos" },
  { ruta: "/postulaciones", nombre: "Mis postulaciones", etapa: 1, roles: ["tatuador", "aprendiz"] },
  { ruta: "/mi-estudio", nombre: "Mi estudio", etapa: 1, roles: ["estudio"] },
  { ruta: "/puestos", nombre: "Puestos de trabajo", etapa: 2, roles: ["tatuador", "estudio", "aprendiz"] },
  { ruta: "/agenda", nombre: "Agenda", etapa: 3, roles: ["tatuador", "estudio", "cliente"] },
  { ruta: "/favoritos", nombre: "Favoritos", etapa: 3, roles: "todos" },
  { ruta: "/likes", nombre: "Likes recibidos", etapa: 3, roles: ["tatuador"] },
  { ruta: "/seminarios", nombre: "Seminarios", etapa: 4, roles: "todos" },
  { ruta: "/referidos", nombre: "Referidos", etapa: 4, roles: ["tatuador"] },
  { ruta: "/insumos", nombre: "Insumos y proveedores", etapa: 5, roles: "todos" },
  { ruta: "/pedidos", nombre: "Pedidos", etapa: 5, roles: "todos" },
  { ruta: "/exposiciones", nombre: "Exposiciones", etapa: 5, roles: "todos" },
  { ruta: "/novedades", nombre: "Novedades", etapa: 5, roles: "todos" },
  { ruta: "/seguridad", nombre: "Centro de seguridad", etapa: 2, roles: "todos" },
  { ruta: "/membresia", nombre: "Membresía", etapa: 0, roles: ["tatuador", "estudio", "aprendiz"] },
  { ruta: "/perfil", nombre: "Mi perfil", etapa: 0, roles: "todos" },
  { ruta: "/configuracion", nombre: "Configuración de la cuenta", etapa: 1, roles: "todos" },
];

export function seccionesDe(rol: Rol | null): Seccion[] {
  return SECCIONES.filter((s) => s.roles === "todos" || (rol !== null && s.roles.includes(rol)));
}

/** Barra inferior: las tres primeras del prototipo, con Descubrir solo para clientes. */
export function navegacionInferior(rol: Rol | null): Seccion[] {
  const rutas = rol === "cliente" ? ["/", "/tatuadores", "/descubrir"] : ["/", "/tatuadores", "/mensajes"];
  return rutas.map((r) => SECCIONES.find((s) => s.ruta === r)!);
}
