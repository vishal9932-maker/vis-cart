import uuid
from fastapi import APIRouter, Query
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends

from app.core.database import get_db
from app.utils.elasticsearch_client import search_products

router = APIRouter()


@router.get("")
async def search(
    q: str = Query("", min_length=1),
    category: str = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    es_results = await search_products(q, category, page, limit)
    if es_results:
        hits = es_results.get("hits", {}).get("hits", [])
        products = [hit["_source"] for hit in hits]
        return {"results": len(products), "products": products}
    return {"results": 0, "products": [], "message": "Search unavailable or no results"}


@router.get("/suggestions")
async def autocomplete(q: str = Query("", min_length=2)):
    mock_suggestions = [
        "iPhone 15 Pro Max", "MacBook Pro M3", "Sony WH-CH720N",
        "Samsung Galaxy Watch", "AirPods Pro 2", "ASUS ROG Ally",
        "DJI Mini 4 Pro", "Apple iPhone 16", "Samsung S24 Ultra",
    ]
    filtered = [s for s in mock_suggestions if q.lower() in s.lower()]
    return {"suggestions": filtered[:5]}
