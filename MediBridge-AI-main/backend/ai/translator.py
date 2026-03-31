"""Simple translation dictionary for hackathon demo."""

TRANSLATIONS = {
    "hi": {
        "Dashboard": "डैशबोर्ड",
        "Appointments": "अपॉइंटमेंट",
        "Find Doctors": "डॉक्टर खोजें",
        "Health Records": "स्वास्थ्य रिकॉर्ड",
        "Medicines": "दवाइयां",
        "Emergency": "आपातकालीन",
        "Notifications": "सूचनाएं",
        "Symptom Checker": "लक्षण जांच",
        "Login": "लॉगिन",
        "Sign Up": "साइन अप",
        "Logout": "लॉगआउट",
    },
    "mr": {
        "Dashboard": "डॅशबोर्ड",
        "Appointments": "अपॉइंटमेंट",
        "Find Doctors": "डॉक्टर शोधा",
        "Health Records": "आरोग्य नोंदी",
        "Medicines": "औषधे",
        "Emergency": "आणीबाणी",
        "Notifications": "सूचना",
        "Symptom Checker": "लक्षण तपासणी",
        "Login": "लॉगिन",
        "Sign Up": "साइन अप",
        "Logout": "लॉगआउट",
    },
}


def translate_text(text: str, target_language: str) -> str:
    if target_language == "en":
        return text
    lang_dict = TRANSLATIONS.get(target_language, {})
    return lang_dict.get(text, text)
