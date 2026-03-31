from sqlalchemy import Column, String, Enum, DateTime, ForeignKey, Text
from sqlalchemy import Uuid
from sqlalchemy.sql import func
import uuid
from database import Base


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(Uuid(as_uuid=True), ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Uuid(as_uuid=True), ForeignKey("doctors.id"), nullable=False)
    appointment_time = Column(DateTime(timezone=True), nullable=False)
    consultation_type = Column(String(50), nullable=False)
    status = Column(String(50), default="pending")
    symptoms = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
