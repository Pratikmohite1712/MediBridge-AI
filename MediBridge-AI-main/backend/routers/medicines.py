from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models.medicine import Medicine
from schemas.medicine import MedicineOut, DemandPrediction
import random

router = APIRouter(prefix="/medicines", tags=["Medicines"])


@router.get("/search", response_model=list[MedicineOut])
def search_medicines(name: str = Query(...), db: Session = Depends(get_db)):
    results = db.query(Medicine).filter(Medicine.medicine_name.ilike(f"%{name}%")).all()
    if not results:
        # Return demo data for hackathon
        return [
            MedicineOut(id="00000000-0000-0000-0000-000000000001", medicine_name=name.title(), pharmacy_name="Village Pharmacy", availability=True, price=45.0, distance=2.5),
            MedicineOut(id="00000000-0000-0000-0000-000000000002", medicine_name=name.title(), pharmacy_name="District Hospital Pharmacy", availability=True, price=38.0, distance=8.0),
        ]
    return results


@router.get("/demand-prediction", response_model=list[DemandPrediction])
def demand_prediction():
    medicines = ["Paracetamol", "Amoxicillin", "ORS Packets", "Metformin", "Cetirizine", "Ibuprofen"]
    return [
        DemandPrediction(
            medicine_name=m,
            current_demand=random.randint(50, 200),
            predicted_demand=random.randint(60, 250),
            trend=random.choice(["rising", "stable", "falling"]),
        )
        for m in medicines
    ]
