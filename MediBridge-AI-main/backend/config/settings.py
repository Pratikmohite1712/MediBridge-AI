import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./medibridge.db")
SECRET_KEY = os.getenv("SECRET_KEY", "medibridge-hackathon-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
