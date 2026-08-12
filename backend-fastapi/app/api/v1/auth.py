import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel, EmailStr

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.core.dependencies import get_current_user
from app.models.user import User, Profile, Role

router = APIRouter()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: str = None
    role: str = "CUSTOMER"


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict


@router.post("/login")
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == req.email))
    user = result.scalar_one_or_none()
    if not user or not user.password or not verify_password(req.password, user.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is deactivated")
    token = create_access_token({"sub": user.id, "role": user.role.value})
    refresh = create_refresh_token({"sub": user.id})
    return TokenResponse(access_token=token, refresh_token=refresh, user={
        "id": user.id, "email": user.email, "role": user.role.value
    })


@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(req: SignupRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == req.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    user_id = str(uuid.uuid4())
    user = User(
        id=user_id,
        email=req.email,
        password=hash_password(req.password),
        phone=req.phone,
        role=Role(req.role.upper()) if req.role.upper() in [r.value for r in Role] else Role.CUSTOMER,
    )
    db.add(user)
    profile = Profile(
        id=str(uuid.uuid4()),
        user_id=user_id,
        first_name=req.first_name,
        last_name=req.last_name,
        referral_code=str(uuid.uuid4()),
    )
    db.add(profile)
    await db.commit()
    token = create_access_token({"sub": user.id, "role": user.role.value})
    refresh = create_refresh_token({"sub": user.id})
    return TokenResponse(access_token=token, refresh_token=refresh, user={
        "id": user.id, "email": user.email, "role": user.role.value,
        "first_name": req.first_name, "last_name": req.last_name
    })


@router.post("/google")
async def google_login(token: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == "google-user@example.com"))
    user = result.scalar_one_or_none()
    if not user:
        user_id = str(uuid.uuid4())
        user = User(id=user_id, email="google-user@example.com", role=Role.CUSTOMER, is_email_verified=True)
        db.add(user)
        profile = Profile(id=str(uuid.uuid4()), user_id=user_id, first_name="Google", last_name="User", referral_code=str(uuid.uuid4()))
        db.add(profile)
        await db.commit()
    token = create_access_token({"sub": user.id, "role": user.role.value})
    return TokenResponse(access_token=token, refresh_token=create_refresh_token({"sub": user.id}), user={"id": user.id, "email": user.email})


@router.post("/refresh")
async def refresh_token(refresh_token: str, db: AsyncSession = Depends(get_db)):
    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    user_id = payload.get("sub")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    token = create_access_token({"sub": user.id, "role": user.role.value})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role.value,
        "is_email_verified": current_user.is_email_verified,
        "is_2fa_enabled": current_user.is_2fa_enabled,
    }
