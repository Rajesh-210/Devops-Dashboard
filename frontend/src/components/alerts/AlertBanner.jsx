export default function AlertBanner({ alerts = [] }) {
  return (
    <div style={{ background: "var(--color-background-danger)", border: "0.5px solid var(--color-border-danger)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px" }}>
      <div style={{ fontWeight: 500, fontSize: "13px", color: "var(--color-text-danger)", marginBottom: "8px" }}>
        {alerts.length} Firing Alert{alerts.length > 1 ? "s" : ""}
      </div>
      {alerts.slice(0, 3).map((a, i) => (
        <div key={i} style={{ fontSize: "13px", color: "var(--color-text-danger)", marginTop: "4px" }}>
          · {a.name}{a.namespace ? ` (${a.namespace})` : ""}: {a.summary}
        </div>
      ))}
    </div>
  )
}
