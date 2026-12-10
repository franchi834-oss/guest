"use client";

import { useEffect } from "react";

/** Aplica el tema y el alto contraste elegidos en Configuración. */
export function AplicarTema({ tema, altoContraste }: { tema: "sistema" | "claro" | "oscuro"; altoContraste: boolean }) {
  useEffect(() => {
    const raiz = document.documentElement;
    if (tema === "sistema") delete raiz.dataset.theme;
    else raiz.dataset.theme = tema === "claro" ? "light" : "dark";
    if (altoContraste) raiz.dataset.contrast = "high";
    else delete raiz.dataset.contrast;
  }, [tema, altoContraste]);
  return null;
}
