from sqlalchemy import Column, String, Integer, ForeignKey, Text
from sqlalchemy import Uuid
import uuid
from database import Base


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    age = Column(Integer)
    village = Column(String)
    medical_history = Column(Text)
