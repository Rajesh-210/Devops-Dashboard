from fastapi import APIRouter
from services.collector import DataCollector

_collector = DataCollector()

# ── Pods Router ───────────────────────────────────────────
router = APIRouter()

@router.get("/")
async def get_pods():
    return await _collector.get_pods()
