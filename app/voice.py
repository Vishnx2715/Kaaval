"""Speech in/out behind one interface, so providers can be swapped.

stt(audio, mime) -> {"text": str, "provider": str}
tts(text)        -> {"audio_url": str | None, "text": str, "provider": str}

Demo mode: no network. tts returns audio_url=None and the browser speaks the text
(Web Speech API, ta-IN) as a stand-in. Replace with pre-recorded clips in
fixtures/audio/ for the video.
"""
from . import config


class KeyNotSet(RuntimeError):
    pass


def stt(audio: bytes, mime: str = "audio/webm", hint: str | None = None) -> dict:
    if config.DEMO_MODE or not config.SARVAM_API_KEY:
        # Demo: pretend the user said what the button hinted ("yes" by default).
        return {"text": hint or "ஆம்", "provider": "demo"}
    # TODO: Sarvam speech-to-text. Check current endpoint and model name in docs.sarvam.ai.
    raise NotImplementedError("Sarvam STT not wired yet")


def tts(text: str) -> dict:
    if config.DEMO_MODE or not config.SARVAM_API_KEY:
        return {"audio_url": None, "text": text, "provider": "browser"}
    # TODO: Sarvam text-to-speech (ta-IN). Save mp3/wav under data/audio and return its URL.
    raise NotImplementedError("Sarvam TTS not wired yet")


YES_WORDS = {"ஆம்", "ஆமா", "சரி", "ஆமாம்", "yes", "s", "correct", "ok", "okay"}
NO_WORDS = {"இல்லை", "இல்ல", "தப்பு", "தவறு", "no", "wrong"}


def yes_no(text: str) -> str | None:
    words = {w.strip(".,!?").lower() for w in text.split()}
    if words & NO_WORDS:
        return "no"
    if words & YES_WORDS:
        return "yes"
    return None
