import type { Metadata } from "next";

export const metadata: Metadata = { title: "Política de privacidad" };

export default function Privacidad() {
  return (
    <main className="page">
      <h1>Política de privacidad</h1>
      <p className="card" style={{ marginTop: 16 }}>
        Borrador pendiente de revisión legal. El texto definitivo se publica antes del lanzamiento.
      </p>
    </main>
  );
}
