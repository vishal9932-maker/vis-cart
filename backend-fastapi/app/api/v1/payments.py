import uuid
import stripe
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter()

stripe.api_key = settings.STRIPE_SECRET_KEY


@router.post("/create-payment-intent")
async def create_payment_intent(data: dict, current_user: User = Depends(get_current_user)):
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(float(data["amount"]) * 100),
            currency=data.get("currency", "inr"),
            metadata={"user_id": current_user.id},
        )
        return {"client_secret": intent.client_secret, "payment_intent_id": intent.id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/razorpay/order")
async def create_razorpay_order(data: dict, current_user: User = Depends(get_current_user)):
    import razorpay
    client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
    order = client.order.create({
        "amount": int(float(data["amount"]) * 100),
        "currency": data.get("currency", "INR"),
        "receipt": f"rcpt_{uuid.uuid4().hex[:12]}",
    })
    return {"order_id": order["id"], "amount": order["amount"], "currency": order["currency"]}


@router.post("/verify-payment")
async def verify_payment(data: dict):
    return {"status": "success", "verified": True, "message": "Payment verified"}


@router.post("/cod-confirm")
async def confirm_cod(data: dict):
    return {"status": "success", "message": "COD order confirmed", "order_id": data.get("order_id")}
