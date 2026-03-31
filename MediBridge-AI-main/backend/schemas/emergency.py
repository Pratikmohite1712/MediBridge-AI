from pydantic import BaseModel
from typing import Optional
from uuid import UUID


class EmergencyContactOut(BaseModel):
    id: UUID
    hospital_name: str
    phone_number: str
    location: Optional[str]
    distance: Optional[float]

    class Config:
        from_attributes = True


class AmbulanceCallRequest(BaseModel):
    location: str
    description: Optional[str] = None
