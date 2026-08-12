import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.cart import Wishlist

router = APIRouter()


@router.get("")
async def get_wishlist(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(Wishlist).where(Wishlist.user_id == current_user.id))
    items = result.scalars().all()
    return {"items": [{"id": w.id, "product_id": w.product_id, "product_variant_id": w.product_variant_id} for w in items]}


@router.post("/toggle")
async def toggle_wishlist(data: dict, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    product_id = data["product_id"]
    result = await db.execute(
        select(Wishlist).where(Wishlist.user_id == current_user.id, Wishlist.product_id == product_id)
    )
    existing = result.scalar_one_or_none()
    if existing:
        await db.delete(existing)
        await db.commit()
        return {"status": "success", "wishlisted": False}
    db.add(Wishlist(id=str(uuid.uuid4()), user_id=current_user.id, product_id=product_id))
    await db.commit()
    return {"status": "success", "wishlisted": True}
