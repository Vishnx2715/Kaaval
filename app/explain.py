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


def en_date(iso: str | None) -> str:
    if not iso:
        return "not mentioned"
    d = date.fromisoformat(iso)
    return d.strftime("%d %B %Y").lstrip("0")


def notice_types() -> dict:
    return json.loads((config.APP_DATA / "notice_types.json").read_text(encoding="utf-8"))


def explain(final: dict, notice_type: str | None, lang: str = "ta") -> dict:
    info = notice_types().get(notice_type or "", notice_types()["other"])
    amount = final.get("amount")
    amt_ta = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "குறிப்பிடப்படவில்லை"
    due_ta = ta_date(final.get("due_date"))
    lines_ta = [f"இது ஒரு {info['name_ta']}."]
    if isinstance(amount, (int, float)):
        lines_ta.append(f"கட்ட வேண்டிய தொகை {amt_ta}.")
    lines_ta.append(f"கடைசி தேதி {due_ta}.")
    lines_ta.append(info["if_ignored_ta"])
    summary_ta = " ".join(lines_ta)

    amt_en = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "not specified"
    due_en = en_date(final.get("due_date"))
    name_en = info.get("name_en", info["name_ta"])
    article = "an" if name_en[:1].lower() in "aeiou" else "a"
    lines_en = [f"This is {article} {name_en}."]
    if isinstance(amount, (int, float)):
        lines_en.append(f"Amount to pay is {amt_en}.")
    lines_en.append(f"Due date is {due_en}.")
    lines_en.append(info.get("if_ignored_en", ""))
    summary_en = " ".join(lines_en).strip()
    steps_en = info.get("next_steps_en", info["next_steps_ta"])

    return {
        "title": name_en if lang == "en" else info["name_ta"],
        "summary": summary_en if lang == "en" else summary_ta,
        "next_steps": steps_en if lang == "en" else info["next_steps_ta"],
        "title_ta": info["name_ta"],
        "summary_ta": summary_ta,
        "next_steps_ta": info["next_steps_ta"],
        "amount_text": amt_en if lang == "en" else amt_ta,
        "due_text": due_en if lang == "en" else due_ta,
        "official_url": info.get("official_url"),
    }
