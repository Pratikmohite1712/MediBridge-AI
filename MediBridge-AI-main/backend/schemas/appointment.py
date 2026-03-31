from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime


class AppointmentCreate(BaseModel):
    doctor_id: UUID
    appointment_time: datetime
    consultation_type: str  # video, audio, chat
    symptoms: Optional[str] = None


class AppointmentOut(BaseModel):
    id: UUID
    patient_id: UUID
    doctor_id: UUID
    appointment_time: datetime
    consultation_type: str
    status: str
    symptoms: Optional[str]
    created_at: datetime
    doctor_name: Optional[str] = None
    patient_name: Optional[str] = None

    class Config:
        from_attributes = True
