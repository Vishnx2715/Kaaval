"""Sanity checks on extracted values. Flags, never fixes."""
from datetime import date

from . import config

PAYMENT_TYPES = {"tneb_disconnection", "property_tax_demand"}


def check(extraction: dict, today: date | None = None) -> dict:
    today = today or date.today()
    flags: list[str] = []
    needs_confirm: list[str] = []

    amt = extraction["amount"]
    if amt["value"] is None:
        flags.append("amount_missing")
    else:
        if amt["value"] <= 0 or amt["value"] > 10_000_000:
            flags.append("amount_implausible")
        if amt["confidence"] < config.CONFIDENCE_THRESHOLD:
            needs_confirm.append("amount")

    due = extraction["due_date"]
    days_left = None
    if due["value"] is None:
        flags.append("date_missing")
    else:
        try:
            d = date.fromisoformat(due["value"])
            days_left = (d - today).days
            if days_left < 0:
                flags.append("date_past")
        except ValueError:
            flags.append("date_invalid")
        if due["confidence"] < config.CONFIDENCE_THRESHOLD:
            needs_confirm.append("due_date")

    # Missing values -> tell user to check with the office.
    # A court summons has no amount, so a missing amount only matters for payment notices.
    blocking = {"date_missing", "date_invalid"}
    if extraction.get("notice_type") in PAYMENT_TYPES:
        blocking.add("amount_missing")
    ask_officer = bool(blocking & set(flags))
    # Photo of something that is not a notice (or totally unreadable).
    if amt["value"] is None and due["value"] is None and not extraction.get("notice_type"):
        flags.append("nothing_found")
    return {"flags": flags, "needs_confirm": needs_confirm, "days_left": days_left, "ask_officer": ask_officer}
