import type { Metadata } from "next";

export const metadata: Metadata = { title: "Términos y condiciones" };

export default function Terminos() {
  return (
    <main className="page">
      <h1>Términos y condiciones</h1>
      <p className="card" style={{ marginTop: 16 }}>
        Borrador pendiente de revisión legal. El texto definitivo se publica antes del lanzamiento.
      </p>
    </main>
  );
}
