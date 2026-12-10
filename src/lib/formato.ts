/** Emoji de bandera a partir del código ISO del país. */
export function bandera(pais: string | null | undefined): string {
  if (!pais || !/^[A-Z]{2}$/.test(pais)) return "🌎";
  return String.fromCodePoint(...[...pais].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function nombreCiudad(c: { nombre: string; pais: string } | null | undefined): string {
  return c ? `${bandera(c.pais)} ${c.nombre}` : "";
}

export function iniciales(nombre: string): string {
  return (
    nombre
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase() || "?"
  );
}

const COLORES = ["#F2C14E", "#7FD1B9", "#F08A6B", "#9DB4F0", "#E6A4D0", "#B9D86C"];

/** Color estable para el avatar sin foto, según el id. */
export function colorAvatar(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORES[h % COLORES.length];
}

const fechaCorta = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
  timeZone: "America/Argentina/Buenos_Aires",
});
const hora = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Argentina/Buenos_Aires",
});

export function fecha(d: string | Date): string {
  return fechaCorta.format(new Date(d));
}

/** "14:05" si es de hoy, "3 dic" si no. */
export function momento(d: string | Date, ahora = new Date()): string {
  const f = new Date(d);
  return fechaCorta.format(f) === fechaCorta.format(ahora) ? hora.format(f) : fechaCorta.format(f);
}

const fechaLarga = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Rango de fechas de una publicación ("12 de febrero de 2027 al 26 de febrero de 2027"). */
export function rangoFechas(desde: string | null, hasta: string | null, texto?: string | null): string {
  if (texto) return texto;
  if (desde && hasta) return `${fechaLarga.format(new Date(desde))} al ${fechaLarga.format(new Date(hasta))}`;
  if (desde) return `Desde el ${fechaLarga.format(new Date(desde))}`;
  return "Fechas a coordinar";
}
