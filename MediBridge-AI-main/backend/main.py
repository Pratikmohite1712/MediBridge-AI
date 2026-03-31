from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database import Base, engine
from routers import auth, patient, doctor, appointments, medicines, records, emergency, ai_routes, notifications, settings, doctors_list, websockets
import os
from config.settings import UPLOAD_DIR

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MediBridge AI — Rural TeleHealth API",
    description="Backend API for MediBridge AI Rural TeleHealth System",
    version="1.0.0",
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Register routers
app.include_router(auth.router)
app.include_router(patient.router)
app.include_router(doctor.router)
app.include_router(appointments.router)
app.include_router(medicines.router)
app.include_router(records.router)
app.include_router(emergency.router)
app.include_router(ai_routes.router)
app.include_router(notifications.router)
app.include_router(settings.router)
app.include_router(doctors_list.router)
app.include_router(websockets.router)


@app.get("/")
def root():
    return {"message": "MediBridge AI API is running", "docs": "/docs"}

