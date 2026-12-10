export function Proximamente({ titulo, etapa }: { titulo: string; etapa: number }) {
  return (
    <>
      <h2>{titulo}</h2>
      <div className="card">
        <b>En construcción</b>
        <p className="mute" style={{ marginTop: 4 }}>Esta sección llega en la etapa {etapa} del plan.</p>
      </div>
    </>
  );
}
