from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.patient import Patient
from models.doctor import Doctor
from schemas.user import PatientSignup, DoctorSignup, LoginRequest, TokenResponse
from utils.hashing import hash_password, verify_password
from auth.jwt_handler import create_access_token
import os, uuid
from config.settings import UPLOAD_DIR

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup/patient", response_model=TokenResponse)
def signup_patient(data: PatientSignup, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(name=data.name, email=data.email, password_hash=hash_password(data.password), phone=data.phone, role="patient")
    db.add(user)
    db.flush()

    patient = Patient(user_id=user.id, age=data.age, village=data.village)
    db.add(patient)
    db.commit()

    token = create_access_token({"sub": str(user.id), "role": "patient"})
    return TokenResponse(access_token=token, role="patient", user_id=str(user.id), name=user.name)


@router.post("/signup/doctor", response_model=TokenResponse)
def signup_doctor(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    phone: str = Form(None),
    specialization: str = Form(None),
    clinic_name: str = Form(None),
    registration_number: str = Form(...),
    years_experience: int = Form(0),
    license_file: UploadFile = File(None),
    db: Session = Depends(get_db),
):
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    license_url = None
    if license_file:
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        ext = os.path.splitext(license_file.filename)[1]
        filename = f"{uuid.uuid4()}{ext}"
        path = os.path.join(UPLOAD_DIR, filename)
        with open(path, "wb") as f:
            f.write(license_file.file.read())
        license_url = f"/uploads/{filename}"

    user = User(name=name, email=email, password_hash=hash_password(password), phone=phone, role="doctor")
    db.add(user)
    db.flush()

    doctor = Doctor(
        user_id=user.id,
        specialization=specialization,
        clinic_name=clinic_name,
        registration_number=registration_number,
        years_experience=years_experience,
        verified_status=bool(license_url),
        license_document_url=license_url,
    )
    db.add(doctor)
    db.commit()

    token = create_access_token({"sub": str(user.id), "role": "doctor"})
    return TokenResponse(access_token=token, role="doctor", user_id=str(user.id), name=user.name)


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email, User.role == data.role).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(access_token=token, role=user.role, user_id=str(user.id), name=user.name)


@router.post("/logout")
def logout():
    return {"message": "Logged out successfully"}
