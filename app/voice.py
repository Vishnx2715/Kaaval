"""Voice I/O: TTS, STT, yes/no intent.

voice.tts(text, lang) -> dict
    Returns {"url": str | None, "provider": str, "fallback": bool}
    - Sarvam TTS (Bulbul) when SARVAM_API_KEY is set and the language is one
      of the 11 Bulbul-supported codes.
    - Otherwise returns {"url": None, "provider": "browser", "fallback": True}
      so the frontend uses the Web Speech API.

voice.stt(audio_bytes, mime, hint, lang) -> dict
    Returns {"text": str, "provider": str}
    - Sarvam STT (Saaras v4) when available; language_code="unknown" for
      auto-detect so all 22 Indian languages work.
    - Falls back to returning the hint verbatim (demo).

voice.yes_no(text) -> "yes" | "no" | "unclear"
    Classify a short utterance as affirmative / negative / unknown.
"""

from __future__ import annotations

import hashlib
import re
from pathlib import Path

import httpx

from . import config

# ---------------------------------------------------------------------------
# Language → BCP-47 mapping
# ---------------------------------------------------------------------------

# Bulbul TTS supports exactly these 11 codes
BULBUL_LANGS = {
    "ta": "ta-IN",
    "en": "en-IN",
    "hi": "hi-IN",
    "te": "te-IN",
    "kn": "kn-IN",
    "ml": "ml-IN",
    "bn": "bn-IN",
    "mr": "mr-IN",
    "gu": "gu-IN",
    "pa": "pa-IN",
    "od": "od-IN",
}

# Browser SpeechSynthesis BCP-47 fallback for all supported UI languages
BROWSER_LOCALES = {
    "ta": "ta-IN",
    "en": "en-IN",
    "hi": "hi-IN",
    "te": "te-IN",
    "kn": "kn-IN",
    "ml": "ml-IN",
    "bn": "bn-IN",
    "mr": "mr-IN",
    "gu": "gu-IN",
    "pa": "pa-IN",
    "od": "or-IN",
}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

_AUDIO_DIR: Path = config.DATA_DIR / "audio"


def _audio_path(text: str, lang: str, pace: float = 0.9) -> Path:
    """Deterministic filename so identical text and pace is not synthesised twice."""
    digest = hashlib.md5(f"{lang}:{text}:{pace:.2f}".encode()).hexdigest()[:16]
    return _AUDIO_DIR / f"{digest}.wav"


# ---------------------------------------------------------------------------
# TTS
# ---------------------------------------------------------------------------

def _sarvam_tts(text: str, lang: str, pace: float = 0.9) -> dict:
    """Call Sarvam Bulbul TTS. Returns the saved audio URL or falls back."""
    bcp47 = BULBUL_LANGS.get(lang)
    if not bcp47:
        # Language not supported by Bulbul — browser fallback
        return {"audio_url": None, "url": None, "text": text, "provider": "browser", "fallback": True, "pace": pace}

    path = _audio_path(text, lang, pace)
    if path.exists():
        u = f"/audio/{path.name}"
        return {"audio_url": u, "url": u, "text": text, "provider": "sarvam", "fallback": False, "pace": pace}

    payload: dict = {
        "inputs": [text],
        "target_language_code": bcp47,
        "model": config.SARVAM_TTS_MODEL,
        "enable_preprocessing": True,
        "pace": pace,
    }
    if config.SARVAM_SPEAKER:
        payload["speaker"] = config.SARVAM_SPEAKER

    try:
        resp = httpx.post(
            "https://api.sarvam.ai/text-to-speech",
            json=payload,
            headers={"api-subscription-key": config.SARVAM_API_KEY},
            timeout=15,
        )
        resp.raise_for_status()
        data = resp.json()
        import base64
        audio_b64: str = data["audios"][0]
        audio_bytes = base64.b64decode(audio_b64)
        _AUDIO_DIR.mkdir(parents=True, exist_ok=True)
        path.write_bytes(audio_bytes)
        u = f"/audio/{path.name}"
        return {"audio_url": u, "url": u, "text": text, "provider": "sarvam", "fallback": False, "pace": pace}
    except Exception as exc:  # noqa: BLE001
        print(f"[voice] sarvam tts error: {exc}")
        return {"audio_url": None, "url": None, "text": text, "provider": "browser", "fallback": True, "pace": pace}


def tts(text: str, lang: str = "ta", pace: float = 0.9) -> dict:
    """Synthesise speech. Falls back to browser TTS when no key / unsupported language."""
    if config.SARVAM_API_KEY and not config.VOICE_DEMO:
        return _sarvam_tts(text, lang, pace)
    return {"audio_url": None, "url": None, "text": text, "provider": "browser", "fallback": True, "pace": pace}


# ---------------------------------------------------------------------------
# STT
# ---------------------------------------------------------------------------

def _sarvam_stt(audio_bytes: bytes, mime: str, hint: str | None, lang: str) -> dict:
    """Call Sarvam Saaras v4 STT. Uses 'unknown' for auto-detect (supports all 22 Indian languages)."""
    # Use the specific BCP-47 code if we know it; otherwise let Saaras auto-detect
    bcp47 = BULBUL_LANGS.get(lang, "unknown")
    ext = "webm"
    if "wav" in mime:
        ext = "wav"
    elif "ogg" in mime:
        ext = "ogg"
    elif "mp4" in mime or "mpeg" in mime:
        ext = "mp4"

    try:
        resp = httpx.post(
            "https://api.sarvam.ai/speech-to-text",
            files={"file": (f"audio.{ext}", audio_bytes, mime)},
            data={
                "model": config.SARVAM_STT_MODEL,
                "language_code": bcp47,
            },
            headers={"api-subscription-key": config.SARVAM_API_KEY},
            timeout=20,
        )
        resp.raise_for_status()
        transcript: str = resp.json().get("transcript", "")
        return {"text": transcript, "provider": "sarvam"}
    except Exception as exc:  # noqa: BLE001
        print(f"[voice] sarvam stt error: {exc}")
        return {"text": hint or "", "provider": "fallback"}


def stt(audio_bytes: bytes, mime: str, hint: str | None = None, lang: str = "ta") -> dict:
    """Transcribe speech. Returns demo text when no key is set."""
    if config.SARVAM_API_KEY and not config.VOICE_DEMO:
        return _sarvam_stt(audio_bytes, mime, hint, lang)
    return {"text": hint or "ஆம்", "provider": "demo"}


# ---------------------------------------------------------------------------
# Yes / No intent classifier — works across all Indian languages
# ---------------------------------------------------------------------------

_YES_PATTERNS = re.compile(
    r"\b("
    # English
    r"yes|yeah|yep|correct|right|ok|okay|confirm|sure|fine|absolutely|exactly|confirmed"
    # Tamil
    r"|ஆம்|ஆமா|சரி|ஆம|ஒரே|சொல்கிறீர்கள்|ஆமாம்"
    # Hindi
    r"|हाँ|हां|सही|ठीक|बिल्कुल|हाँ\s*जी|जी\s*हाँ"
    # Telugu
    r"|అవును|సరి|అవును"
    # Kannada
    r"|ಹೌದು|ಸರಿ"
    # Malayalam
    r"|അതെ|ശരി"
    # Bengali
    r"|হ্যাঁ|হ্যা|ঠিক|হ্যাঁজি"
    # Marathi
    r"|होय|हो|बरोबर"
    # Gujarati
    r"|હા|સાચું|બરોબર"
    # Punjabi
    r"|ਹਾਂ|ਠੀਕ|ਸਹੀ"
    # Odia
    r"|ହଁ|ଠିକ୍"
    r")\b",
    re.IGNORECASE | re.UNICODE,
)

_NO_PATTERNS = re.compile(
    r"\b("
    # English
    r"no|nope|wrong|incorrect|not right|not correct|change|different|fix|edit"
    # Tamil
    r"|இல்லை|இல்ல|தவறு|மாற்று|சரியில்லை"
    # Hindi
    r"|नहीं|नही|गलत|बदलो"
    # Telugu
    r"|కాదు|తప్పు"
    # Kannada
    r"|ಇಲ್ಲ|ತಪ್ಪು"
    # Malayalam
    r"|ഇല്ല|തെറ്റ്"
    # Bengali
    r"|না|ভুল"
    # Marathi
    r"|नाही|चुकीचे"
    # Gujarati
    r"|ના|ખોટું"
    # Punjabi
    r"|ਨਹੀਂ|ਗਲਤ"
    # Odia
    r"|ନାହିଁ|ଭୁଲ"
    r")\b",
    re.IGNORECASE | re.UNICODE,
)


def yes_no(text: str | None) -> str:
    """Return 'yes', 'no', or 'unclear'."""
    if not text:
        return "unclear"
    t = text.strip()
    has_yes = bool(_YES_PATTERNS.search(t))
    has_no = bool(_NO_PATTERNS.search(t))
    if has_yes and not has_no:
        return "yes"
    if has_no and not has_yes:
        return "no"
    return "unclear"
