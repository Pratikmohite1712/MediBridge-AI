from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.patient import Patient
from models.appointment import Appointment
from models.health_record import HealthRecord
from models.notification import Notification
from auth.dependencies import require_role
from ai.symptom_analyzer import analyze_symptoms
from schemas.ai import SymptomInput, SymptomResult

router = APIRouter(prefix="/patient", tags=["Patient"])


@router.get("/dashboard")
def patient_dashboard(user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        return {"upcoming_appointments": [], "health_alerts": [], "recent_prescriptions": []}

    upcoming = db.query(Appointment).filter(
        Appointment.patient_id == patient.id, Appointment.status == "scheduled"
    ).order_by(Appointment.appointment_time).limit(5).all()

    prescriptions = db.query(HealthRecord).filter(
        HealthRecord.patient_id == patient.id, HealthRecord.record_type == "prescription"
    ).order_by(HealthRecord.created_at.desc()).limit(5).all()

    return {
        "patient_name": user.name,
        "upcoming_appointments": [{"id": str(a.id), "time": str(a.appointment_time), "type": a.consultation_type, "status": a.status} for a in upcoming],
        "health_alerts": [{"type": "reminder", "message": "Time for your regular checkup"}],
        "recent_prescriptions": [{"id": str(r.id), "description": r.description, "date": str(r.created_at)} for r in prescriptions],
    }


@router.get("/appointments")
def patient_appointments(user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        return []
    appts = db.query(Appointment).filter(Appointment.patient_id == patient.id).order_by(Appointment.appointment_time.desc()).all()
    return [{"id": str(a.id), "time": str(a.appointment_time), "type": a.consultation_type, "status": a.status, "symptoms": a.symptoms} for a in appts]


@router.get("/records")
def patient_records(user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        return []
    records = db.query(HealthRecord).filter(HealthRecord.patient_id == patient.id).order_by(HealthRecord.created_at.desc()).all()
    return [{"id": str(r.id), "type": r.record_type, "description": r.description, "file_url": r.file_url, "date": str(r.created_at)} for r in records]


@router.get("/notifications")
def patient_notifications(user: User = Depends(require_role("patient")), db: Session = Depends(get_db)):
    notifs = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(20).all()
    return [{"id": str(n.id), "title": n.title, "message": n.message, "status": n.status, "date": str(n.created_at)} for n in notifs]


@router.post("/symptoms", response_model=SymptomResult)
def check_symptoms(data: SymptomInput, user: User = Depends(require_role("patient"))):
    return analyze_symptoms(data.symptoms)
