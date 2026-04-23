from fastapi import APIRouter
from services.collector import DataCollector
_collector = DataCollector()
router = APIRouter()
@router.get("/")
async def get_metrics():
    return await _collector.get_metrics()
