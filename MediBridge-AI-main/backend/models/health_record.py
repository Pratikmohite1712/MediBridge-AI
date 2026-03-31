from sqlalchemy import Column, String, Enum, DateTime, ForeignKey, Text
from sqlalchemy import Uuid
from sqlalchemy.sql import func
import uuid
from database import Base


class HealthRecord(Base):
    __tablename__ = "health_records"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(Uuid(as_uuid=True), ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Uuid(as_uuid=True), ForeignKey("doctors.id"))
    record_type = Column(Enum("Consultation", "Prescription", "Report", "consultation", "prescription", "report", name="record_type"), nullable=False)
    title = Column(String)
    description = Column(Text)
    file_url = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
