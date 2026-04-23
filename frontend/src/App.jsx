import { useState, useEffect, useRef, useCallback } from "react"
import StatCards from "./components/StatCards"
import PodTable from "./components/pods/PodTable"
import NodeGrid from "./components/nodes/NodeGrid"
import BuildList from "./components/builds/BuildList"
import DeploymentList from "./components/deployments/DeploymentList"
import AlertBanner from "./components/alerts/AlertBanner"
import MetricChart from "./components/metrics/MetricChart"
import Sidebar from "./components/Sidebar"
import ConnectionBadge from "./components/ConnectionBadge"

const WS_URL = import.meta.env.VITE_WS_URL || `ws://${window.location.hostname}:8000/ws`

function App() {
  const [data, setData]           = useState(null)
  const [history, setHistory]     = useState([])
  const [connected, setConnected] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  const wsRef = useRef(null)

  const connect = useCallback(() => {
    const ws = new WebSocket(WS_URL)
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
      console.log("WebSocket connected")
    }

    ws.onmessage = (e) => {
      try {
        const payload = JSON.parse(e.data)
        setData(payload)
        setHistory(prev => {
          const next = [...prev, {
            time: new Date().toLocaleTimeString(),
            cpu: payload.metrics?.cluster_cpu_pct || 0,
            memory: payload.metrics?.cluster_memory_pct || 0,
          }]
          return next.slice(-20)
        })
      } catch (err) {
        console.error("Parse error:", err)
      }
    }

    ws.onclose = () => {
      setConnected(false)
      console.log("WebSocket disconnected — reconnecting in 3s")
      setTimeout(connect, 3000)
    }

    ws.onerror = () => ws.close()
  }, [])

  useEffect(() => {
    connect()
    return () => wsRef.current?.close()
  }, [connect])

  const alerts = data?.alerts || []

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--color-background-tertiary)" }}>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} alertCount={alerts.length} />

      <main style={{ flex: 1, padding: "24px", overflowY: "auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 500 }}>DevOps Dashboard</h1>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--color-text-secondary)" }}>
              {data?.timestamp ? `Last updated: ${new Date(data.timestamp).toLocaleTimeString()}` : "Connecting..."}
            </p>
          </div>
          <ConnectionBadge connected={connected} />
        </div>

        {/* Alerts banner */}
        {alerts.length > 0 && <AlertBanner alerts={alerts} />}

        {/* Overview tab */}
        {activeTab === "overview" && (
          <>
            <StatCards metrics={data?.metrics} pods={data?.pods} nodes={data?.nodes} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "16px" }}>
              <MetricChart history={history} dataKey="cpu"    label="Cluster CPU %"    color="#378ADD" />
              <MetricChart history={history} dataKey="memory" label="Cluster Memory %" color="#1D9E75" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "16px" }}>
              <BuildList builds={data?.builds?.slice(0, 5)} />
              <DeploymentList deployments={data?.deployments} />
            </div>
          </>
        )}

        {activeTab === "pods"    && <PodTable pods={data?.pods} />}
        {activeTab === "nodes"   && <NodeGrid nodes={data?.nodes} />}
        {activeTab === "builds"  && <BuildList builds={data?.builds} full />}
        {activeTab === "metrics" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <MetricChart history={history} dataKey="cpu"    label="Cluster CPU %"    color="#378ADD" />
            <MetricChart history={history} dataKey="memory" label="Cluster Memory %" color="#1D9E75" />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
