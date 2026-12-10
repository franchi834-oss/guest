export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="page" style={{ paddingTop: 48 }}>
      <h1 style={{ marginBottom: 6 }}>Guest</h1>
      <p className="mute" style={{ marginBottom: 24 }}>Puente entre tatuadores y estudios</p>
      {children}
    </main>
  );
}
