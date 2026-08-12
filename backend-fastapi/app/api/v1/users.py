from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter()


@router.get("/profile")
async def get_profile(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role.value,
        "is_email_verified": current_user.is_email_verified,
        "is_2fa_enabled": current_user.is_2fa_enabled,
        "created_at": str(current_user.created_at),
    }


@router.get("/addresses")
async def get_addresses(current_user: User = Depends(get_current_user)):
    addresses = current_user.addresses
    return {"addresses": [{
        "id": a.id, "title": a.title, "street": a.street, "city": a.city,
        "state": a.state, "postal_code": a.postal_code, "country": a.country,
        "is_default": a.is_default,
    } for a in addresses]}


@router.get("/wallet")
async def get_wallet(current_user: User = Depends(get_current_user)):
    profile = current_user.profile
    return {
        "wallet_balance": profile.wallet_balance if profile else 0,
        "loyalty_points": profile.loyalty_points if profile else 0,
        "referral_code": profile.referral_code if profile else None,
    }
