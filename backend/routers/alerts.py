from fastapi import APIRouter
from services.collector import DataCollector
_collector = DataCollector()
router = APIRouter()
@router.get("/")
async def get_alerts():
    return await _collector.get_alerts()
