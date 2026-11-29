"""Accuracy eval: real notice photos vs hand-written ground truth.

fixtures/expected.json:
  [{"file": "tneb_01.jpg", "amount": 4250, "due_date": "2026-12-12"}, ...]
Photos go in fixtures/notices/. Needs GEMINI_API_KEY + LLM_MODEL (or Sarvam).

Run:  python -m eval.run_eval            (from repo root)
      EXTRACT_PROVIDER=sarvam python -m eval.run_eval
Prints the headline number for the deck: "X of N amounts and dates correct".
"""
import json
import mimetypes
import sys
from pathlib import Path

from app import config, extract

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    exp_path = ROOT / "fixtures" / "expected.json"
    if not exp_path.exists():
        print("fixtures/expected.json missing. Write ground truth by hand first.")
        return 1
    expected = json.loads(exp_path.read_text(encoding="utf-8"))
    amt_ok = date_ok = both_ok = 0
    rows = []
    for item in expected:
        img = ROOT / "fixtures" / "notices" / item["file"]
        mime = mimetypes.guess_type(img.name)[0] or "image/jpeg"
        try:
            got = extract.extract(img.read_bytes(), mime)
        except Exception as e:  # noqa: BLE001
            rows.append((item["file"], "ERROR", str(e)))
            continue
        a = got["amount"]["value"]
        d = got["due_date"]["value"]
        a_good = (a is None and item.get("amount") is None) or (
            a is not None and item.get("amount") is not None and abs(a - item["amount"]) < 0.5
        )
        d_good = d == item.get("due_date")
        amt_ok += a_good
        date_ok += d_good
        both_ok += a_good and d_good
        rows.append((item["file"], "OK" if a_good and d_good else "MISS", f"amount={a} date={d}"))

    n = len(expected)
    for r in rows:
        print(f"{r[1]:5} {r[0]:30} {r[2]}")
    print(f"\nProvider: {config.EXTRACT_PROVIDER}")
    print(f"Amounts correct: {amt_ok} of {n}")
    print(f"Dates correct:   {date_ok} of {n}")
    print(f"{both_ok} of {n} notices fully correct (amount and date)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
