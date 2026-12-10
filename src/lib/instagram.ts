/** Acepta "@usuario", "usuario" o un enlace de instagram.com y devuelve el usuario limpio, o null. */
export function limpiarInstagram(valor: string | null | undefined): string | null {
  const v = (valor ?? "")
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  return /^[A-Za-z0-9._]{1,30}$/.test(v) ? v : null;
}

export function urlInstagram(usuario: string): string {
  return `https://www.instagram.com/${usuario}/`;
}
