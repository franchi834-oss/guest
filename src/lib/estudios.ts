export const CHECKLIST_SEGURIDAD = [
  { campo: "seg_autoclave", texto: "Esterilización con autoclave y registros" },
  { campo: "seg_descartables", texto: "Insumos descartables de un solo uso" },
  { campo: "seg_area_separada", texto: "Área de tatuaje separada y desinfectada" },
  { campo: "seg_residuos", texto: "Gestión de residuos punzocortantes" },
  { campo: "seg_licencia", texto: "Licencia sanitaria vigente" },
] as const;

export const ACCESIBILIDAD = [
  { campo: "acc_rampa", texto: "Entrada sin escalones o con rampa" },
  { campo: "acc_bano", texto: "Baño accesible" },
] as const;

export type CampoSeguridad = (typeof CHECKLIST_SEGURIDAD)[number]["campo"];
export type CampoAccesibilidad = (typeof ACCESIBILIDAD)[number]["campo"];

export const TIPOS_PUBLICACION = { guest: "Guest", residencia: "Residencia" } as const;
export const ESTADOS_PUBLICACION = { borrador: "Borrador", publicada: "Publicada", cerrada: "Cerrada" } as const;

/** "USD 55/día · 30% comisión" */
export function lineaCondiciones(c: {
  usd_por_dia: number | null;
  usd_por_mes: number | null;
  comision_pct: number;
}): string {
  const partes: string[] = [];
  if (c.usd_por_dia) partes.push(`USD ${Number(c.usd_por_dia)}/día`);
  if (c.usd_por_mes) partes.push(`USD ${Number(c.usd_por_mes)}/mes`);
  partes.push(Number(c.comision_pct) ? `${Number(c.comision_pct)}% comisión` : "sin comisión");
  return partes.join(" · ");
}

/** Convierte un textarea con una opción por renglón en lista. */
export function lineas(v: FormDataEntryValue | null, max = 15): string[] {
  return String(v ?? "")
    .split("\n")
    .map((s) => s.trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, max);
}
