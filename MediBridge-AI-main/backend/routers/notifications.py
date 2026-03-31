from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.notification import Notification
from auth.dependencies import get_current_user
from schemas.notification import NotificationCreate

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/")
def get_notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    notifs = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(30).all()
    return [{"id": str(n.id), "title": n.title, "message": n.message, "status": n.status, "date": str(n.created_at)} for n in notifs]


@router.post("/send")
def send_notification(data: NotificationCreate, db: Session = Depends(get_db)):
    notif = Notification(user_id=data.user_id, title=data.title, message=data.message)
    db.add(notif)
    db.commit()
    return {"message": "Notification sent", "id": str(notif.id)}
