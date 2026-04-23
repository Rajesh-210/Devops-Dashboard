// NodeGrid.jsx
export default function NodeGrid({ nodes = [] }) {
  return (
    <div>
      <h2 style={{ fontSize: "16px", fontWeight: 500, marginBottom: "16px" }}>Cluster Nodes</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "12px" }}>
        {nodes.map((node, i) => (
          <div key={i} style={{
            background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)",
            borderRadius: "12px", padding: "16px",
            borderLeft: `3px solid ${node.ready ? "#639922" : "#E24B4A"}`,
          }}>
            <div style={{ fontWeight: 500, fontSize: "14px", marginBottom: "8px" }}>{node.name}</div>
            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", lineHeight: "1.8" }}>
              <div>Status: <span style={{ color: node.ready ? "var(--color-text-success)" : "var(--color-text-danger)", fontWeight: 500 }}>{node.ready ? "Ready" : "NotReady"}</span></div>
              <div>CPU: {node.cpu} cores</div>
              <div>Memory: {node.memory}</div>
              <div>Version: {node.version}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
