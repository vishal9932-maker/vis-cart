import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.cart import Notification

router = APIRouter()


@router.get("")
async def get_notifications(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(
        select(Notification).where(Notification.user_id == current_user.id).order_by(Notification.created_at.desc()).limit(50)
    )
    notifications = result.scalars().all()
    unread = sum(1 for n in notifications if not n.is_read)
    return {"notifications": [{
        "id": n.id, "title": n.title, "message": n.message,
        "type": n.type, "is_read": n.is_read, "created_at": str(n.created_at),
    } for n in notifications], "unread_count": unread}


@router.post("")
async def create_notification(data: dict, db: AsyncSession = Depends(get_db)):
    notification = Notification(
        id=str(uuid.uuid4()),
        user_id=data["user_id"],
        title=data["title"],
        message=data["message"],
        type=data.get("type", "SYSTEM"),
    )
    db.add(notification)
    await db.commit()
    return {"status": "success", "notification_id": notification.id}


@router.patch("/mark-all-read")
async def mark_all_read(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    await db.execute(
        update(Notification).where(Notification.user_id == current_user.id, Notification.is_read == False).values(is_read=True)
    )
    await db.commit()
    return {"status": "success"}


@router.delete("/{notification_id}")
async def delete_notification(notification_id: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    await db.execute(
        delete(Notification).where(Notification.id == notification_id, Notification.user_id == current_user.id)
    )
    await db.commit()
    return {"status": "success"}
