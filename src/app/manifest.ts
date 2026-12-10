import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Guest — tatuadores y estudios",
    short_name: "Guest",
    description: "Puente entre tatuadores y estudios.",
    start_url: "/",
    display: "standalone",
    background_color: "#EEF1F4",
    theme_color: "#1F8A70",
    lang: "es-AR",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
