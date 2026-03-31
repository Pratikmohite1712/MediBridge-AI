from pydantic import BaseModel
from typing import Optional
from uuid import UUID


class MedicineOut(BaseModel):
    id: UUID
    medicine_name: str
    pharmacy_name: Optional[str]
    availability: bool
    price: Optional[float]
    distance: Optional[float]

    class Config:
        from_attributes = True


class DemandPrediction(BaseModel):
    medicine_name: str
    current_demand: int
    predicted_demand: int
    trend: str  # "rising", "stable", "falling"
