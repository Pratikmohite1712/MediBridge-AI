from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func as sqlfunc
from database import get_db
from models.user import User
from models.doctor import Doctor
from models.patient import Patient
from models.appointment import Appointment
from models.health_record import HealthRecord
from auth.dependencies import require_role
from datetime import datetime, timezone
from pydantic import BaseModel
from typing import Optional
from uuid import UUID

router = APIRouter(prefix="/doctor", tags=["Doctor"])


class PrescriptionCreate(BaseModel):
    patient_id: UUID
    description: str
    file_url: Optional[str] = None


class AvailabilityUpdate(BaseModel):
    available: bool


@router.get("/dashboard")
def doctor_dashboard(user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0)
    today_end = datetime.now(timezone.utc).replace(hour=23, minute=59, second=59)

    today_appts = db.query(Appointment).filter(
        Appointment.doctor_id == doctor.id,
        Appointment.appointment_time.between(today_start, today_end),
    ).all()

    waiting = db.query(Appointment).filter(
        Appointment.doctor_id == doctor.id, Appointment.status.in_(["scheduled", "pending", "approved"])
    ).count()

    total = db.query(sqlfunc.count(Appointment.id)).filter(
        Appointment.doctor_id == doctor.id, Appointment.status == "completed"
    ).scalar()

    return {
        "doctor_name": user.name,
        "todays_appointments": [{"id": str(a.id), "time": str(a.appointment_time), "type": a.consultation_type, "symptoms": a.symptoms} for a in today_appts],
        "patients_waiting": waiting,
        "total_consultations": total or 0,
    }


@router.get("/patients-waiting")
def patients_waiting(user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
    if not doctor:
        return []
    
    appts = db.query(Appointment).filter(
        Appointment.doctor_id == doctor.id, 
        Appointment.status.in_(["scheduled", "pending", "approved"])
    ).order_by(Appointment.appointment_time).all()
    
    result = []
    for appt in appts:
        patient = db.query(Patient).filter(Patient.id == appt.patient_id).first()
        if patient:
            p_user = db.query(User).filter(User.id == patient.user_id).first()
            p_name = p_user.name if p_user else "Unknown"
        else:
            p_name = "Unknown"
            
        c_type = appt.consultation_type.capitalize() if appt.consultation_type else "Video"
        result.append({
            "name": p_name,
            "symptoms": appt.symptoms or "General Checkup",
            "type": c_type,
            "avatar": p_name[:2].upper(),
            "appointment_id": str(appt.id),
            "status": appt.status
        })
    return result

@router.get("/appointments")
def doctor_appointments_list(user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
    if not doctor:
        return {"upcoming": [], "past": []}
    
    appts = db.query(Appointment).filter(Appointment.doctor_id == doctor.id).order_by(Appointment.appointment_time.desc()).all()
    
    upcoming = []
    past = []
    
    for a in appts:
        patient = db.query(Patient).filter(Patient.id == a.patient_id).first()
        p_user = db.query(User).filter(User.id == patient.user_id).first() if patient else None
        p_name = p_user.name if p_user else "Unknown Patient"
        
        appt_data = {
            "id": str(a.id),
            "patient_name": p_name,
            "appointment_date": a.appointment_time.strftime("%b %d, %Y") if a.appointment_time else "TBD",
            "appointment_time": a.appointment_time.strftime("%I:%M %p") if a.appointment_time else "TBD",
            "consultation_type": a.consultation_type.capitalize() if a.consultation_type else "Video",
            "status": a.status
        }
        
        if a.status in ["completed", "cancelled"]:
            past.append(appt_data)
        else:
            upcoming.append(appt_data)
            
    # Sort upcoming so earliest is first
    upcoming.reverse()

    return {"upcoming": upcoming, "past": past}


@router.post("/prescription")
def create_prescription(data: PrescriptionCreate, user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
    record = HealthRecord(patient_id=data.patient_id, doctor_id=doctor.id, record_type="prescription", description=data.description, file_url=data.file_url)
    db.add(record)
    db.commit()
    return {"message": "Prescription created", "id": str(record.id)}


@router.get("/patient-records/{patient_id}")
def get_patient_records(patient_id: UUID, user: User = Depends(require_role("doctor")), db: Session = Depends(get_db)):
    records = db.query(HealthRecord).filter(HealthRecord.patient_id == patient_id).order_by(HealthRecord.created_at.desc()).all()
    return [{"id": str(r.id), "type": r.record_type, "description": r.description, "date": str(r.created_at)} for r in records]


@router.post("/update-availability")
def update_availability(data: AvailabilityUpdate, user: User = Depends(require_role("doctor"))):
    # In a full app, store in DB; for demo just acknowledge
    return {"message": f"Availability set to {'available' if data.available else 'unavailable'}"}
