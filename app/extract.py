"""Notice photo -> structured JSON.

Contract (every provider returns this shape):
{
  "notice_type": str | None,       # key in data/notice_types.json, e.g. "tneb_disconnection"
  "authority": str | None,
  "amount":   {"value": float | None, "raw": str | None, "confidence": float, "bbox": [ymin, xmin, ymax, xmax] | None},
  "due_date": {"value": "YYYY-MM-DD" | None, "raw": str | None, "confidence": float, "bbox": [...] | None},
  "consequence": str | None,
  "risk": "low" | "medium" | "high",
  "summary_en": str | None         # one line: what this paper is
}
bbox is normalised 0-1000 over the (already rotated) image.
Rule: values come only from the letter. Not found -> null. Never guess.

Debug a photo from the terminal:
    python -m app.extract path/to/photo.jpg
"""
import io
import json
import re
import sys
import time

from . import config

EXTRACT_PROMPT = """You read Indian government notices and bills (Tamil, English or both).
Return ONLY one JSON object with this exact shape:
{"notice_type": one of ["tneb_disconnection", "property_tax_demand", "court_summons", "tehsildar_notice", "other"] or null,
 "authority": issuing office as printed, or null,
 "amount": {"value": number or null, "raw": exact text from letter or null, "confidence": 0 to 1, "bbox": [ymin, xmin, ymax, xmax] or null},
 "due_date": {"value": "YYYY-MM-DD" or null, "raw": exact text from letter or null, "confidence": 0 to 1, "bbox": [ymin, xmin, ymax, xmax] or null},
 "consequence": short English sentence of what happens if ignored, only if printed, else null,
 "risk": "low" | "medium" | "high",
 "summary_en": one short English line saying what this paper is, or null}
Rules:
- Copy amount and date ONLY from text printed on the paper. If not printed or unreadable, use null. Never compute, infer or guess.
- "amount" is the total the citizen must pay now (e.g. "Amount payable", "செலுத்த வேண்டிய தொகை", "Net amount", "Total due").
- "due_date" is the last date to pay or respond (e.g. "Due date", "கடைசி தேதி", "Last date", "Disconnection date"). Indian dates are DD/MM/YYYY.
- An electricity bill (TNEB / TANGEDCO / TNPDCL) counts as "tneb_disconnection".
- bbox: box around the printed value on THIS image, integers normalised 0-1000, order [ymin, xmin, ymax, xmax].
- Lower confidence when the text is blurred, cut off or handwritten.
- Court, eviction, arrest or property-recovery papers are "high" risk.
- If the image is not a notice or bill at all, return nulls and notice_type null.
"""

EMPTY = {
    "notice_type": None,
    "authority": None,
    "amount": {"value": None, "raw": None, "confidence": 0.0, "bbox": None},
    "due_date": {"value": None, "raw": None, "confidence": 0.0, "bbox": None},
    "consequence": None,
    "risk": "low",
    "summary_en": None,
}

MAX_SIDE = 1200  # px. 1200px is enough for Gemini to read text; smaller = faster API + lower latency.


class KeyNotSet(RuntimeError):
    pass


class ExtractError(RuntimeError):
    """Readable reason for the user. `code` lets the UI pick a translated message."""

    def __init__(self, message: str, code: str = "extract_failed"):
        super().__init__(message)
        self.code = code


# ---------- image ----------
def prepare_image(data: bytes, mime: str) -> tuple[bytes, str]:
    """Rotate by EXIF, convert HEIC/PNG/WebP to JPEG, shrink. PDFs pass through.

    Returns (bytes, mime). The SAME bytes are shown in the browser, so the
    bounding boxes Gemini returns line up with what the user sees.
    """
    if not data:
        raise ExtractError("The file is empty.", "empty_file")
    if mime == "application/pdf" or data[:4] == b"%PDF":
        return data, "application/pdf"
    try:
        from PIL import Image, ImageOps
        try:  # iPhone photos
            from pillow_heif import register_heif_opener
            register_heif_opener()
        except ImportError:
            pass
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img)
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        img.thumbnail((MAX_SIDE, MAX_SIDE))
        out = io.BytesIO()
        img.save(out, format="JPEG", quality=88)
        return out.getvalue(), "image/jpeg"
    except ExtractError:
        raise
    except Exception as exc:  # noqa: BLE001
        raise ExtractError(f"Could not open this image ({exc}). Try a JPG or PNG photo.", "bad_image")


# ---------- parsing ----------
def _parse_json(text: str | None):
    if not text:
        raise ExtractError("The AI returned an empty answer. Try again with a clearer photo.", "empty_answer")
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(.*?)```", text, re.S)
    if fence:
        text = fence.group(1).strip()
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        m = re.search(r"\{.*\}", text, re.S)
        if not m:
            raise ExtractError("The AI answer was not readable. Try again.", "bad_answer")
        data = json.loads(m.group())
    if isinstance(data, list):  # some models wrap the object in a list
        data = data[0] if data else {}
    return data


def _to_number(v):
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v)
    # "Rs. 1,845.00" / "₹ 1,20,000" / "1845/-" -> first number in the text
    m = re.search(r"\d[\d,]*(?:\.\d+)?", str(v))
    try:
        return float(m.group().replace(",", "")) if m else None
    except ValueError:
        return None


def _to_iso_date(v):
    """Accept YYYY-MM-DD, or DD/MM/YYYY / DD-MM-YYYY / DD.MM.YYYY (Indian order)."""
    if not v:
        return None
    s = str(v).strip()
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", s):
        return s
    m = re.fullmatch(r"(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})", s)
    if m:
        d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        y = y + 2000 if y < 100 else y
        if 1 <= mo <= 12 and 1 <= d <= 31:
            return f"{y:04d}-{mo:02d}-{d:02d}"
    return None


def normalise(data: dict) -> dict:
    """Force any provider output into the contract shape."""
    out = json.loads(json.dumps(EMPTY))
    if not isinstance(data, dict):
        return out
    for k in ("notice_type", "authority", "consequence", "summary_en"):
        if data.get(k):
            out[k] = str(data[k])
    if out["notice_type"] not in (None, "tneb_disconnection", "property_tax_demand", "court_summons", "tehsildar_notice", "other"):
        out["notice_type"] = "other"
    if data.get("risk") in ("low", "medium", "high"):
        out["risk"] = data["risk"]
    for field in ("amount", "due_date"):
        v = data.get(field) or {}
        if not isinstance(v, dict):
            v = {"value": v, "confidence": 0.5}
        out[field]["raw"] = v.get("raw")
        try:
            out[field]["confidence"] = max(0.0, min(1.0, float(v.get("confidence") or 0)))
        except (TypeError, ValueError):
            out[field]["confidence"] = 0.0
        bbox = v.get("bbox") or v.get("box_2d")
        if isinstance(bbox, list) and len(bbox) == 4:
            try:
                b = [max(0, min(1000, int(float(x)))) for x in bbox]
                if b[2] > b[0] and b[3] > b[1]:
                    out[field]["bbox"] = b
            except (TypeError, ValueError):
                pass
    out["amount"]["value"] = _to_number((data.get("amount") or {}).get("value") if isinstance(data.get("amount"), dict) else data.get("amount"))
    raw_date = (data.get("due_date") or {}).get("value") if isinstance(data.get("due_date"), dict) else data.get("due_date")
    out["due_date"]["value"] = _to_iso_date(raw_date)
    if raw_date and not out["due_date"]["value"]:
        out["due_date"]["confidence"] = 0.0
    if out["amount"]["value"] is None:
        out["amount"]["confidence"] = 0.0
    return out


# ---------- providers ----------
def _models() -> list[str]:
    models = [config.LLM_MODEL] + [m for m in config.LLM_FALLBACK_MODELS if m != config.LLM_MODEL]
    return [m for m in models if m]


def _friendly_gemini_error(exc: Exception) -> tuple[str, str, bool]:
    """(message, code, try_next_model)."""
    s = str(exc)
    low = s.lower()
    if "api key not valid" in low or "api_key_invalid" in low or "permission_denied" in low or " 401" in s or " 403" in s:
        return "Gemini rejected the API key. Check GEMINI_API_KEY in .env.", "bad_key", False
    if "not found" in low or " 404" in s or "is not supported" in low:
        return f"Model '{config.LLM_MODEL}' not available for this key.", "bad_model", True
    if "resource_exhausted" in low or "quota" in low or " 429" in s:
        return "Gemini free-tier limit reached. Wait a minute and try again.", "rate_limit", True
    if "unavailable" in low or "overloaded" in low or " 503" in s or " 500" in s or "deadline" in low or "timeout" in low:
        return "Gemini is busy right now. Try again in a few seconds.", "busy", True
    return f"Gemini error: {s[:200]}", "extract_failed", False


def _gemini(image: bytes, mime: str) -> dict:
    if not (config.GEMINI_API_KEY and config.LLM_MODEL):
        raise KeyNotSet("GEMINI_API_KEY or LLM_MODEL not set")
    try:
        from google import genai
        from google.genai import types
    except ImportError as exc:
        raise ExtractError("google-genai is not installed. Run: pip install -r requirements.txt", "sdk_missing") from exc

    client = genai.Client(
        api_key=config.GEMINI_API_KEY,
        http_options=types.HttpOptions(timeout=40_000),
    )
    last: tuple[str, str] = ("Could not read the notice.", "extract_failed")
    models = _models()
    for idx, model in enumerate(models):
        is_last = idx == len(models) - 1
        for attempt in range(2):
            try:
                resp = client.models.generate_content(
                    model=model,
                    contents=[types.Part.from_bytes(data=image, mime_type=mime), EXTRACT_PROMPT],
                    config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0),
                )
                data = _parse_json(getattr(resp, "text", None))
                if isinstance(data, dict):
                    data["_model"] = model
                return data
            except ExtractError as exc:
                last = (str(exc), exc.code)
                if attempt == 0:
                    continue
                break
            except Exception as exc:  # noqa: BLE001
                msg, code, next_model = _friendly_gemini_error(exc)
                print(f"[extract] {model} attempt {attempt + 1}: {exc}", file=sys.stderr)
                last = (msg, code)
                if code == "busy" and attempt == 0 and is_last:
                    time.sleep(1.0)
                    continue
                if not next_model:
                    raise ExtractError(msg, code) from exc
                break  # try next model
    raise ExtractError(*last)


def _sarvam(image: bytes, mime: str) -> dict:
    if not config.SARVAM_API_KEY:
        raise KeyNotSet("SARVAM_API_KEY not set")
    # TODO: Sarvam Document AI (doc_ai extract job). Check current docs at docs.sarvam.ai.
    raise ExtractError("Sarvam extraction is not wired yet. Set EXTRACT_PROVIDER=gemini.", "not_implemented")


def extract(image: bytes, mime: str = "image/jpeg") -> dict:
    """image must already be prepared with prepare_image()."""
    provider = _sarvam if config.EXTRACT_PROVIDER == "sarvam" else _gemini
    raw = provider(image, mime)
    out = normalise(raw)
    out["model"] = raw.get("_model") if isinstance(raw, dict) else None
    return out


def load_samples() -> list[dict]:
    path = config.FIXTURES_DIR / "demo_notices.json"
    return json.loads(path.read_text(encoding="utf-8"))


def sample_extraction(sample_id: str) -> dict | None:
    for s in load_samples():
        if s["id"] == sample_id:
            return normalise(s["extraction"])
    return None


if __name__ == "__main__":  # python -m app.extract photo.jpg
    import mimetypes
    from pathlib import Path

    if len(sys.argv) < 2:
        print("usage: python -m app.extract path/to/photo.jpg")
        sys.exit(1)
    p = Path(sys.argv[1])
    print("model:", config.LLM_MODEL, "| fallbacks:", config.LLM_FALLBACK_MODELS, "| key set:", bool(config.GEMINI_API_KEY))
    try:
        img, mt = prepare_image(p.read_bytes(), mimetypes.guess_type(p.name)[0] or "image/jpeg")
        print(f"prepared {len(img) // 1024} KB as {mt}")
        print(json.dumps(extract(img, mt), ensure_ascii=False, indent=2))
    except (ExtractError, KeyNotSet) as e:
        print("FAILED:", e)
        sys.exit(2)
