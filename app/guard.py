"""Deadline guard: reminders on day -3 and day -1.

A background loop checks for due reminders every 30 s. Demo has a 'fire now'
endpoint so the video does not wait three days. Real phone calls only when
telephony keys are set; otherwise the reminder is played in the browser.
"""
import asyncio
from datetime import date, datetime, time, timedelta, timezone

from . import config, db
from .explain import en_date, ta_date

IST = timezone(timedelta(hours=5, minutes=30))
OFFSETS = [(3, "day_minus_3"), (1, "day_minus_1")]


def schedule(notice_id: str, due: str) -> list[str]:
    """Day -3 and day -1 reminders. Deadline closer than that -> one reminder soon.
    Deadline already passed -> nothing (the UI tells the user to act today).
    Safe to call twice: existing labels are not duplicated."""
    due_d = date.fromisoformat(due)
    now = datetime.now(IST)
    existing = {r["label"] for r in db.list_reminders(notice_id)}
    ids = []
    for days, label in OFFSETS:
        fire_at = datetime.combine(due_d - timedelta(days=days), time(10, 0), tzinfo=IST)
        if fire_at < now or label in existing:
            continue
        ids.append(db.add_reminder(notice_id, fire_at.astimezone(timezone.utc).isoformat(), label))
    if not ids and not existing and due_d >= now.date():
        soon = now + timedelta(minutes=30)
        ids.append(db.add_reminder(notice_id, soon.astimezone(timezone.utc).isoformat(), "soon"))
    return ids


def reminder_script(notice: dict, lang: str = "ta") -> str:
    final = notice.get("final") or {}
    amount = final.get("amount")
    due = final.get("due_date")
    if lang == "en":
        if isinstance(amount, (int, float)):
            return (f"Hello. This is Kaaval. Your payment of ₹{amount:,.0f} is due on "
                    f"{en_date(due)}. Have you paid it?")
        return f"Hello. This is Kaaval. Your notice deadline is {en_date(due)}. Are you ready?"
    if isinstance(amount, (int, float)):
        return (f"வணக்கம். காவல் பேசுகிறேன். ₹{amount:,.0f} கட்ட வேண்டிய கடைசி தேதி "
                f"{ta_date(due)}. பணம் கட்டிவிட்டீர்களா?")
    return f"வணக்கம். காவல் பேசுகிறேன். உங்கள் கடிதத்தின் கடைசி தேதி {ta_date(due)}. தயாராகிவிட்டீர்களா?"


def fire(reminder: dict, lang: str = "ta") -> dict:
    """Deliver one reminder. Returns what the UI should play."""
    notice = db.get_notice(reminder["notice_id"])
    default_msg = "Kaaval reminder." if lang == "en" else "காவல் நினைவூட்டல்."
    script = reminder_script(notice, lang) if notice else default_msg
    # Real phone calls are not wired yet (TODO: Twilio / Exotel). Say so honestly
    # instead of pretending, even when telephony keys are present.
    channel = "simulated"
    db.set_reminder_status(reminder["id"], "delivered")
    return {"reminder_id": reminder["id"], "channel": channel, "script": script}


async def loop() -> None:
    while True:
        try:
            for r in db.due_reminders(datetime.now(timezone.utc).isoformat()):
                fire(r)
        except Exception as exc:  # keep the loop alive
            print("guard loop error:", exc)
        await asyncio.sleep(30)
