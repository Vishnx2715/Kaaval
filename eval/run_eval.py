"""Accuracy eval: compare Gemini extractions against fixtures/expected.json.

Usage (from repo root):
    python -m eval.run_eval
    # or inside Docker:
    docker compose run --rm kaaval python -m eval.run_eval

Add real (redacted) notice photos to fixtures/notices/ and truth values to
fixtures/expected.json (copy expected.example.json as a template).

Output: a table per file, then aggregate precision for amount and due_date.
"""

import json
import mimetypes
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app import config  # noqa: E402  (needs sys.path set first)
from app.extract import ExtractError, KeyNotSet, extract, prepare_image  # noqa: E402

NOTICES_DIR = ROOT / "fixtures" / "notices"
EXPECTED_FILE = ROOT / "fixtures" / "expected.json"
TOLERANCE_AMT = 0.01   # fractional; ≤1 % rounding allowed
TOLERANCE_DAYS = 0     # date must match exactly


def _load_expected() -> list[dict]:
    if not EXPECTED_FILE.exists():
        print(f"[eval] {EXPECTED_FILE} not found – nothing to evaluate.")
        sys.exit(0)
    return json.loads(EXPECTED_FILE.read_text(encoding="utf-8"))


def _amount_ok(got, want) -> bool:
    if want is None:
        return got is None
    if got is None:
        return False
    return abs(got - want) / max(abs(want), 1) <= TOLERANCE_AMT


def _date_ok(got, want) -> bool:
    return got == want


def _run_one(file: str, expected: dict) -> dict:
    path = NOTICES_DIR / file
    if not path.exists():
        return {"file": file, "status": "SKIP", "reason": "file not found"}
    mime = mimetypes.guess_type(path.name)[0] or "image/jpeg"
    try:
        image, mime2 = prepare_image(path.read_bytes(), mime)
        result = extract(image, mime2)
    except KeyNotSet as e:
        return {"file": file, "status": "ERROR", "reason": f"key not set: {e}"}
    except ExtractError as e:
        return {"file": file, "status": "ERROR", "reason": str(e)}
    except Exception as e:  # noqa: BLE001
        return {"file": file, "status": "ERROR", "reason": repr(e)}

    got_amount = result.get("amount", {}).get("value")
    got_date = result.get("due_date", {}).get("value")
    got_type = result.get("notice_type")
    got_risk = result.get("risk")

    amt_ok = _amount_ok(got_amount, expected.get("amount"))
    date_ok = _date_ok(got_date, expected.get("due_date"))
    type_ok = got_type == expected.get("notice_type")
    risk_ok = got_risk == expected.get("risk")

    return {
        "file": file,
        "status": "OK",
        "notice_type": f"{'✓' if type_ok else '✗'} got={got_type!r} want={expected.get('notice_type')!r}",
        "amount":      f"{'✓' if amt_ok else '✗'} got={got_amount} want={expected.get('amount')}",
        "due_date":    f"{'✓' if date_ok else '✗'} got={got_date!r} want={expected.get('due_date')!r}",
        "risk":        f"{'✓' if risk_ok else '✗'} got={got_risk!r} want={expected.get('risk')!r}",
        "_amt_ok": amt_ok,
        "_date_ok": date_ok,
        "_type_ok": type_ok,
        "_risk_ok": risk_ok,
    }


def main() -> None:
    if not (config.GEMINI_API_KEY and config.LLM_MODEL):
        print("[eval] GEMINI_API_KEY or LLM_MODEL not set – cannot run eval.")
        sys.exit(1)

    rows = _load_expected()
    if not NOTICES_DIR.exists():
        print(f"[eval] {NOTICES_DIR} does not exist. Add notice photos there.")
        sys.exit(0)

    results = []
    for row in rows:
        r = _run_one(row["file"], row["expected"])
        results.append(r)
        print(f"\n── {r['file']} ({r['status']})")
        if r["status"] == "OK":
            for k in ("notice_type", "amount", "due_date", "risk"):
                print(f"   {k:12s}: {r[k]}")
        else:
            print(f"   {r.get('reason', '')}")

    done = [r for r in results if r["status"] == "OK"]
    if done:
        pct = lambda key: 100 * sum(r[key] for r in done) / len(done)  # noqa: E731
        print(f"\n── Summary ({len(done)}/{len(results)} files extracted)")
        print(f"   notice_type : {pct('_type_ok'):.0f} %")
        print(f"   amount      : {pct('_amt_ok'):.0f} %")
        print(f"   due_date    : {pct('_date_ok'):.0f} %")
        print(f"   risk        : {pct('_risk_ok'):.0f} %")


if __name__ == "__main__":
    main()
