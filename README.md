# Real-time DevOps Dashboard

A production-grade real-time monitoring dashboard for your entire DevOps stack. Built with React + FastAPI + WebSockets, deployed on AWS EKS with Jenkins CI/CD and ArgoCD GitOps.

## What It Shows (Live, Every 5 Seconds)

| Panel | Data Source | What You See |
|-------|-------------|--------------|
| Cluster CPU / Memory | Prometheus API | Live % gauges with sparkline history |
| Pod health | Kubernetes API | All pods — status, restarts, node, ready state |
| Node status | Kubernetes API | Each node — CPU, memory, ready/not-ready |
| CI/CD builds | Jenkins API | Last build per pipeline — result, time, duration |
| Deployments | ArgoCD API | Sync status, health, git revision per app |
| Firing alerts | Prometheus Alertmanager | Active alerts with severity and description |

## Architecture

```
React (WebSocket client)
    ↕ WebSocket (updates every 5s)
FastAPI Backend (WebSocket hub)
    ↓ concurrent async calls
  ┌─────────────┬──────────────┬─────────────┬────────────┐
  Prometheus    Kubernetes API  Jenkins API   ArgoCD API
```

## Project Structure

```
devops-dashboard/
├── backend/
│   ├── main.py                  # FastAPI app + WebSocket hub + broadcast loop
│   ├── services/
│   │   ├── collector.py         # Fetches from Prometheus, K8s, Jenkins, ArgoCD
│   │   └── websocket_manager.py # Manages all connected WebSocket clients
│   ├── routers/                 # REST endpoints per resource
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main app + WebSocket connection + tab routing
│   │   ├── components/
│   │   │   ├── StatCards.jsx    # Top 4 metric cards
│   │   │   ├── Sidebar.jsx      # Navigation
│   │   │   ├── pods/PodTable.jsx
│   │   │   ├── nodes/NodeGrid.jsx
│   │   │   ├── builds/BuildList.jsx
│   │   │   ├── deployments/DeploymentList.jsx
│   │   │   ├── alerts/AlertBanner.jsx
│   │   │   └── metrics/MetricChart.jsx
│   ├── Dockerfile               # Multi-stage: Node build → Nginx serve
│   ├── nginx.conf               # WebSocket proxy + SPA routing
│   └── package.json
├── kubernetes/
│   └── base/manifests.yaml      # Namespace, Deployments, Services, RBAC, HPA
├── jenkins/
│   └── Jenkinsfile              # Uses devops-shared-library steps
└── docker-compose.yml           # Local development
```

## Local Development

```bash
# Start everything locally
docker-compose up --build

# Open dashboard
open http://localhost:3000

# Backend API docs
open http://localhost:8000/docs
```

## Deploy to EKS

### Step 1: Build and push images

```bash
# Set your ECR registry
export ECR_REGISTRY="<your-account>.dkr.ecr.ap-south-1.amazonaws.com"

# Authenticate
aws ecr get-login-password --region ap-south-1 | \
    docker login --username AWS --password-stdin $ECR_REGISTRY

# Build and push backend
docker build -t devops-dashboard-backend ./backend
docker tag devops-dashboard-backend:latest $ECR_REGISTRY/devops-dashboard-backend:latest
docker push $ECR_REGISTRY/devops-dashboard-backend:latest

# Build and push frontend
docker build -t devops-dashboard-frontend ./frontend
docker tag devops-dashboard-frontend:latest $ECR_REGISTRY/devops-dashboard-frontend:latest
docker push $ECR_REGISTRY/devops-dashboard-frontend:latest
```

### Step 2: Create secrets

```bash
kubectl create secret generic devops-dashboard-secrets \
    --namespace devops-dashboard \
    --from-literal=jenkins-token=<your-jenkins-api-token> \
    --from-literal=argocd-token=<your-argocd-api-token>
```

### Step 3: Deploy

```bash
# Replace ECR registry in manifests
sed -i "s|<ECR_REGISTRY>|$ECR_REGISTRY|g" kubernetes/base/manifests.yaml

kubectl apply -f kubernetes/base/manifests.yaml
```

### Step 4: Access the dashboard

```bash
kubectl get svc devops-dashboard-frontend -n devops-dashboard
# Use the EXTERNAL-IP from the LoadBalancer
```

## Jenkins CI/CD (Automated Deploy)

1. Create repo on GitHub: `devops-dashboard`
2. Create Jenkins pipeline pointing to `jenkins/Jenkinsfile`
3. Add credentials: `AWS_ACCOUNT_ID`, `github-credentials`
4. Push to main → Jenkins builds + deploys automatically

## Key Features

- WebSocket connection with **auto-reconnect** — dashboard never goes stale
- **Mock data fallback** — works even when Prometheus/Jenkins/ArgoCD are unavailable
- **RBAC-scoped** ServiceAccount — only reads K8s resources, never writes
- **HPA** on backend — scales pods under heavy WebSocket load
- Uses **devops-shared-library** for CI/CD — consistent with all other projects

## Author

**Chilukuri Rajesh** — DevOps Engineer  
GitHub: [github.com/Rajesh-210](https://github.com/Rajesh-210)
