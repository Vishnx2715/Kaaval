"""Kaaval API + web. Run: uvicorn app.main:app --host 0.0.0.0 --port 8000"""
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import config, db, explain, extract, guard, risk, validate, voice


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.init()
    task = asyncio.create_task(guard.loop())
    yield
    task.cancel()


app = FastAPI(title="Kaaval", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=config.WEB_DIR), name="static")
(config.DATA_DIR / "audio").mkdir(parents=True, exist_ok=True)
app.mount("/audio", StaticFiles(directory=config.DATA_DIR / "audio"), name="audio")


class Speak(BaseModel):
    text: str
    lang: str = "ta"


@app.post("/api/tts")
def text_to_speech(body: Speak):
    """Any Tamil or English sentence -> audio URL (Sarvam) or browser fallback."""
    return voice.tts(body.text[:2000], body.lang)


@app.get("/")
def index():
    return FileResponse(config.WEB_DIR / "index.html")


@app.get("/api/status")
def status():
    return config.key_status()


@app.get("/api/handoff")
def handoff():
    return risk._handoff_contacts()


@app.get("/api/samples")
def samples():
    return [{"id": s["id"], "label_ta": s["label_ta"], "lines": s["lines"]} for s in extract.load_samples()]


def _notice_payload(nid: str, source: str, ext: dict, lines=None) -> dict:
    return {
        "id": nid,
        "source": source,
        "extraction": ext,
        "checks": validate.check(ext),
        "risk": risk.assess(ext),
        "lines": lines,
    }


@app.post("/api/notices")
async def create_notice(photo: UploadFile | None = File(None), sample_id: str | None = Form(None)):
    """Photo upload (live mode) or a demo sample id."""
    if sample_id:
        ext = extract.sample_extraction(sample_id)
        if ext is None:
            raise HTTPException(404, "sample not found")
        lines = next(s["lines"] for s in extract.load_samples() if s["id"] == sample_id)
        nid = db.add_notice(f"sample:{sample_id}", ext)
        return _notice_payload(nid, "sample", ext, lines)

    if photo is None:
        raise HTTPException(400, "send a photo or sample_id")
    if config.DEMO_MODE:
        raise HTTPException(503, "key not set: photo reading needs GEMINI_API_KEY and LLM_MODEL. Try a sample notice.")
    image = await photo.read()
    try:
        ext = extract.extract(image, photo.content_type or "image/jpeg")
    except extract.KeyNotSet as e:
        raise HTTPException(503, f"key not set: {e}")
    except Exception as e:
        raise HTTPException(502, f"Could not read notice: {e}")
    nid = db.add_notice("photo", ext)
    return _notice_payload(nid, "photo", ext)


class Confirm(BaseModel):
    amount: float | None = None
    due_date: str | None = None
    lang: str = "ta"


@app.post("/api/notices/{nid}/confirm")
def confirm(nid: str, body: Confirm):
    """User confirmed (or corrected) the read-back values."""
    notice = db.get_notice(nid)
    if not notice:
        raise HTTPException(404, "notice not found")
    final = {"amount": body.amount, "due_date": body.due_date}
    db.confirm_notice(nid, final)
    ext = notice["extraction"]
    result = {"explanation": explain.explain(final, ext.get("notice_type"), body.lang), "risk": risk.assess(ext)}
    result["voice"] = voice.tts(result["explanation"]["summary"], body.lang)
    return result


@app.post("/api/notices/{nid}/remind")
def remind(nid: str):
    notice = db.get_notice(nid)
    if not notice or not notice["final"] or not notice["final"].get("due_date"):
        raise HTTPException(400, "confirm the notice with a due date first")
    guard.schedule(nid, notice["final"]["due_date"])
    return {"reminders": db.list_reminders(nid), "telephony": config.key_status()["telephony"]}


class FireBody(BaseModel):
    lang: str = "ta"


@app.post("/api/reminders/{rid}/fire")
def fire_now(rid: str, body: FireBody | None = None):
    """Demo helper: deliver a reminder now instead of waiting for day -3."""
    rem = next((r for r in db.list_reminders() if r["id"] == rid), None)
    if not rem:
        raise HTTPException(404, "reminder not found")
    lang = body.lang if body else "ta"
    out = guard.fire(rem, lang)
    out["voice"] = voice.tts(out["script"], lang)
    return out


class Answer(BaseModel):
    text: str
    lang: str = "ta"


@app.post("/api/reminders/{rid}/answer")
def answer(rid: str, body: Answer):
    yn = voice.yes_no(body.text)
    db.set_reminder_status(rid, "answered", body.text)
    if body.lang == "en":
        reply = "Thank you. Please keep your receipt safe." if yn == "yes" else "Okay. I will remind you again tomorrow."
    else:
        reply = "நன்றி. ரசீதை பத்திரமாக வைத்துக்கொள்ளுங்கள்." if yn == "yes" else "சரி. நாளை மீண்டும் நினைவூட்டுகிறேன்."
    return {"understood": yn, "reply": reply, "reply_ta": reply, "voice": voice.tts(reply, body.lang)}


def spoken_amount(text: str) -> float | None:
    """'2780', '2,780 ரூபாய்' -> 2780. Digits only; Tamil number words are a TODO."""
    import re
    m = re.search(r"\d[\d,]*(?:\.\d+)?", text or "")
    return float(m.group().replace(",", "")) if m else None


@app.post("/api/stt")
async def speech_to_text(audio: UploadFile = File(...), hint: str | None = Form(None), lang: str = Form("ta")):
    data = await audio.read()
    out = voice.stt(data, audio.content_type or "audio/webm", hint, lang)
    out["yes_no"] = voice.yes_no(out["text"])
    out["amount"] = spoken_amount(out["text"])
    return out
