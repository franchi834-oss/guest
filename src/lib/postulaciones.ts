export const NOMBRE_ESTADO = {
  pendiente: "Pendiente",
  preaprobada: "Pre-aprobada",
  confirmada: "Confirmada",
  rechazada: "No seleccionada",
  retirada: "Retirada",
  completada: "Completada",
} as const;

export type EstadoPostulacion = keyof typeof NOMBRE_ESTADO;

export function claseEstado(e: EstadoPostulacion): string {
  if (e === "preaprobada" || e === "confirmada" || e === "completada") return "estado verde";
  if (e === "rechazada") return "estado rojo";
  return "estado";
}
