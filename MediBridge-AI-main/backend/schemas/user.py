from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime


class PatientSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    age: Optional[int] = None
    village: Optional[str] = None


class DoctorSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    specialization: Optional[str] = None
    clinic_name: Optional[str] = None
    registration_number: str
    years_experience: Optional[int] = 0


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: str  # "patient" or "doctor"


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: str
    name: str


class UserOut(BaseModel):
    id: UUID
    name: str
    email: str
    phone: Optional[str]
    role: str
    created_at: datetime

    class Config:
        from_attributes = True
