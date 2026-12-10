"use client";

import { useEffect } from "react";

/** Aplica el tema y el alto contraste elegidos en Configuración. */
export function AplicarTema({ tema, altoContraste }: { tema: "sistema" | "claro" | "oscuro"; altoContraste: boolean }) {
  useEffect(() => {
    const raiz = document.documentElement;
    // Sin preferencia la app es oscura; "sistema" sigue al celular.
    raiz.dataset.theme = tema === "claro" ? "light" : tema === "sistema" ? "system" : "dark";
    if (altoContraste) raiz.dataset.contrast = "high";
    else delete raiz.dataset.contrast;
  }, [tema, altoContraste]);
  return null;
}
