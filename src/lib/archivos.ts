import { supabasePublico } from "@/lib/supabase/entorno";

export type Bucket = "avatares" | "galeria";

/** URL pública de un archivo de Storage (los buckets de Guest son de lectura pública). */
export function urlPublica(bucket: Bucket, ruta: string): string {
  const { url } = supabasePublico();
  return `${url}/storage/v1/object/public/${bucket}/${ruta.split("/").map(encodeURIComponent).join("/")}`;
}

export const LIMITE_GALERIA_GRATIS = 5;
export const TAMAÑO_MAXIMO_MB = 8;

export const TIPOS_GALERIA = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "video/webm"];
export const TIPOS_AVATAR = ["image/jpeg", "image/png", "image/webp"];

export function extension(nombre: string, tipo: string): string {
  const e = nombre.split(".").pop()?.toLowerCase();
  if (e && /^[a-z0-9]{2,5}$/.test(e)) return e;
  return tipo.split("/")[1] ?? "bin";
}
