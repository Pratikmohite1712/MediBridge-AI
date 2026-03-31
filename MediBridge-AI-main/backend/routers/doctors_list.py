from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.doctor import Doctor
from models.user import User

router = APIRouter(prefix="/doctors", tags=["Doctors"])


@router.get("/")
def list_doctors(db: Session = Depends(get_db)):
    doctors = db.query(Doctor, User).join(User, Doctor.user_id == User.id).all()
    demo_doctors = [
        {"id": "1", "name": "Dr. Priya Sharma", "specialization": "General Medicine", "years_experience": 8, "fee": 200, "registration_number": "MH-12345", "verified": True, "status": "available"},
        {"id": "2", "name": "Dr. Anil Patil", "specialization": "Pediatrics", "years_experience": 12, "fee": 300, "registration_number": "MH-67890", "verified": True, "status": "available"},
        {"id": "3", "name": "Dr. Kavita Desai", "specialization": "Dermatology", "years_experience": 5, "fee": 250, "registration_number": "MH-11111", "verified": True, "status": "busy"},
    ]
    
    db_doctors = [
        {
            "id": str(d.id),
            "name": u.name,
            "specialization": d.specialization,
            "years_experience": d.years_experience,
            "fee": 200,
            "registration_number": d.registration_number,
            "verified": d.verified_status,
            "status": "available",
        }
        for d, u in doctors
    ]
    
    return db_doctors + demo_doctors
