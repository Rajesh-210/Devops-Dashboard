const STATUS_COLOR = {
  Running: { bg: "#EAF3DE", color: "#27500A" },
  Pending: { bg: "#FAEEDA", color: "#633806" },
  Failed:  { bg: "#FCEBEB", color: "#A32D2D" },
  Unknown: { bg: "#F1EFE8", color: "#444441" },
}

function Badge({ status }) {
  const s = STATUS_COLOR[status] || STATUS_COLOR.Unknown
  return (
    <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "20px", fontWeight: 500, ...s }}>
      {status}
    </span>
  )
}

export default function PodTable({ pods = [] }) {
  return (
    <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "12px", overflow: "hidden" }}>
      <div style={{ padding: "16px 20px", borderBottom: "0.5px solid var(--color-border-tertiary)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 500, fontSize: "15px" }}>Pods</span>
        <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{pods.length} total</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ background: "var(--color-background-secondary)" }}>
              {["Name", "Namespace", "Status", "Ready", "Restarts", "Node"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: 500, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pods.map((pod, i) => (
              <tr key={i} style={{ borderTop: "0.5px solid var(--color-border-tertiary)" }}>
                <td style={{ padding: "10px 16px", fontFamily: "monospace", fontSize: "12px", color: "var(--color-text-primary)" }}>{pod.name}</td>
                <td style={{ padding: "10px 16px", color: "var(--color-text-secondary)" }}>{pod.namespace}</td>
                <td style={{ padding: "10px 16px" }}><Badge status={pod.phase} /></td>
                <td style={{ padding: "10px 16px", color: pod.ready ? "var(--color-text-success)" : "var(--color-text-danger)" }}>{pod.ready ? "Yes" : "No"}</td>
                <td style={{ padding: "10px 16px", color: pod.restarts > 3 ? "var(--color-text-danger)" : "var(--color-text-primary)" }}>{pod.restarts}</td>
                <td style={{ padding: "10px 16px", color: "var(--color-text-secondary)", fontSize: "12px" }}>{pod.node}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
