from sqlalchemy import Column, String, Enum, DateTime, ForeignKey, Text
from sqlalchemy import Uuid
from sqlalchemy.sql import func
import uuid
from database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text)
    status = Column(Enum("unread", "read", name="notification_status"), default="unread")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
