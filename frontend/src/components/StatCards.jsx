function Card({ label, value, sub, color }) {
  return (
    <div style={{
      background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: "12px", padding: "16px 20px", borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px" }}>{label}</div>
      <div style={{ fontSize: "28px", fontWeight: 500, color: "var(--color-text-primary)" }}>{value ?? "—"}</div>
      {sub && <div style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginTop: "4px" }}>{sub}</div>}
    </div>
  )
}

export default function StatCards({ metrics, pods, nodes }) {
  const runningPods  = pods?.filter(p => p.phase === "Running").length ?? 0
  const totalPods    = pods?.length ?? 0
  const readyNodes   = nodes?.filter(n => n.ready).length ?? 0
  const totalNodes   = nodes?.length ?? 0
  const cpuPct       = metrics?.cluster_cpu_pct ?? 0
  const memPct       = metrics?.cluster_memory_pct ?? 0
  const alertCount   = metrics?.alert_count ?? 0

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
      <Card label="Cluster CPU"    value={`${cpuPct}%`}           sub="Average across nodes" color="#378ADD" />
      <Card label="Cluster Memory" value={`${memPct}%`}           sub="Average across nodes" color="#1D9E75" />
      <Card label="Pods"           value={`${runningPods}/${totalPods}`} sub="Running / total"      color="#7F77DD" />
      <Card label="Nodes"          value={`${readyNodes}/${totalNodes}`} sub={alertCount > 0 ? `${alertCount} alerts firing` : "All healthy"} color={alertCount > 0 ? "#E24B4A" : "#639922"} />
    </div>
  )
}
