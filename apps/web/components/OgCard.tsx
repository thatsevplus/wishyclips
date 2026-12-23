/* Shared layout for next/og images (inline styles only). */
export function Card({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "radial-gradient(circle at 50% 0%, #1f2a7a, #04061a 70%)",
        color: "#fff6e0",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ fontSize: 36, fontWeight: 700, display: "flex" }}>
        wishy<span style={{ color: "#f2c14e" }}>clips</span>
      </div>
      <div style={{ fontSize: 76, fontWeight: 800, color: "#f7d57e", marginTop: 40, lineHeight: 1.05 }}>{title}</div>
      <div style={{ fontSize: 34, marginTop: 24, opacity: 0.8 }}>{subtitle}</div>
      <div style={{ position: "absolute", right: 80, top: 70, fontSize: 120 }}>🎆</div>
    </div>
  );
}
