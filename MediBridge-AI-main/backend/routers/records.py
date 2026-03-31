from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.health_record import HealthRecord
from auth.dependencies import get_current_user
from uuid import UUID
import os, uuid as uuid_mod
from config.settings import UPLOAD_DIR

router = APIRouter(prefix="/records", tags=["Health Records"])


@router.post("/upload")
def upload_record(
    patient_id: str = Form(...),
    record_type: str = Form(...),
    title: str = Form(None),
    description: str = Form(None),
    file: UploadFile = File(None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    file_url = None
    if file:
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        ext = os.path.splitext(file.filename)[1]
        filename = f"{uuid_mod.uuid4()}{ext}"
        path = os.path.join(UPLOAD_DIR, filename)
        with open(path, "wb") as f:
            f.write(file.file.read())
        file_url = f"/uploads/{filename}"

    record = HealthRecord(
        patient_id=UUID(patient_id),
        doctor_id=None,
        record_type=record_type,
        title=title,
        description=description,
        file_url=file_url,
    )
    db.add(record)
    db.commit()
    return {"message": "Record uploaded", "id": str(record.id)}


from pydantic import BaseModel
from typing import Optional

class AddRecordRequest(BaseModel):
    patient_id: str
    type: str
    title: Optional[str] = None
    description: Optional[str] = None

@router.post("/add")
def add_record(
    data: AddRecordRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = HealthRecord(
        patient_id=UUID(data.patient_id),
        doctor_id=user.id if user.role == "doctor" else None,
        record_type=data.type,
        title=data.title,
        description=data.description,
    )
    db.add(record)
    db.commit()
    return {"message": "Record added", "id": str(record.id)}


@router.get("/patient/{patient_id}")
def get_records(patient_id: UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    records = db.query(HealthRecord).filter(HealthRecord.patient_id == patient_id).order_by(HealthRecord.created_at.desc()).all()
    return [{"id": str(r.id), "type": r.record_type, "title": r.title, "description": r.description, "file_url": r.file_url, "date": str(r.created_at)} for r in records]
