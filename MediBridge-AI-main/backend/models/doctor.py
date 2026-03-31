from sqlalchemy import Column, String, Integer, Boolean, ForeignKey
from sqlalchemy import Uuid
import uuid
from database import Base


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    specialization = Column(String)
    clinic_name = Column(String)
    registration_number = Column(String, unique=True)
    years_experience = Column(Integer, default=0)
    verified_status = Column(Boolean, default=False)
    license_document_url = Column(String)
