"""Ask Kaaval: Q&A about a specific confirmed notice.

Answers in Tamil or English using only the confirmed notice facts,
the verified next-steps from notice_types.json, and handoff contacts.
Uses Gemini when GEMINI_API_KEY is set; falls back to offline keyword
intent matching when offline or if Gemini fails.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from . import config, explain, risk, voice

_DATA_DIR = Path(__file__).resolve().parent / "data"


def _get_notice_info(notice_type: str | None) -> dict:
    types_path = _DATA_DIR / "notice_types.json"
    if types_path.exists():
        try:
            types = json.loads(types_path.read_text(encoding="utf-8"))
            return types.get(notice_type or "", types.get("other", {}))
        except Exception:
            pass
    return {}


def _offline_answer(question: str, notice: dict, lang: str = "ta") -> str:
    """Offline keyword-based intent answering from confirmed facts."""
    q = question.lower()
    ext = notice.get("extraction", {})
    fin = notice.get("final") or {}
    amount = fin.get("amount") or (ext.get("amount") or {}).get("value")
    due_date = fin.get("due_date") or (ext.get("due_date") or {}).get("value")
    ntype = ext.get("notice_type")
    info = _get_notice_info(ntype)
    auth = ext.get("authority") or (info.get("name_ta") if lang == "ta" else info.get("name_en", "Office"))

    amt_str_ta = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "குறிப்பிடப்படவில்லை"
    amt_str_en = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "not specified"
    due_str_ta = explain.ta_date(due_date)
    due_str_en = explain.en_date(due_date)

    # 1. Amount / how much
    if any(k in q for k in ["how much", "amount", "pay", "cost", "fee", "ரூபாய்", "தொகை", "எவ்வளவு", "கட்டணம்"]):
        if lang == "ta":
            return f"கட்ட வேண்டிய தொகை {amt_str_ta}."
        return f"The amount payable is {amt_str_en}."

    # 2. Last date / deadline
    if any(k in q for k in ["due", "deadline", "date", "last date", "when", "தேதி", "கடைசி", "எப்போது", "நாள்"]):
        if lang == "ta":
            return f"இந்தக் கடிதத்தின் கடைசி தேதி {due_str_ta}."
        return f"The deadline for this notice is {due_str_en}."

    # 3. Where to pay / how to pay
    if any(k in q for k in ["where", "how to pay", "portal", "counter", "online", "எங்கே", "எப்படி", "செலுத்துவது", "கட்டுவது", "இடம்"]):
        steps = info.get("next_steps_ta" if lang == "ta" else "next_steps_en") or []
        first_step = steps[0] if steps else ""
        if lang == "ta":
            return f"நீங்கள் {auth} அலுவலகத்திலோ அல்லது இணையதளம் மூலமாகவோ செலுத்தலாம். {first_step}".strip()
        return f"You can pay at the {auth} office or online. {first_step}".strip()

    # 4. What if not pay / consequence / penalty / disconnection
    if any(k in q for k in ["what if", "ignore", "penalty", "disconnect", "consequence", "கட்டாவிட்டால்", "தாமதம்", "துண்டிப்பு", "அபராதம்", "விளைவு"]):
        if lang == "ta":
            return info.get("if_ignored_ta", "கடைசி தேதிக்குள் நடவடிக்கை எடுக்காவிட்டால் அபராதம் அல்லது சட்ட நடவடிக்கைகள் தொடரப்படும்.")
        return info.get("if_ignored_en", "If ignored, penalty or service disconnection may follow.")

    # 5. Installments
    if any(k in q for k in ["installment", "instalment", "part", "split", "தவணை", "பகுதி"]):
        if lang == "ta":
            return "அரசு கடிதங்களுக்கு பொதுவாக முழு தொகையும் செலுத்த வேண்டும். தவணை முறை தேவைப்பட்டால் சம்பந்தப்பட்ட அலுவலகத்தில் நேரில் மனு அளிக்கலாம்."
        return "Official notices generally require full payment. To request installments, you may visit the issuing office in person to submit a petition."

    # 6. Who to contact / help
    if any(k in q for k in ["help", "contact", "who", "call", "helpline", "உதவி", "தொடர்பு", "யார்", "அழைக்க"]):
        contacts = risk._handoff_contacts()
        relevant = [c for c in contacts if ntype in c.get("notice_types", [])] or contacts[:1]
        c = relevant[0]
        c_name = c["name_ta"] if lang == "ta" else c["name_en"]
        c_num = c.get("phone", "")
        if lang == "ta":
            return f"உதவிக்கு {c_name} தொடர்பு கொள்ளலாம். எண்: {c_num}."
        return f"For help, you can contact {c_name} at {c_num}."

    # Default unknown question
    if lang == "ta":
        return "இந்த விவரம் கடிதத்தில் தெளிவாக இல்லை. சரியான தகவலுக்கு சம்பந்தப்பட்ட அலுவலகத்தை நேரடியாக அணுகவும்."
    return "This detail is not mentioned in the notice. Please check directly with the issuing office."


def ask(notice: dict, question: str, lang: str = "ta", pace: float = 0.9) -> dict:
    """Answer question via Gemini (if available) or offline keyword matching."""
    q_clean = (question or "").strip()[:300]
    if not q_clean:
        empty_ans = "தயவுசெய்து உங்கள் கேள்வியைக் கேளுங்கள்." if lang == "ta" else "Please ask a question about your notice."
        return {"answer": empty_ans, "voice": voice.tts(empty_ans, lang, pace), "source": "offline"}

    ext = notice.get("extraction", {})
    fin = notice.get("final") or {}
    amount = fin.get("amount") or (ext.get("amount") or {}).get("value")
    due_date = fin.get("due_date") or (ext.get("due_date") or {}).get("value")
    ntype = ext.get("notice_type")
    info = _get_notice_info(ntype)
    auth = ext.get("authority") or (info.get("name_en") if lang == "en" else info.get("name_ta", "Government Office"))

    source = "offline"
    answer_text = ""

    # Attempt Gemini if key is set
    if config.key_status()["extract"]:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=config.GEMINI_API_KEY, http_options={"timeout": 20})
            
            steps_en = info.get("next_steps_en", [])
            steps_ta = info.get("next_steps_ta", [])
            consequence_en = info.get("if_ignored_en", "")
            consequence_ta = info.get("if_ignored_ta", "")

            context = f"""
NOTICE CONTEXT:
- Type: {ntype} ({info.get('name_en', '')} / {info.get('name_ta', '')})
- Authority: {auth}
- Amount: ₹{amount:,.0f} (if applicable)
- Due Date: {due_date}
- Consequences: {consequence_en} / {consequence_ta}
- Next Steps: {'; '.join(steps_en)}
- Helplines: TNEB 1912, GCC 1913, Free Legal Aid 15100
"""
            target_lang = "Tamil" if lang == "ta" else "English"
            prompt = f"""You are Kaaval, a friendly official notice assistant for citizens in Tamil Nadu.
The user is asking a question about their confirmed notice.

STRICT RULES:
1. Answer strictly in {target_lang}.
2. Keep the answer to 2-4 short, clear sentences (maximum 80 words).
3. Use ONLY facts from the NOTICE CONTEXT below.
4. If the answer is not in the context, say you are not sure and advise asking the issuing office.
5. NEVER invent amounts, dates, laws, or phone numbers.
6. Provide NO legal advice; for court or high risk matters, recommend free legal aid (DLSA/TNSLSA: 15100).

{context}

USER QUESTION: {q_clean}

HELPFUL CITIZEN ANSWER:"""

            models_to_try = [config.LLM_MODEL] + config.LLM_FALLBACK_MODELS
            for model_name in models_to_try:
                try:
                    resp = client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            temperature=0.2,
                            max_output_tokens=150,
                        ),
                    )
                    if resp and resp.text:
                        answer_text = resp.text.strip()
                        source = "ai"
                        break
                except Exception as m_err:
                    print(f"[ask] Gemini model {model_name} failed: {m_err}")
                    continue
        except Exception as e:
            print(f"[ask] Gemini call failed: {e}")

    # Fallback to offline matcher if AI didn't return an answer
    if not answer_text:
        answer_text = _offline_answer(q_clean, notice, lang)
        source = "offline"

    voice_data = voice.tts(answer_text, lang, pace=pace)
    return {
        "answer": answer_text,
        "voice": voice_data,
        "source": source,
    }
