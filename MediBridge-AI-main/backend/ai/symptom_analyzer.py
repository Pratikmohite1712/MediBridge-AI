"""OpenAI-powered symptom analyzer, with free G4F fallback."""

import os
import json
from openai import OpenAI
import g4f

def analyze_symptoms(symptom_text: str) -> dict:
    api_key = os.getenv("OPENAI_API_KEY")

    prompt = f"""You are an AI Health Assistant analyzing patient symptoms. Provide a structured response.
Symptoms: "{symptom_text}"
Return ONLY a valid JSON object with the following three keys:
- "possible_illness": A short, probable diagnosis.
- "severity": "Mild", "Moderate", "Severe", or "Critical".
- "recommendation": A short practical medical recommendation."""

    # Attempt official OpenAI first
    if api_key:
        try:
            client = OpenAI(api_key=api_key)
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
            )
            reply = response.choices[0].message.content.strip()
            if reply.startswith("```json"):
                reply = reply[7:-3]
            data = json.loads(reply)
            return {
                "possible_illness": data.get("possible_illness", "Unknown"),
                "severity": data.get("severity", "Unknown"),
                "recommendation": data.get("recommendation", "Please consult a doctor."),
            }
        except Exception:
            # Fallback quietly on failure
            pass

    # Free Fallback via G4F
    try:
        response = g4f.ChatCompletion.create(
            model=g4f.models.default,
            messages=[{"role": "user", "content": prompt}],
        )
        reply = str(response).strip()
        if reply.startswith("```json"):
            reply = reply.replace("```json", "", 1)
        if reply.endswith("```"):
            reply = reply[:-3]
        reply = reply.strip()
            
        data = json.loads(reply)
        return {
            "possible_illness": data.get("possible_illness", "Unknown"),
            "severity": data.get("severity", "Unknown"),
            "recommendation": data.get("recommendation", "Please consult a doctor."),
        }
    except Exception as fallback_e:
        return {
            "possible_illness": "AI Service Temporarily Unavailable",
            "severity": "Unknown",
            "recommendation": f"Error: {str(fallback_e)}"
        }



