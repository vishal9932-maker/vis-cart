from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.dependencies import require_role
from app.models.user import User, Role
from app.models.product import Product, Store
from app.models.order import Order, PaymentStatus

router = APIRouter(dependencies=[Depends(require_role(Role.SELLER))])


@router.get("/dashboard")
async def seller_dashboard(current_user: User = Depends(require_role(Role.SELLER)), db: AsyncSession = Depends(get_db)):
    store_result = await db.execute(select(Store).where(Store.owner_id == current_user.id))
    store = store_result.scalar_one_or_none()
    if not store:
        raise HTTPException(status_code=400, detail="No store found")
    total_products = (await db.execute(select(func.count(Product.id)).where(Product.store_id == store.id))).scalar() or 0
    total_orders = (await db.execute(select(func.count(Order.id)).where(Order.store_id == store.id))).scalar() or 0
    total_revenue = (await db.execute(
        select(func.coalesce(func.sum(Order.total_amount), 0)).where(Order.store_id == store.id, Order.payment_status == PaymentStatus.PAID)
    )).scalar() or 0
    return {
        "store": {"id": store.id, "name": store.name, "slug": store.slug, "rating": store.rating, "is_verified": store.is_verified},
        "stats": {"total_products": total_products, "total_orders": total_orders, "total_revenue": float(total_revenue)},
    }


@router.get("/products")
async def get_seller_products(current_user: User = Depends(require_role(Role.SELLER)), db: AsyncSession = Depends(get_db)):
    store_result = await db.execute(select(Store).where(Store.owner_id == current_user.id))
    store = store_result.scalar_one_or_none()
    if not store:
        return {"products": []}
    result = await db.execute(select(Product).where(Product.store_id == store.id).order_by(Product.created_at.desc()))
    products = result.scalars().all()
    return {"products": [{"id": p.id, "name": p.name, "price": p.price, "stock": p.stock, "is_active": p.is_active, "is_approved": p.is_approved} for p in products]}


@router.get("/earnings")
async def seller_earnings(current_user: User = Depends(require_role(Role.SELLER)), db: AsyncSession = Depends(get_db)):
    store_result = await db.execute(select(Store).where(Store.owner_id == current_user.id))
    store = store_result.scalar_one_or_none()
    if not store:
        return {"total_earnings": 0, "pending": 0, "paid": 0}
    paid = (await db.execute(
        select(func.coalesce(func.sum(Order.total_amount), 0)).where(Order.store_id == store.id, Order.payment_status == PaymentStatus.PAID)
    )).scalar() or 0
    return {"total_earnings": float(paid), "pending": 0, "paid": float(paid)}
