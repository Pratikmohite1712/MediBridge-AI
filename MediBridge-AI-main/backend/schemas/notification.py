from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime


class NotificationCreate(BaseModel):
    user_id: UUID
    title: str
    message: str


class NotificationOut(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    message: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
