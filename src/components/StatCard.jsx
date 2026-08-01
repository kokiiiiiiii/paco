export function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 12, padding: "16px 18px", flex: 1, minWidth: 130 }}>
      <div style={{ color: "#6b6b8a", fontSize: 11, marginBottom: 5, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ color: color || "#e2e2f0", fontSize: 18, fontWeight: 700 }}>{value}</div>
      {sub && <div style={{ color: "#6b6b8a", fontSize: 11, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}
