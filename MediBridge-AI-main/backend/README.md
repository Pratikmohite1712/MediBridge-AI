# MediBridge AI — Backend API

## Quick Start

### Option 1: Docker (recommended)
```bash
cd backend
docker-compose up --build
```
API runs at **http://localhost:8000** with Swagger docs at **http://localhost:8000/docs**

### Option 2: Local Setup
```bash
# Start PostgreSQL and create database
createdb medibridge

# Install dependencies
cd backend
pip install -r requirements.txt

# Seed demo data
python seed_data.py

# Run server
uvicorn main:app --reload
```

## Demo Credentials
- **Patient**: patient@demo.com / password123
- **Doctor**: doctor@demo.com / password123

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup/patient` | Patient registration |
| POST | `/auth/signup/doctor` | Doctor registration (with license upload) |
| POST | `/auth/login` | Login (returns JWT) |
| GET | `/patient/dashboard` | Patient dashboard data |
| GET | `/doctor/dashboard` | Doctor dashboard data |
| POST | `/ai/symptom-checker` | AI symptom analysis |
| POST | `/ai/chat` | AI health assistant |
| GET | `/doctors/` | List all doctors |
| POST | `/appointments/create` | Book appointment |
| GET | `/medicines/search?name=` | Search medicines |
| GET | `/emergency/hospitals` | Nearby hospitals |
| POST | `/settings/low-bandwidth` | Toggle low bandwidth mode |
| POST | `/ai/translate` | Translate text (en/hi/mr) |
