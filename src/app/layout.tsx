import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--font-dm-sans", weight: ["400", "500", "700", "800", "900"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Guest", template: "%s · Guest" },
  description: "Puente entre tatuadores y estudios: guest spots, residencias, reservas y más.",
  applicationName: "Guest",
  appleWebApp: { capable: true, title: "Guest", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d0d10",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={dmSans.variable}>
      <body>{children}</body>
    </html>
  );
}
