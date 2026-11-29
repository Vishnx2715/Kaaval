"""Settings from environment. App must start with no .env and no keys."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.getenv("KAAVAL_DATA_DIR", BASE_DIR / "data"))
FIXTURES_DIR = BASE_DIR / "fixtures"
WEB_DIR = BASE_DIR / "web"
APP_DATA = Path(__file__).resolve().parent / "data"


def _env(name: str, default: str = "") -> str:
    return (os.getenv(name) or default).strip()


GEMINI_API_KEY = _env("GEMINI_API_KEY")
LLM_MODEL = _env("LLM_MODEL")  # set from Google AI Studio, do not hardcode
SARVAM_API_KEY = _env("SARVAM_API_KEY")
EXTRACT_PROVIDER = _env("EXTRACT_PROVIDER", "gemini").lower()  # gemini | sarvam
TELEPHONY_SID = _env("TELEPHONY_SID")
TELEPHONY_TOKEN = _env("TELEPHONY_TOKEN")

# Minimum confidence before we trust a value without asking twice
CONFIDENCE_THRESHOLD = float(_env("CONFIDENCE_THRESHOLD", "0.75"))

# DEMO_MODE=1 forces fixtures. With DEMO_MODE unset, demo is on when keys are missing.
_demo_flag = _env("DEMO_MODE", "")
DEMO_MODE = _demo_flag == "1" or (_demo_flag == "" and not (GEMINI_API_KEY and LLM_MODEL))


def key_status() -> dict:
    """What is configured. Shown on screen so judges see 'key not set' clearly."""
    return {
        "demo_mode": DEMO_MODE,
        "extract": bool(GEMINI_API_KEY and LLM_MODEL) if EXTRACT_PROVIDER == "gemini" else bool(SARVAM_API_KEY),
        "extract_provider": EXTRACT_PROVIDER,
        "voice": bool(SARVAM_API_KEY),
        "telephony": bool(TELEPHONY_SID and TELEPHONY_TOKEN),
    }
