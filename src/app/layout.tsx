import type { Metadata, Viewport } from "next";
import { Alfa_Slab_One, DM_Sans } from "next/font/google";
import "./globals.css";

const alfa = Alfa_Slab_One({ variable: "--font-alfa", weight: "400", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", weight: ["400", "500", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Guest", template: "%s · Guest" },
  description: "Puente entre tatuadores y estudios: guest spots, residencias, reservas y más.",
  applicationName: "Guest",
  appleWebApp: { capable: true, title: "Guest", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EEF1F4" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1426" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${alfa.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
