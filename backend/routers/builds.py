from fastapi import APIRouter
from services.collector import DataCollector
_collector = DataCollector()
router = APIRouter()
@router.get("/")
async def get_builds():
    return await _collector.get_builds()
