from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.patient import Patient
from models.appointment import Appointment
from auth.dependencies import get_current_user
from schemas.appointment import AppointmentCreate
from models.doctor import Doctor
from models.notification import Notification
from routers.websockets import appointment_manager
from uuid import UUID
import json

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.post("/book")
def book_appointment(data: AppointmentCreate, bg_tasks: BackgroundTasks, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        raise HTTPException(status_code=400, detail="Patient profile not found")

    doctor = db.query(Doctor).filter(Doctor.id == data.doctor_id).first()

    appt = Appointment(
        patient_id=patient.id,
        doctor_id=data.doctor_id,
        appointment_time=data.appointment_time,
        consultation_type=data.consultation_type,
        status="pending",
        symptoms=data.symptoms,
    )
    db.add(appt)
    db.commit()
    
    if doctor:
        bg_tasks.add_task(appointment_manager.send_to_user, json.dumps({'type': 'NEW_APPOINTMENT', 'id': str(appt.id)}), str(doctor.user_id))

    return {"message": "Appointment created", "id": str(appt.id)}


@router.get("/upcoming")
def upcoming_appointments(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        return []
    appts = db.query(Appointment).filter(Appointment.patient_id == patient.id, Appointment.status.in_(["pending", "approved", "scheduled"])).order_by(Appointment.appointment_time).all()
    
    result = []
    for a in appts:
        doc = db.query(Doctor).filter(Doctor.id == a.doctor_id).first()
        doc_user = db.query(User).filter(User.id == doc.user_id).first() if doc else None
        doc_name = doc_user.name if doc_user else "Unknown Doctor"
        spec = doc.specialization if doc else "General"
        date_str = a.appointment_time.strftime("%A, %b %d %I:%M %p") if a.appointment_time else "TBD"
        
        result.append({
            "id": str(a.id),
            "doctor": doc_name,
            "spec": spec,
            "date": date_str,
            "time": str(a.appointment_time),
            "type": a.consultation_type.capitalize() if a.consultation_type else "Video",
            "status": a.status
        })
    return result


@router.get("/history")
def appointment_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        return []
    appts = db.query(Appointment).filter(Appointment.patient_id == patient.id, Appointment.status.in_(["completed", "cancelled"])).order_by(Appointment.appointment_time.desc()).all()
    
    result = []
    for a in appts:
        doc = db.query(Doctor).filter(Doctor.id == a.doctor_id).first()
        doc_user = db.query(User).filter(User.id == doc.user_id).first() if doc else None
        doc_name = doc_user.name if doc_user else "Unknown Doctor"
        spec = doc.specialization if doc else "General"
        date_str = a.appointment_time.strftime("%A, %b %d %I:%M %p") if a.appointment_time else "TBD"
        
        result.append({
            "id": str(a.id),
            "doctor": doc_name,
            "spec": spec,
            "date": date_str,
            "time": str(a.appointment_time),
            "type": a.consultation_type.capitalize() if a.consultation_type else "Video",
            "status": a.status
        })
    return result


@router.put("/cancel/{appointment_id}")
def cancel_appointment(appointment_id: UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    appt.status = "cancelled"
    db.commit()
    return {"message": "Appointment cancelled"}


@router.put("/{appointment_id}/approve")
def approve_appointment(appointment_id: UUID, bg_tasks: BackgroundTasks, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    appt.status = "approved"
    
    # Create notification for patient
    doctor = db.query(User).filter(User.id == db.query(Doctor).filter(Doctor.id == appt.doctor_id).first().user_id).first()
    patient = db.query(Patient).filter(Patient.id == appt.patient_id).first()
    
    notification = Notification(
        user_id=patient.user_id,
        title="Appointment Confirmed",
        message=f"Dr. {doctor.name} approved your appointment." if doctor else "Your doctor approved your appointment.",
        status="unread"
    )
    db.add(notification)
    db.commit()
    
    bg_tasks.add_task(appointment_manager.send_to_user, json.dumps({'type': 'APPOINTMENT_APPROVED', 'id': str(appt.id)}), str(patient.user_id))

    return {"message": "Appointment approved"}


@router.put("/{appointment_id}/reject")
def reject_appointment(appointment_id: UUID, bg_tasks: BackgroundTasks, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    appt.status = "rejected"
    db.commit()
    
    patient = db.query(Patient).filter(Patient.id == appt.patient_id).first()
    if patient:
        bg_tasks.add_task(appointment_manager.send_to_user, json.dumps({'type': 'APPOINTMENT_REJECTED', 'id': str(appt.id)}), str(patient.user_id))
    
    return {"message": "Appointment rejected"}


@router.post("/start-consultation/{appointment_id}")
def start_consultation(appointment_id: UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Consultation started", "type": appt.consultation_type, "appointment_id": str(appt.id)}


@router.get("/doctor/{doctor_id}")
def get_doctor_appointments(doctor_id: UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appts = db.query(Appointment).filter(Appointment.doctor_id == doctor_id).order_by(Appointment.appointment_time.desc()).all()
    result = []
    for appt in appts:
        patient = db.query(Patient).filter(Patient.id == appt.patient_id).first()
        p_user = db.query(User).filter(User.id == patient.user_id).first() if patient else None
        p_name = p_user.name if p_user else "Unknown"
        c_type = appt.consultation_type.capitalize() if appt.consultation_type else "Video"
        result.append({
            "id": str(appt.id),
            "name": p_name,
            "symptoms": appt.symptoms or "General Checkup",
            "type": c_type,
            "avatar": p_name[:2].upper(),
            "status": appt.status,
            "time": str(appt.appointment_time),
        })
    return result
