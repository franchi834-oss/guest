import type { NextConfig } from "next";

// Cache Components queda desactivado a propósito: casi todas las pantallas
// dependen de la sesión del usuario y preferimos render dinámico simple.
// Ver docs/decisiones.md.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
