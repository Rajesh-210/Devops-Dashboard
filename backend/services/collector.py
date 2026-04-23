import asyncio, httpx, os, logging
from datetime import datetime
from typing import Any, Dict

logger = logging.getLogger(__name__)

PROMETHEUS_URL = os.getenv("PROMETHEUS_URL", "http://kube-prometheus-stack-prometheus.monitoring.svc.cluster.local:9090")
JENKINS_URL    = os.getenv("JENKINS_URL",    "http://jenkins.jenkins.svc.cluster.local:8080")
JENKINS_USER   = os.getenv("JENKINS_USER",   "admin")
JENKINS_TOKEN  = os.getenv("JENKINS_TOKEN",  "")
ARGOCD_URL     = os.getenv("ARGOCD_URL",     "http://argocd-server.argocd.svc.cluster.local")
ARGOCD_TOKEN   = os.getenv("ARGOCD_TOKEN",   "")
K8S_API        = os.getenv("K8S_API_URL",    "https://kubernetes.default.svc")

class DataCollector:

    async def collect_all(self) -> Dict[str, Any]:
        """Runs all collectors concurrently and merges results."""
        results = await asyncio.gather(
            self.get_pods(),
            self.get_nodes(),
            self.get_metrics(),
            self.get_builds(),
            self.get_deployments(),
            self.get_alerts(),
            return_exceptions=True
        )
        keys = ["pods", "nodes", "metrics", "builds", "deployments", "alerts"]
        data = {"timestamp": datetime.utcnow().isoformat(), "type": "dashboard_update"}
        for key, result in zip(keys, results):
            if isinstance(result, Exception):
                logger.warning(f"Collector '{key}' failed: {result}")
                data[key] = self._fallback(key)
            else:
                data[key] = result
        return data

    # ── Kubernetes Pods ───────────────────────────────────
    async def get_pods(self):
        try:
            async with httpx.AsyncClient(verify=False, timeout=5) as client:
                headers = self._k8s_headers()
                r = await client.get(f"{K8S_API}/api/v1/pods", headers=headers)
                items = r.json().get("items", [])
                pods = []
                for p in items:
                    meta   = p.get("metadata", {})
                    status = p.get("status", {})
                    spec   = p.get("spec", {})
                    containers = status.get("containerStatuses", [])
                    restarts = sum(c.get("restartCount", 0) for c in containers)
                    ready    = all(c.get("ready", False) for c in containers) if containers else False
                    pods.append({
                        "name":       meta.get("name"),
                        "namespace":  meta.get("namespace"),
                        "phase":      status.get("phase"),
                        "ready":      ready,
                        "restarts":   restarts,
                        "node":       spec.get("nodeName"),
                        "age":        meta.get("creationTimestamp"),
                        "containers": len(spec.get("containers", [])),
                    })
                return pods
        except Exception as e:
            logger.debug(f"get_pods error: {e}")
            return self._mock_pods()

    # ── Kubernetes Nodes ──────────────────────────────────
    async def get_nodes(self):
        try:
            async with httpx.AsyncClient(verify=False, timeout=5) as client:
                r = await client.get(f"{K8S_API}/api/v1/nodes", headers=self._k8s_headers())
                items = r.json().get("items", [])
                nodes = []
                for n in items:
                    meta  = n.get("metadata", {})
                    status = n.get("status", {})
                    conditions = {c["type"]: c["status"] for c in status.get("conditions", [])}
                    capacity = status.get("capacity", {})
                    nodes.append({
                        "name":    meta.get("name"),
                        "ready":   conditions.get("Ready") == "True",
                        "cpu":     capacity.get("cpu"),
                        "memory":  capacity.get("memory"),
                        "version": status.get("nodeInfo", {}).get("kubeletVersion"),
                    })
                return nodes
        except Exception as e:
            logger.debug(f"get_nodes error: {e}")
            return self._mock_nodes()

    # ── Prometheus Metrics ────────────────────────────────
    async def get_metrics(self):
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                queries = {
                    "cluster_cpu_pct":    'round(100 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100, 0.1)',
                    "cluster_memory_pct": 'round((1 - sum(node_memory_MemAvailable_bytes) / sum(node_memory_MemTotal_bytes)) * 100, 0.1)',
                    "pod_count":          'count(kube_pod_status_phase{phase="Running"})',
                    "node_count":         'count(kube_node_info)',
                    "alert_count":        'count(ALERTS{alertstate="firing"})',
                }
                results = {}
                for key, query in queries.items():
                    r = await client.get(f"{PROMETHEUS_URL}/api/v1/query", params={"query": query})
                    data = r.json().get("data", {}).get("result", [])
                    results[key] = float(data[0]["value"][1]) if data else 0
                return results
        except Exception as e:
            logger.debug(f"get_metrics error: {e}")
            return self._mock_metrics()

    # ── Jenkins Builds ────────────────────────────────────
    async def get_builds(self):
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                auth = (JENKINS_USER, JENKINS_TOKEN) if JENKINS_TOKEN else None
                r = await client.get(
                    f"{JENKINS_URL}/api/json?tree=jobs[name,lastBuild[number,result,timestamp,duration,url]]",
                    auth=auth
                )
                jobs = r.json().get("jobs", [])
                builds = []
                for job in jobs[:10]:
                    lb = job.get("lastBuild") or {}
                    builds.append({
                        "job":       job.get("name"),
                        "number":    lb.get("number"),
                        "result":    lb.get("result", "IN_PROGRESS"),
                        "timestamp": lb.get("timestamp"),
                        "duration":  lb.get("duration"),
                        "url":       lb.get("url"),
                    })
                return builds
        except Exception as e:
            logger.debug(f"get_builds error: {e}")
            return self._mock_builds()

    # ── ArgoCD Deployments ────────────────────────────────
    async def get_deployments(self):
        try:
            async with httpx.AsyncClient(verify=False, timeout=5) as client:
                headers = {"Authorization": f"Bearer {ARGOCD_TOKEN}"} if ARGOCD_TOKEN else {}
                r = await client.get(f"{ARGOCD_URL}/api/v1/applications", headers=headers)
                apps = r.json().get("items", [])
                deployments = []
                for app in apps:
                    status = app.get("status", {})
                    meta   = app.get("metadata", {})
                    sync   = status.get("sync", {})
                    health = status.get("health", {})
                    deployments.append({
                        "name":        meta.get("name"),
                        "namespace":   meta.get("namespace"),
                        "sync_status": sync.get("status"),
                        "health":      health.get("status"),
                        "repo":        app.get("spec", {}).get("source", {}).get("repoURL"),
                        "revision":    sync.get("revision", "")[:8],
                    })
                return deployments
        except Exception as e:
            logger.debug(f"get_deployments error: {e}")
            return self._mock_deployments()

    # ── Prometheus Alerts ─────────────────────────────────
    async def get_alerts(self):
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                r = await client.get(f"{PROMETHEUS_URL}/api/v1/alerts")
                alerts_data = r.json().get("data", {}).get("alerts", [])
                alerts = []
                for a in alerts_data:
                    if a.get("state") == "firing":
                        labels = a.get("labels", {})
                        annots = a.get("annotations", {})
                        alerts.append({
                            "name":      labels.get("alertname"),
                            "severity":  labels.get("severity", "warning"),
                            "namespace": labels.get("namespace"),
                            "pod":       labels.get("pod"),
                            "summary":   annots.get("summary"),
                            "fired_at":  a.get("activeAt"),
                        })
                return alerts
        except Exception as e:
            logger.debug(f"get_alerts error: {e}")
            return []

    # ── Helpers ───────────────────────────────────────────
    def _k8s_headers(self):
        try:
            token = open("/var/run/secrets/kubernetes.io/serviceaccount/token").read()
            return {"Authorization": f"Bearer {token}"}
        except Exception:
            return {}

    def _fallback(self, key):
        fallbacks = {
            "pods": self._mock_pods(),
            "nodes": self._mock_nodes(),
            "metrics": self._mock_metrics(),
            "builds": self._mock_builds(),
            "deployments": self._mock_deployments(),
            "alerts": [],
        }
        return fallbacks.get(key, [])

    def _mock_pods(self):
        import random
        pods = []
        namespaces = ["flask-app", "monitoring", "argocd", "kube-system"]
        phases = ["Running"] * 7 + ["Pending", "Failed"]
        for i in range(12):
            pods.append({
                "name": f"app-pod-{i+1}-{''.join(random.choices('abcdefghijklmnop', k=5))}",
                "namespace": random.choice(namespaces),
                "phase": random.choice(phases),
                "ready": random.random() > 0.15,
                "restarts": random.randint(0, 5),
                "node": f"node-{random.randint(1,3)}",
                "age": "2024-01-15T10:00:00Z",
                "containers": random.randint(1, 3),
            })
        return pods

    def _mock_nodes(self):
        return [
            {"name": "node-1", "ready": True,  "cpu": "4", "memory": "8Gi", "version": "v1.29.0"},
            {"name": "node-2", "ready": True,  "cpu": "4", "memory": "8Gi", "version": "v1.29.0"},
            {"name": "node-3", "ready": False, "cpu": "4", "memory": "8Gi", "version": "v1.29.0"},
        ]

    def _mock_metrics(self):
        import random
        return {
            "cluster_cpu_pct":    round(random.uniform(35, 75), 1),
            "cluster_memory_pct": round(random.uniform(45, 80), 1),
            "pod_count":          random.randint(10, 20),
            "node_count":         3,
            "alert_count":        random.randint(0, 3),
        }

    def _mock_builds(self):
        import random, time
        results = ["SUCCESS"] * 5 + ["FAILURE", "IN_PROGRESS", "UNSTABLE"]
        jobs = ["flask-devops-pipeline", "terraform-pipeline", "nodejs-app-pipeline", "monitoring-deploy"]
        return [
            {
                "job":       job,
                "number":    random.randint(10, 99),
                "result":    random.choice(results),
                "timestamp": int(time.time() * 1000) - random.randint(0, 7200000),
                "duration":  random.randint(60000, 600000),
                "url":       f"http://jenkins/job/{job}/",
            }
            for job in jobs
        ]

    def _mock_deployments(self):
        apps = ["flask-devops-app", "monitoring-stack", "nodejs-app"]
        statuses = [("Synced", "Healthy")] * 3 + [("OutOfSync", "Degraded")]
        import random
        return [
            {
                "name":        app,
                "namespace":   "argocd",
                "sync_status": random.choice(statuses)[0],
                "health":      random.choice(statuses)[1],
                "repo":        f"github.com/Rajesh-210/{app}",
                "revision":    "a1b2c3d4",
            }
            for app in apps
        ]
