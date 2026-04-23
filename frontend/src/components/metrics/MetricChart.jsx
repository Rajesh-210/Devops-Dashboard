import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

export default function MetricChart({ history = [], dataKey, label, color }) {
  const latest = history[history.length - 1]?.[dataKey] ?? 0
  return (
    <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "12px", padding: "16px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "12px" }}>
        <span style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>{label}</span>
        <span style={{ fontSize: "24px", fontWeight: 500, color }}>{latest.toFixed(1)}%</span>
      </div>
      <ResponsiveContainer width="100%" height={100}>
        <LineChart data={history}>
          <XAxis dataKey="time" hide />
          <YAxis domain={[0, 100]} hide />
          <Tooltip
            formatter={(v) => [`${v.toFixed(1)}%`, label]}
            contentStyle={{ fontSize: "12px", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "8px" }}
          />
          <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
