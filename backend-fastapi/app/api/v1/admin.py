from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import require_role
from app.models.user import User, Role
from app.models.order import Order, PaymentStatus
from app.models.product import Product, Category, Store

router = APIRouter(dependencies=[Depends(require_role(Role.ADMIN, Role.SUPERADMIN))])


@router.get("/dashboard")
async def admin_dashboard(db: AsyncSession = Depends(get_db)):
    total_users = (await db.execute(select(func.count(User.id)))).scalar() or 0
    total_products = (await db.execute(select(func.count(Product.id)))).scalar() or 0
    total_orders = (await db.execute(select(func.count(Order.id)))).scalar() or 0
    total_revenue = (await db.execute(select(func.coalesce(func.sum(Order.total_amount), 0)).where(Order.payment_status == PaymentStatus.PAID))).scalar() or 0

    recent_orders = await db.execute(
        select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc()).limit(10)
    )

    return {
        "stats": {
            "total_users": total_users,
            "total_products": total_products,
            "total_orders": total_orders,
            "total_revenue": float(total_revenue),
        },
        "recent_orders": [{
            "id": o.id,
            "order_number": o.order_number,
            "status": o.status.value,
            "total": o.total_amount,
            "created_at": str(o.created_at),
        } for o in recent_orders.scalars().all()],
    }


@router.get("/users")
async def get_users(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()
    return {"users": [{"id": u.id, "email": u.email, "role": u.role.value, "is_active": u.is_active, "created_at": str(u.created_at)} for u in users]}


@router.get("/sellers")
async def get_sellers(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.role == Role.SELLER).options(selectinload(User.store)))
    sellers = result.scalars().all()
    return {"sellers": [{"id": s.id, "email": s.email, "store": {"name": s.store.name, "slug": s.store.slug} if s.store else None} for s in sellers]}


@router.patch("/products/{product_id}/approve")
async def approve_product(product_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.is_approved = True
    await db.commit()
    return {"status": "success", "message": "Product approved"}
