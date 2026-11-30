"""Risk assessment and handoff contacts.

risk.assess(extraction) -> dict
    Reads the ``risk`` field already set by the LLM extractor and enriches it
    with a human-readable label plus a list of free legal-aid / government
    contacts that the UI should show for high-risk notices.

risk._handoff_contacts() -> list[dict]
    Returns the full handoff directory (GET /api/handoff).
"""

from __future__ import annotations

import json
from pathlib import Path

_DATA_DIR = Path(__file__).resolve().parent / "data"

def _load_contacts() -> list[dict]:
    p = _DATA_DIR / "handoff.json"
    if p.exists():
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except Exception:
            pass
    return []

_CONTACTS: list[dict] = _load_contacts()


def _handoff_contacts() -> list[dict]:
    """Return the full handoff directory (all contacts)."""
    return _load_contacts()


# ---------------------------------------------------------------------------
# Risk levels
# ---------------------------------------------------------------------------

_LEVEL_META = {
    "low": {
        "label_en": "Low risk",
        "label_ta": "குறைந்த ஆபத்து",
        "description_en": "Pay on time to avoid a small penalty.",
        "description_ta": "சிறிய அபராதம் தவிர்க்க சரியான நேரத்தில் செலுத்துங்கள்.",
        "color": "green",
    },
    "medium": {
        "label_en": "Medium risk",
        "label_ta": "நடுத்தர ஆபத்து",
        "description_en": "Act before the deadline to avoid service disruption.",
        "description_ta": "சேவை தடங்கல் தவிர்க்க கடைசி தேதிக்கு முன் நடவடிக்கை எடுங்கள்.",
        "color": "orange",
    },
    "high": {
        "label_en": "High risk — seek help",
        "label_ta": "அதிக ஆபத்து — உதவி பெறுங்கள்",
        "description_en": "This notice may have serious legal consequences. Contact a legal-aid centre.",
        "description_ta": "இந்த அறிவிப்பு தீவிர சட்ட விளைவுகளை ஏற்படுத்தலாம். சட்ட உதவி மையத்தை தொடர்பு கொள்ளுங்கள்.",
        "color": "red",
    },
}

# Map notice types to minimum risk level (can only raise, never lower).
_MIN_RISK: dict[str, str] = {
    "tneb_disconnection": "medium",
    "property_tax_demand": "medium",
    "court_summons": "high",
    "tehsildar_notice": "high",
}

_ORDER = ["low", "medium", "high"]


def _max_level(a: str, b: str) -> str:
    return a if _ORDER.index(a) >= _ORDER.index(b) else b


def assess(extraction: dict) -> dict:
    """Return risk level + metadata + relevant handoff contacts.

    The LLM already sets ``extraction["risk"]`` to one of low/medium/high.
    We validate that value and may raise it based on the notice_type, but
    never lower it (the LLM may have spotted context we don't have).
    """
    raw_level: str = (extraction.get("risk") or "low").lower()
    if raw_level not in _ORDER:
        raw_level = "low"

    notice_type: str | None = extraction.get("notice_type")
    floor = _MIN_RISK.get(notice_type or "", "low")
    level = _max_level(raw_level, floor)

    meta = dict(_LEVEL_META[level])  # shallow copy

    all_contacts = _load_contacts()
    contacts = [c for c in all_contacts if notice_type in c.get("notice_types", [])]
    if level == "high" and not contacts:
        contacts = [c for c in all_contacts if c["id"] == "dlsa"]

    return {
        "level": level,
        "needs_human": level == "high",
        **meta,
        "contacts": contacts,
    }
