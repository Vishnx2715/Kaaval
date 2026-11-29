"""Plain Tamil explanation of a confirmed notice.

Template based (from data/notice_types.json) so facts never drift. An LLM may
later rephrase, but amount, date and next steps always come from here.
"""
import json
from datetime import date

from . import config

TA_MONTHS = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்",
             "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"]


def ta_date(iso: str | None) -> str:
    if not iso:
        return "தெரியவில்லை"
    d = date.fromisoformat(iso)
    return f"{d.day} {TA_MONTHS[d.month - 1]} {d.year}"


def notice_types() -> dict:
    return json.loads((config.APP_DATA / "notice_types.json").read_text(encoding="utf-8"))


def explain(final: dict, notice_type: str | None) -> dict:
    info = notice_types().get(notice_type or "", notice_types()["other"])
    amount = final.get("amount")
    amt_txt = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "குறிப்பிடப்படவில்லை"
    due_txt = ta_date(final.get("due_date"))
    lines = [f"இது ஒரு {info['name_ta']}."]
    if isinstance(amount, (int, float)):
        lines.append(f"கட்ட வேண்டிய தொகை {amt_txt}.")
    lines.append(f"கடைசி தேதி {due_txt}.")
    lines.append(info["if_ignored_ta"])
    return {
        "title_ta": info["name_ta"],
        "summary_ta": " ".join(lines),
        "next_steps_ta": info["next_steps_ta"],
        "amount_text": amt_txt,
        "due_text": due_txt,
    }
