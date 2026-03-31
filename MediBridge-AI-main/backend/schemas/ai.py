from pydantic import BaseModel
from typing import Optional


class SymptomInput(BaseModel):
    symptoms: str


class SymptomResult(BaseModel):
    possible_illness: str
    severity: str  # mild, moderate, severe
    recommendation: str


class ChatInput(BaseModel):
    question: str


class ChatResponse(BaseModel):
    response: str


class TranslateRequest(BaseModel):
    text: str
    target_language: str  # en, hi, mr
