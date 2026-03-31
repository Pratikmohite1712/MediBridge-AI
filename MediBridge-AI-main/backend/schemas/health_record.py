from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime


class HealthRecordCreate(BaseModel):
    patient_id: UUID
    record_type: str  # consultation, prescription, report
    description: Optional[str] = None
    file_url: Optional[str] = None


class HealthRecordOut(BaseModel):
    id: UUID
    patient_id: UUID
    doctor_id: Optional[UUID]
    record_type: str
    description: Optional[str]
    file_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
