"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { extension, TIPOS_AVATAR } from "@/lib/archivos";
import { supabaseNavegador } from "@/lib/supabase/navegador";

export function SubirAvatar({ id, nombre, ruta }: { id: string; nombre: string; ruta: string | null }) {
  const router = useRouter();
  const [estado, setEstado] = useState<{ subiendo?: boolean; error?: string }>({});

  async function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    if (!TIPOS_AVATAR.includes(archivo.type)) return setEstado({ error: "Usá una foto JPG, PNG o WebP" });
    if (archivo.size > 2 * 1024 * 1024) return setEstado({ error: "La foto puede pesar hasta 2 MB" });
    setEstado({ subiendo: true });
    const supabase = supabaseNavegador();
    const nueva = `${id}/${Date.now()}.${extension(archivo.name, archivo.type)}`;
    const subida = await supabase.storage.from("avatares").upload(nueva, archivo, { contentType: archivo.type });
    if (subida.error) return setEstado({ error: "No pudimos subir la foto" });
    const { error } = await supabase.from("perfiles").update({ avatar_path: nueva }).eq("id", id);
    if (error) {
      await supabase.storage.from("avatares").remove([nueva]);
      return setEstado({ error: "No pudimos guardar la foto" });
    }
    if (ruta) await supabase.storage.from("avatares").remove([ruta]);
    setEstado({});
    router.refresh();
  }

  return (
    <div className="row">
      <Avatar id={id} nombre={nombre} ruta={ruta} tamaño={72} />
      <div className="grow">
        <label className="btn alt" style={{ marginTop: 0, cursor: "pointer" }}>
          {estado.subiendo ? "Subiendo…" : ruta ? "Cambiar foto" : "Subir foto"}
          <input type="file" accept={TIPOS_AVATAR.join(",")} onChange={elegir} hidden disabled={estado.subiendo} />
        </label>
        {estado.error && <p className="err" role="alert">{estado.error}</p>}
      </div>
    </div>
  );
}
