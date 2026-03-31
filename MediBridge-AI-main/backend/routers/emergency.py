from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.emergency_contact import EmergencyContact
from schemas.emergency import AmbulanceCallRequest
from datetime import datetime, timezone
import requests

router = APIRouter(prefix="/emergency", tags=["Emergency"])


@router.get("/hospitals")
def get_hospitals(db: Session = Depends(get_db)):
    hospitals = db.query(EmergencyContact).order_by(EmergencyContact.distance).all()
    if not hospitals:
        # Demo data
        return [
            {"hospital_name": "District General Hospital", "phone_number": "108", "location": "District HQ", "distance": 12.5},
            {"hospital_name": "PHC Chandpur", "phone_number": "+91 7890 123456", "location": "Chandpur", "distance": 3.2},
            {"hospital_name": "Rural Health Center", "phone_number": "+91 9876 543210", "location": "Nearby Village", "distance": 5.8},
        ]
    return [{"hospital_name": h.hospital_name, "phone_number": h.phone_number, "location": h.location, "distance": h.distance} for h in hospitals]

@router.get("/hospitals/nearby")
def get_nearby_hospitals(lat: float, lng: float):
    url = f"https://nominatim.openstreetmap.org/search?format=json&q=hospital&limit=10&lat={lat}&lon={lng}"
    response = requests.get(url)
    data = response.json()
    return data


@router.post("/ambulance-call")
def call_ambulance(data: AmbulanceCallRequest):
    # Log the emergency request (in production, trigger actual alert)
    return {
        "message": "Ambulance request logged",
        "location": data.location,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "emergency_number": "108",
    }
