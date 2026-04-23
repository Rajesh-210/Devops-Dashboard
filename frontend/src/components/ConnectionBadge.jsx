export default function ConnectionBadge({ connected }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", padding: "6px 12px", borderRadius: "20px", background: connected ? "var(--color-background-success)" : "var(--color-background-danger)" }}>
      <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: connected ? "var(--color-text-success)" : "var(--color-text-danger)" }} />
      <span style={{ color: connected ? "var(--color-text-success)" : "var(--color-text-danger)", fontWeight: 500 }}>
        {connected ? "Live" : "Reconnecting..."}
      </span>
    </div>
  )
}
