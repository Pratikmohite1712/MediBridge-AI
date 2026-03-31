from sqlalchemy import Column, String, Enum, DateTime
from sqlalchemy import Uuid
from sqlalchemy.sql import func
import uuid
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    phone = Column(String)
    role = Column(Enum("patient", "doctor", name="user_role"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
