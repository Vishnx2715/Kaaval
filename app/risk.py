"""Decide when Kaaval stops explaining and says 'this needs a human'."""
import json

from . import config

HIGH_RISK_TYPES = {"court_summons", "eviction_notice", "recovery_notice"}


def _handoff_contacts() -> list[dict]:
    path = config.APP_DATA / "handoff.json"
    return json.loads(path.read_text(encoding="utf-8"))


def assess(extraction: dict) -> dict:
    high = extraction.get("risk") == "high" or extraction.get("notice_type") in HIGH_RISK_TYPES
    return {
        "needs_human": high,
        "contacts": _handoff_contacts() if high else [],
    }
