const TABS = [
  { id: "overview",  label: "Overview",     icon: "◈" },
  { id: "pods",      label: "Pods",         icon: "⬡" },
  { id: "nodes",     label: "Nodes",        icon: "▣" },
  { id: "builds",    label: "CI/CD Builds", icon: "⟳" },
  { id: "metrics",   label: "Metrics",      icon: "◎" },
]

export default function Sidebar({ activeTab, onTabChange, alertCount }) {
  return (
    <nav style={{
      width: "200px", minHeight: "100vh", borderRight: "0.5px solid var(--color-border-tertiary)",
      background: "var(--color-background-primary)", padding: "24px 0", flexShrink: 0,
    }}>
      <div style={{ padding: "0 16px 24px", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        <div style={{ fontWeight: 500, fontSize: "15px" }}>DevOps Hub</div>
        <div style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginTop: "2px" }}>
          by Rajesh-210
        </div>
      </div>

      <div style={{ marginTop: "16px" }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => onTabChange(tab.id)} style={{
            display: "flex", alignItems: "center", gap: "10px",
            width: "100%", padding: "10px 16px", border: "none", cursor: "pointer",
            background: activeTab === tab.id ? "var(--color-background-secondary)" : "transparent",
            color: activeTab === tab.id ? "var(--color-text-primary)" : "var(--color-text-secondary)",
            fontSize: "14px", textAlign: "left", borderLeft: activeTab === tab.id ? "2px solid #378ADD" : "2px solid transparent",
          }}>
            <span style={{ fontSize: "16px" }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {alertCount > 0 && (
        <div style={{ margin: "16px", padding: "10px 12px", background: "var(--color-background-danger)", borderRadius: "8px" }}>
          <div style={{ fontSize: "12px", color: "var(--color-text-danger)", fontWeight: 500 }}>
            {alertCount} active alert{alertCount > 1 ? "s" : ""}
          </div>
        </div>
      )}
    </nav>
  )
}
