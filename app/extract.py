"""Notice photo -> structured JSON.

Contract (every provider returns this shape):
{
  "notice_type": str | None,       # key in data/notice_types.json, e.g. "tneb_disconnection"
  "authority": str | None,
  "amount":   {"value": float | None, "raw": str | None, "confidence": float, "bbox": [ymin, xmin, ymax, xmax] | None},
  "due_date": {"value": "YYYY-MM-DD" | None, "raw": str | None, "confidence": float, "bbox": [...] | None},
  "consequence": str | None,
  "risk": "low" | "medium" | "high"
}
bbox is normalised 0-1000 over the image (Gemini's convention).
Rule: values come only from the letter. Not found -> null. Never guess.
"""
import json

from . import config

EXTRACT_PROMPT = """You read Indian government notices (Tamil or English).
Return ONLY JSON with this exact shape:
{"notice_type": one of [tneb_disconnection, property_tax_demand, court_summons, tehsildar_notice, other] or null,
 "authority": string or null,
 "amount": {"value": number or null, "raw": exact text from letter or null, "confidence": 0-1, "bbox": [ymin,xmin,ymax,xmax] 0-1000 or null},
 "due_date": {"value": "YYYY-MM-DD" or null, "raw": exact text from letter or null, "confidence": 0-1, "bbox": [ymin,xmin,ymax,xmax] 0-1000 or null},
 "consequence": short English sentence of what happens if ignored, as stated in the letter, or null,
 "risk": "low" | "medium" | "high"}
Rules:
- Copy amount and date ONLY from text printed on the letter. If not printed or unreadable, use null.
- Never compute, infer or guess a value. Lower confidence if the text is blurred.
- "amount" is the total amount the citizen must pay now.
- Court, eviction, arrest or recovery-of-property notices are "high" risk.
"""

EMPTY = {
    "notice_type": None,
    "authority": None,
    "amount": {"value": None, "raw": None, "confidence": 0.0, "bbox": None},
    "due_date": {"value": None, "raw": None, "confidence": 0.0, "bbox": None},
    "consequence": None,
    "risk": "low",
}


class KeyNotSet(RuntimeError):
    pass


def normalise(data: dict) -> dict:
    """Force any provider output into the contract shape."""
    out = json.loads(json.dumps(EMPTY))
    if not isinstance(data, dict):
        return out
    for k in ("notice_type", "authority", "consequence"):
        if data.get(k):
            out[k] = str(data[k])
    if data.get("risk") in ("low", "medium", "high"):
        out["risk"] = data["risk"]
    for field in ("amount", "due_date"):
        v = data.get(field) or {}
        if isinstance(v, dict):
            out[field]["value"] = v.get("value")
            out[field]["raw"] = v.get("raw")
            try:
                out[field]["confidence"] = max(0.0, min(1.0, float(v.get("confidence") or 0)))
            except (TypeError, ValueError):
                out[field]["confidence"] = 0.0
            bbox = v.get("bbox")
            if isinstance(bbox, list) and len(bbox) == 4:
                out[field]["bbox"] = [int(x) for x in bbox]
    if out["amount"]["value"] is not None:
        try:
            out["amount"]["value"] = float(str(out["amount"]["value"]).replace(",", ""))
        except ValueError:
            out["amount"]["value"] = None
            out["amount"]["confidence"] = 0.0
    return out


def _gemini(image: bytes, mime: str) -> dict:
    if not (config.GEMINI_API_KEY and config.LLM_MODEL):
        raise KeyNotSet("GEMINI_API_KEY or LLM_MODEL not set")
    # Imported here so the app starts even if the SDK is missing.
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=config.GEMINI_API_KEY)
    resp = client.models.generate_content(
        model=config.LLM_MODEL,
        contents=[types.Part.from_bytes(data=image, mime_type=mime), EXTRACT_PROMPT],
        config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0),
    )
    return json.loads(resp.text)


def _sarvam(image: bytes, mime: str) -> dict:
    if not config.SARVAM_API_KEY:
        raise KeyNotSet("SARVAM_API_KEY not set")
    # TODO: Sarvam Document AI (doc_ai extract job). Check current docs at docs.sarvam.ai
    # before writing this. It is job based (submit, poll), so slower than Gemini.
    raise NotImplementedError("Sarvam extraction not wired yet")


def extract(image: bytes, mime: str = "image/jpeg") -> dict:
    provider = _sarvam if config.EXTRACT_PROVIDER == "sarvam" else _gemini
    return normalise(provider(image, mime))


def load_samples() -> list[dict]:
    path = config.FIXTURES_DIR / "demo_notices.json"
    return json.loads(path.read_text(encoding="utf-8"))


def sample_extraction(sample_id: str) -> dict | None:
    for s in load_samples():
        if s["id"] == sample_id:
            return normalise(s["extraction"])
    return None
