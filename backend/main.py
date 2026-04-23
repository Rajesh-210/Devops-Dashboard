from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio, json, logging
from contextlib import asynccontextmanager

from routers import pods, metrics, builds, alerts, nodes
from services.collector import DataCollector
from services.websocket_manager import WebSocketManager

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

manager = WebSocketManager()
collector = DataCollector()

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(broadcast_loop())
    logger.info("DevOps Dashboard backend started")
    yield
    task.cancel()

async def broadcast_loop():
    """Collects all data every 5s and pushes to all connected WebSocket clients."""
    while True:
        try:
            data = await collector.collect_all()
            await manager.broadcast(json.dumps(data))
        except Exception as e:
            logger.error(f"Broadcast error: {e}")
        await asyncio.sleep(5)

app = FastAPI(
    title="DevOps Dashboard API",
    description="Real-time DevOps monitoring dashboard backend",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(pods.router,     prefix="/api/pods",     tags=["pods"])
app.include_router(metrics.router,  prefix="/api/metrics",  tags=["metrics"])
app.include_router(builds.router,   prefix="/api/builds",   tags=["builds"])
app.include_router(alerts.router,   prefix="/api/alerts",   tags=["alerts"])
app.include_router(nodes.router,    prefix="/api/nodes",    tags=["nodes"])

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    logger.info(f"Client connected. Total: {manager.count()}")
    try:
        # Send current snapshot immediately on connect
        data = await collector.collect_all()
        await websocket.send_text(json.dumps(data))
        # Keep alive — receive pings
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        logger.info(f"Client disconnected. Total: {manager.count()}")

@app.get("/health")
def health():
    return {"status": "healthy", "clients": manager.count()}
