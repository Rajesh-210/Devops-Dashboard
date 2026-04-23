const BUILD_COLORS = {
  SUCCESS:     { bg: "#EAF3DE", color: "#27500A" },
  FAILURE:     { bg: "#FCEBEB", color: "#A32D2D" },
  IN_PROGRESS: { bg: "#E6F1FB", color: "#0C447C" },
  UNSTABLE:    { bg: "#FAEEDA", color: "#633806" },
  ABORTED:     { bg: "#F1EFE8", color: "#444441" },
}

function BuildBadge({ result }) {
  const s = BUILD_COLORS[result] || BUILD_COLORS.ABORTED
  return <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "20px", fontWeight: 500, ...s }}>{result || "UNKNOWN"}</span>
}

function timeSince(ts) {
  if (!ts) return "—"
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  return `${Math.floor(mins / 60)}h ago`
}

export default function BuildList({ builds = [], full = false }) {
  const items = full ? builds : builds?.slice(0, 5)
  return (
    <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "12px", overflow: "hidden" }}>
      <div style={{ padding: "14px 20px", borderBottom: "0.5px solid var(--color-border-tertiary)", fontWeight: 500, fontSize: "15px" }}>
        CI/CD Builds
      </div>
      {(items || []).map((build, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderTop: i > 0 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
          <div>
            <div style={{ fontSize: "13px", fontWeight: 500 }}>{build.job}</div>
            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>#{build.number} · {timeSince(build.timestamp)}</div>
          </div>
          <BuildBadge result={build.result} />
        </div>
      ))}
      {(!items || items.length === 0) && (
        <div style={{ padding: "24px", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "13px" }}>No builds found</div>
      )}
    </div>
  )
}
