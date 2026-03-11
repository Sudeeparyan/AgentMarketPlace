from fastapi import APIRouter, Depends
from app.core.security import get_current_user_id
from app.db.memory import db

router = APIRouter()


@router.get("")
def get_notifications(user_id: str = Depends(get_current_user_id)):
    return db.find_all(db.notifications, "user_id", user_id)


@router.patch("/{notif_id}/read")
def mark_read(notif_id: str, user_id: str = Depends(get_current_user_id)):
    notif = db.find(db.notifications, "id", notif_id)
    if notif and notif["user_id"] == user_id:
        notif["is_read"] = True
    return notif


@router.patch("/read-all")
def mark_all_read(user_id: str = Depends(get_current_user_id)):
    for n in db.notifications:
        if n["user_id"] == user_id:
            n["is_read"] = True
    return {"message": "All notifications marked as read"}
