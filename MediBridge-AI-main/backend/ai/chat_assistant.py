"""OpenAI-powered health assistant, with free G4F fallback."""

import os
from openai import OpenAI
import g4f

def get_chat_response(question: str) -> str:
    api_key = os.getenv("OPENAI_API_KEY")
    prompt = f"""You are MediBridge AI, a helpful, empathetic, and knowledgeable health assistant for a rural telehealth system. 
Answer the following health-related query concisely and safely. 
Do not provide definitive medical diagnoses. Always encourage consulting a real doctor for severe issues.

Query: "{question}" """

    # First try using the official OpenAI key, if it works and has credits
    if api_key:
        try:
            client = OpenAI(api_key=api_key)
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=250
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            # If the user's OpenAI API Key fails e.g. insufficient quota, we quietly fall back to free g4f
            pass

    # Fallback completely free AI model logic 
    try:
        response = g4f.ChatCompletion.create(
            model=g4f.models.default,
            messages=[{"role": "user", "content": prompt}],
        )
        # Parse g4f response, which is a string
        if isinstance(response, str):
            return response.strip()
        return str(response).strip()
    except Exception as fallback_e:
        return f"AI Service is currently unavailable. Please consult a doctor using 'Find Doctors'. Error: {str(fallback_e)}"


