// DeploymentList.jsx
export function DeploymentList({ deployments = [] }) {
  const getColor = (sync, health) => {
    if (sync === "Synced" && health === "Healthy") return "#639922"
    if (health === "Degraded") return "#E24B4A"
    return "#BA7517"
  }
  return (
    <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "12px", overflow: "hidden" }}>
      <div style={{ padding: "14px 20px", borderBottom: "0.5px solid var(--color-border-tertiary)", fontWeight: 500, fontSize: "15px" }}>ArgoCD Deployments</div>
      {deployments.map((d, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderTop: i > 0 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
          <div>
            <div style={{ fontSize: "13px", fontWeight: 500 }}>{d.name}</div>
            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{d.revision} · {d.sync_status}</div>
          </div>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: getColor(d.sync_status, d.health), display: "inline-block" }} />
        </div>
      ))}
      {deployments.length === 0 && <div style={{ padding: "24px", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "13px" }}>No deployments</div>}
    </div>
  )
}
export default DeploymentList
