import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role
from app.models.user import User, Role
from app.models.order import Order, OrderItem, Payment, OrderStatus, PaymentStatus
from app.models.product import Coupon

router = APIRouter()


@router.post("")
async def create_order(order_data: dict, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    items_data = order_data.get("items", [])
    if not items_data:
        raise HTTPException(status_code=400, detail="Order must have at least one item")
    shipping_address = order_data.get("shipping_address")
    if not shipping_address:
        raise HTTPException(status_code=400, detail="Shipping address is required")
    order_number = f"NC-{uuid.uuid4().hex[:8].upper()}"
    subtotal = sum(float(item["price"]) * item["quantity"] for item in items_data)
    tax_amount = round(subtotal * 0.18, 2)
    shipping_amount = 0 if subtotal > 1500 else 150
    discount_amount = 0
    coupon_code = order_data.get("coupon_code")
    if coupon_code:
        result = await db.execute(select(Coupon).where(Coupon.code == coupon_code.upper(), Coupon.is_active == True))
        coupon = result.scalar_one_or_none()
        if coupon:
            discount_amount = coupon.discount_value if coupon.discount_type == "FIXED" else round(subtotal * coupon.discount_value / 100, 2)
    total_amount = round(subtotal + tax_amount + shipping_amount - discount_amount, 2)
    order = Order(
        id=str(uuid.uuid4()),
        order_number=order_number,
        customer_id=current_user.id,
        store_id=items_data[0].get("store_id", "default-store-id"),
        subtotal=subtotal,
        tax_amount=tax_amount,
        shipping_amount=shipping_amount,
        discount_amount=discount_amount,
        total_amount=total_amount,
        payment_method=order_data.get("payment_method", "STRIPE"),
        payment_status=PaymentStatus.PAID,
        status=OrderStatus.PROCESSING,
        shipping_address=shipping_address,
        billing_address=order_data.get("billing_address", shipping_address),
    )
    db.add(order)
    for item in items_data:
        db.add(OrderItem(
            id=str(uuid.uuid4()),
            order_id=order.id,
            product_id=item["product_id"],
            name=item["name"],
            sku=item.get("sku", ""),
            price=float(item["price"]),
            quantity=item["quantity"],
        ))
    db.add(Payment(
        id=str(uuid.uuid4()),
        order_id=order.id,
        payment_id=f"pay_{uuid.uuid4().hex}",
        amount=total_amount,
        status=PaymentStatus.PAID,
        gateway=order_data.get("payment_method", "STRIPE"),
    ))
    await db.commit()
    return {"status": "success", "order": {"id": order.id, "order_number": order_number, "total": total_amount, "status": "PROCESSING"}}


@router.get("")
async def get_orders(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(
        select(Order).options(selectinload(Order.items)).where(Order.customer_id == current_user.id).order_by(Order.created_at.desc())
    )
    orders = result.scalars().all()
    return {"orders": [{
        "id": o.id, "order_number": o.order_number, "status": o.status.value,
        "total": o.total_amount, "payment_status": o.payment_status.value,
        "items": [{"name": i.name, "price": i.price, "quantity": i.quantity} for i in o.items],
        "created_at": str(o.created_at),
    } for o in orders]}


@router.get("/{order_id}")
async def get_order(order_id: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(
        select(Order).options(selectinload(Order.items), selectinload(Order.payments)).where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.customer_id != current_user.id and current_user.role not in [Role.ADMIN, Role.SUPERADMIN]:
        raise HTTPException(status_code=403, detail="Not authorized")
    return {"order": {
        "id": order.id, "order_number": order.order_number, "status": order.status.value,
        "payment_status": order.payment_status.value, "payment_method": order.payment_method,
        "subtotal": order.subtotal, "tax": order.tax_amount, "shipping": order.shipping_amount,
        "discount": order.discount_amount, "total": order.total_amount,
        "shipping_address": order.shipping_address,
        "items": [{"name": i.name, "price": i.price, "quantity": i.quantity, "sku": i.sku} for i in order.items],
        "payments": [{"id": p.payment_id, "gateway": p.gateway, "status": p.status.value, "amount": p.amount} for p in order.payments],
        "tracking_number": order.tracking_number, "carrier": order.carrier,
        "created_at": str(order.created_at),
    }}
