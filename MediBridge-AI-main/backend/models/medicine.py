from sqlalchemy import Column, String, Boolean, Float, DateTime
from sqlalchemy import Uuid
from sqlalchemy.sql import func
import uuid
from database import Base


class Medicine(Base):
    __tablename__ = "medicines"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    medicine_name = Column(String, nullable=False, index=True)
    pharmacy_name = Column(String)
    availability = Column(Boolean, default=True)
    price = Column(Float)
    distance = Column(Float)
    last_updated = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
