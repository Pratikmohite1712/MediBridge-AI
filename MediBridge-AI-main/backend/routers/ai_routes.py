from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.ai_chat_history import AIChatHistory
from auth.dependencies import get_current_user
from ai.symptom_analyzer import analyze_symptoms
from ai.chat_assistant import get_chat_response
from ai.translator import translate_text
from schemas.ai import SymptomInput, SymptomResult, ChatInput, ChatResponse, TranslateRequest

router = APIRouter(prefix="/ai", tags=["AI Services"])


@router.post("/symptom-checker", response_model=SymptomResult)
def symptom_checker(data: SymptomInput):
    result = analyze_symptoms(data.symptoms)
    return SymptomResult(**result)


@router.post("/chat", response_model=ChatResponse)
def ai_chat(data: ChatInput):
    answer = get_chat_response(data.question)
    return ChatResponse(response=answer)


@router.post("/translate")
def translate(data: TranslateRequest):
    translated = translate_text(data.text, data.target_language)
    return {"original": data.text, "translated": translated, "language": data.target_language}
