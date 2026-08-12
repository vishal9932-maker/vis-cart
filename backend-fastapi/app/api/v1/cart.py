import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.product import Product
from app.models.cart import Cart, CartItem

router = APIRouter()


@router.get("")
async def get_cart(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(
        select(Cart).options(
            selectinload(Cart.items).selectinload(CartItem.product)
        ).where(Cart.user_id == current_user.id)
    )
    cart = result.scalar_one_or_none()
    if not cart:
        cart = Cart(id=str(uuid.uuid4()), user_id=current_user.id)
        db.add(cart)
        await db.commit()
    items = []
    for item in cart.items:
        items.append({
            "id": item.id,
            "product_id": item.product_id,
            "product": {"name": item.product.name, "price": item.product.price} if item.product else None,
            "quantity": item.quantity,
        })
    return {"cart": {"id": cart.id, "items": items}}


@router.post("/items")
async def add_to_cart(
    item_data: dict,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Cart).where(Cart.user_id == current_user.id))
    cart = result.scalar_one_or_none()
    if not cart:
        cart = Cart(id=str(uuid.uuid4()), user_id=current_user.id)
        db.add(cart)
        await db.flush()
    ex_result = await db.execute(
        select(CartItem).where(
            CartItem.cart_id == cart.id,
            CartItem.product_id == item_data["product_id"],
            CartItem.product_variant_id == item_data.get("variant_id"),
        )
    )
    existing = ex_result.scalar_one_or_none()
    if existing:
        existing.quantity += item_data.get("quantity", 1)
    else:
        db.add(CartItem(
            id=str(uuid.uuid4()),
            cart_id=cart.id,
            product_id=item_data["product_id"],
            product_variant_id=item_data.get("variant_id"),
            quantity=item_data.get("quantity", 1),
        ))
    await db.commit()
    return {"status": "success", "message": "Item added to cart"}


@router.delete("/items/{product_id}")
async def remove_from_cart(
    product_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Cart).where(Cart.user_id == current_user.id))
    cart = result.scalar_one_or_none()
    if cart:
        await db.execute(
            select(CartItem).where(CartItem.cart_id == cart.id, CartItem.product_id == product_id)
        )
    await db.commit()
    return {"status": "success", "message": "Item removed from cart"}
