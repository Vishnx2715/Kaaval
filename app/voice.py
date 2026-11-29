"""Speech in/out behind one interface, so providers can be swapped.

stt(audio, mime) -> {"text": str, "provider": str}
tts(text)        -> {"audio_url": str | None, "text": str, "provider": str}

Provider: Sarvam (docs.sarvam.ai).
  STT: POST https://api.sarvam.ai/speech-to-text  (multipart: file, model, language_code, mode)
  TTS: POST https://api.sarvam.ai/text-to-speech  (json: text, language_code, model, speaker) -> {"audios": [base64 wav]}

No key, or Sarvam fails -> fallback: browser speaks the text (Web Speech API, ta-IN),
and STT returns the button hint. The app never crashes on a voice error.
"""
import base64
import hashlib
import re

import httpx

from . import config

SARVAM_BASE = "https://api.sarvam.ai"
TIMEOUT = httpx.Timeout(30.0)
AUDIO_DIR = config.DATA_DIR / "audio"


def _headers() -> dict:
    return {"api-subscription-key": config.SARVAM_API_KEY}


def _live() -> bool:
    return bool(config.SARVAM_API_KEY) and config.VOICE_DEMO is False


def _lang_code(lang: str) -> str:
    return "en-IN" if lang == "en" else "ta-IN"


def stt(audio: bytes, mime: str = "audio/webm", hint: str | None = None, lang: str = "ta") -> dict:
    if not _live() or not audio:
        default_hint = "Yes" if lang == "en" else "ஆம்"
        return {"text": hint or default_hint, "provider": "demo"}
    ext = "webm" if "webm" in mime else ("ogg" if "ogg" in mime else ("mp4" if "mp4" in mime else "wav"))
    try:
        r = httpx.post(
            f"{SARVAM_BASE}/speech-to-text",
            headers=_headers(),
            files={"file": (f"speech.{ext}", audio, mime.split(";")[0])},
            data={"model": config.SARVAM_STT_MODEL, "language_code": _lang_code(lang), "mode": "transcribe"},
            timeout=TIMEOUT,
        )
        r.raise_for_status()
        return {"text": (r.json().get("transcript") or "").strip(), "provider": "sarvam"}
    except Exception as exc:  # noqa: BLE001
        print("sarvam stt error:", exc, getattr(getattr(exc, "response", None), "text", ""))
        return {"text": "", "provider": "error", "error": str(exc)}


def for_speech(text: str, lang: str = "ta") -> str:
    """'₹4,250' reads badly aloud -> '4250 ரூபாய்' or '4250 rupees'."""
    unit = "rupees" if lang == "en" else "ரூபாய்"
    return re.sub(r"₹\s?([\d,]+(?:\.\d+)?)", lambda m: f"{m.group(1).replace(',', '')} {unit}", text)


def tts(text: str, lang: str = "ta") -> dict:
    fallback = {"audio_url": None, "text": text, "provider": "browser"}
    if not _live():
        return fallback
    key = hashlib.sha1(f"{lang}|{config.SARVAM_TTS_MODEL}|{config.SARVAM_SPEAKER}|{text}".encode()).hexdigest()[:16]
    path = AUDIO_DIR / f"{key}.wav"
    if path.exists():  # cache: same sentence, same audio, no extra API cost
        return {"audio_url": f"/audio/{key}.wav", "text": text, "provider": "sarvam"}
    payload = {
        "text": for_speech(text, lang),
        "language_code": _lang_code(lang),
        "model": config.SARVAM_TTS_MODEL,
        "pace": 0.9,
        "enable_preprocessing": True,  # Sarvam normalises numbers and dates
    }
    if config.SARVAM_SPEAKER:
        payload["speaker"] = config.SARVAM_SPEAKER
    try:
        r = httpx.post(f"{SARVAM_BASE}/text-to-speech", headers=_headers(), json=payload, timeout=TIMEOUT)
        r.raise_for_status()
        AUDIO_DIR.mkdir(parents=True, exist_ok=True)
        path.write_bytes(base64.b64decode(r.json()["audios"][0]))
        return {"audio_url": f"/audio/{key}.wav", "text": text, "provider": "sarvam"}
    except Exception as exc:  # noqa: BLE001
        print("sarvam tts error:", exc, getattr(getattr(exc, "response", None), "text", ""))
        fallback["error"] = str(exc)
        return fallback


YES_WORDS = {"ஆம்", "ஆமா", "சரி", "ஆமாம்", "கட்டிவிட்டேன்", "கட்டிட்டேன்", "yes", "s", "correct", "ok", "okay"}
NO_WORDS = {"இல்லை", "இல்ல", "தப்பு", "தவறு", "இன்னும்", "no", "wrong"}


def yes_no(text: str) -> str | None:
    words = {w.strip(".,!?।").lower() for w in text.split()}
    if words & NO_WORDS:
        return "no"
    if words & YES_WORDS:
        return "yes"
    return None
