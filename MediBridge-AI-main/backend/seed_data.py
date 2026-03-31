"""Run this script to seed the database with demo data."""
from database import SessionLocal, engine, Base
from models import *
from utils.hashing import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# Create demo patient
patient_user = User(name="Anita Devi", email="patient@demo.com", password_hash=hash_password("password123"), phone="+91 98765 43210", role="patient")
db.add(patient_user)
db.flush()
db.add(Patient(user_id=patient_user.id, age=32, village="Chandpur Village, Maharashtra"))

# Create demo doctor
doctor_user = User(name="Dr. Rajesh Kumar", email="doctor@demo.com", password_hash=hash_password("password123"), phone="+91 98765 43211", role="doctor")
db.add(doctor_user)
db.flush()
db.add(Doctor(user_id=doctor_user.id, specialization="General Medicine", clinic_name="Rural Health Center", registration_number="MH-12345", years_experience=10, verified_status=True))

# Emergency contacts
for h in [
    EmergencyContact(hospital_name="District General Hospital", phone_number="108", location="District HQ", distance=12.5),
    EmergencyContact(hospital_name="PHC Chandpur", phone_number="+91 7890 123456", location="Chandpur", distance=3.2),
    EmergencyContact(hospital_name="Rural Health Center", phone_number="+91 9876 543210", location="Nearby Village", distance=5.8),
]:
    db.add(h)

# Medicines
for m in [
    Medicine(medicine_name="Paracetamol", pharmacy_name="Village Pharmacy", availability=True, price=25.0, distance=2.5),
    Medicine(medicine_name="Amoxicillin", pharmacy_name="District Pharmacy", availability=True, price=80.0, distance=8.0),
    Medicine(medicine_name="ORS Packets", pharmacy_name="Village Pharmacy", availability=True, price=15.0, distance=2.5),
    Medicine(medicine_name="Metformin", pharmacy_name="City Medical Store", availability=True, price=45.0, distance=15.0),
]:
    db.add(m)

db.commit()
db.close()
print("✅ Demo data seeded successfully!")
print("   Patient login: patient@demo.com / password123")
print("   Doctor login:  doctor@demo.com / password123")
