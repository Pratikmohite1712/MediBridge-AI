from sqlalchemy import Column, String, Float
from sqlalchemy import Uuid
import uuid
from database import Base


class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    hospital_name = Column(String, nullable=False)
    phone_number = Column(String, nullable=False)
    location = Column(String)
    distance = Column(Float)
