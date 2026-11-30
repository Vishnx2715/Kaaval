"""Settings from environment. App must start with no .env and no keys."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _load_dotenv() -> None:
    env_file = BASE_DIR / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, _, v = s.partition("=")
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


_load_dotenv()
DATA_DIR = Path(os.getenv("KAAVAL_DATA_DIR", BASE_DIR / "data"))
FIXTURES_DIR = BASE_DIR / "fixtures"
WEB_DIR = BASE_DIR / "web"
APP_DATA = Path(__file__).resolve().parent / "data"


def _env(name: str, default: str = "") -> str:
    return (os.getenv(name) or default).strip()


GEMINI_API_KEY = _env("GEMINI_API_KEY")
LLM_MODEL = _env("LLM_MODEL")  # set from Google AI Studio, do not hardcode
# Tried in order if LLM_MODEL is missing, over quota or busy.
LLM_FALLBACK_MODELS = [m.strip() for m in _env("LLM_FALLBACK_MODELS", "gemini-3.5-flash,gemini-2.5-flash").split(",") if m.strip()]
SARVAM_API_KEY = _env("SARVAM_API_KEY")
EXTRACT_PROVIDER = _env("EXTRACT_PROVIDER", "gemini").lower()  # gemini | sarvam
TELEPHONY_SID = _env("TELEPHONY_SID")
TELEPHONY_TOKEN = _env("TELEPHONY_TOKEN")

# Sarvam voice. Check docs.sarvam.ai for current models and speaker names.
SARVAM_STT_MODEL = _env("SARVAM_STT_MODEL", "saaras:v4")
SARVAM_TTS_MODEL = _env("SARVAM_TTS_MODEL", "bulbul:v3")
SARVAM_SPEAKER = _env("SARVAM_SPEAKER", "")  # empty = model default

# Minimum confidence before we trust a value without asking twice
CONFIDENCE_THRESHOLD = float(_env("CONFIDENCE_THRESHOLD", "0.75"))

# DEMO_MODE=1 forces fixtures. With DEMO_MODE unset, demo is on when keys are missing.
_demo_flag = _env("DEMO_MODE", "")
DEMO_MODE = _demo_flag == "1" or (_demo_flag == "" and not (GEMINI_API_KEY and LLM_MODEL))
# Voice is live whenever a Sarvam key exists, unless DEMO_MODE=1 forces everything offline.
VOICE_DEMO = _demo_flag == "1"


def key_status() -> dict:
    """What is configured. Shown on screen so judges see 'key not set' clearly."""
    return {
        "demo_mode": DEMO_MODE,
        "extract": (bool(GEMINI_API_KEY and LLM_MODEL) if EXTRACT_PROVIDER == "gemini" else bool(SARVAM_API_KEY)) and not VOICE_DEMO,
        "extract_provider": EXTRACT_PROVIDER,
        "voice": bool(SARVAM_API_KEY) and not VOICE_DEMO,
        "telephony": False,  # real calls not wired yet; reminders play in the browser
        "model": LLM_MODEL or None,
    }
