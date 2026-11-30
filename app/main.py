"""Kaaval API + web. Run: uvicorn app.main:app --host 0.0.0.0 --port 8000"""
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, Form, HTTPException, Response, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import ask, config, db, explain, extract, guard, risk, validate, voice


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
UPLOAD_DIR = config.DATA_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


class Speak(BaseModel):
    text: str
    lang: str = "ta"
    pace: float = 0.9


@app.post("/api/tts")
def text_to_speech(body: Speak):
    """Any Tamil or English sentence -> audio URL (Sarvam) or browser fallback."""
    return voice.tts(body.text[:2000], body.lang, pace=body.pace)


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


def _sample_lines(source: str):
    if source.startswith("sample:"):
        sid = source.split(":", 1)[1]
        return next((s["lines"] for s in extract.load_samples() if s["id"] == sid), None)
    return None


def _image_url(nid: str) -> str | None:
    for ext in ("jpg", "pdf"):
        if (UPLOAD_DIR / f"{nid}.{ext}").exists():
            return f"/uploads/{nid}.{ext}"
    return None


def _notice_payload(nid: str, source: str, ext: dict, lines=None, final=None, created_at=None, completed: bool = False) -> dict:
    img = _image_url(nid)
    file_size = None
    if img:
        fp = UPLOAD_DIR / img.rsplit("/", 1)[-1]
        if fp.exists():
            file_size = fp.stat().st_size
    return {
        "id": nid,
        "source": "sample" if source.startswith("sample") else source,
        "created_at": created_at,
        "completed": bool(completed),
        "extraction": ext,
        "checks": validate.check(ext),
        "risk": risk.assess(ext),
        "lines": lines if lines is not None else _sample_lines(source),
        "image_url": img,
        "file_size": file_size,
        "final": final,
        "reminders": db.list_reminders(nid),
    }


@app.get("/api/notices")
def list_notices():
    """History for the dashboard, newest first."""
    out = []
    for n in db.list_notices():
        if n:
            out.append(_notice_payload(
                n["id"], n["source"], n["extraction"],
                final=n["final"], created_at=n["created_at"], completed=bool(n.get("completed", 0)),
            ))
    return out


@app.get("/api/notices/{nid}")
def get_notice(nid: str):
    n = db.get_notice(nid)
    if not n:
        raise HTTPException(404, "notice not found")
    return _notice_payload(
        n["id"], n["source"], n["extraction"],
        final=n["final"], created_at=n["created_at"], completed=bool(n.get("completed", 0)),
    )


@app.post("/api/notices")
async def create_notice(photo: UploadFile | None = File(None), sample_id: str | None = Form(None)):
    """Photo upload (live mode) or a demo sample id."""
    if sample_id:
        ext = extract.sample_extraction(sample_id)
        if ext is None:
            raise HTTPException(404, "sample not found")
        nid = db.add_notice(f"sample:{sample_id}", ext)
        return _notice_payload(nid, f"sample:{sample_id}", ext)

    if photo is None:
        raise HTTPException(400, {"code": "no_file", "message": "Send a photo or sample_id."})
    if not config.key_status()["extract"]:
        raise HTTPException(503, {"code": "key_not_set", "message": "Key not set: photo reading needs GEMINI_API_KEY and LLM_MODEL. Try a sample notice."})
    raw = await photo.read()
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(413, {"code": "too_big", "message": "Photo is larger than 15 MB."})
    try:
        image, mime = await asyncio.to_thread(extract.prepare_image, raw, photo.content_type or "image/jpeg")
        ext = await asyncio.to_thread(extract.extract, image, mime)
    except extract.KeyNotSet as e:
        raise HTTPException(503, {"code": "key_not_set", "message": f"Key not set: {e}"})
    except extract.ExtractError as e:
        print("[notice] extract failed:", e)
        raise HTTPException(502, {"code": e.code, "message": str(e)})
    except Exception as e:  # noqa: BLE001
        print("[notice] unexpected:", repr(e))
        raise HTTPException(500, {"code": "extract_failed", "message": f"Could not read notice: {e}"})
    nid = db.add_notice("photo", ext)
    (UPLOAD_DIR / f"{nid}.{'pdf' if mime == 'application/pdf' else 'jpg'}").write_bytes(image)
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
    return {"reminders": db.list_reminders(nid), "telephony": False}


@app.get("/api/reminders")
def all_reminders():
    """Every reminder with a short summary of its notice, for the Reminders screen."""
    out = []
    for r in db.list_reminders():
        n = db.get_notice(r["notice_id"])
        if not n:
            continue
        final = n["final"] or {}
        out.append({**r, "notice_type": n["extraction"].get("notice_type"),
                    "amount": final.get("amount"), "due_date": final.get("due_date")})
    return out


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


def _remove_upload(nid: str) -> None:
    for ext in ("jpg", "pdf"):
        p = UPLOAD_DIR / f"{nid}.{ext}"
        if p.exists():
            p.unlink(missing_ok=True)


class ManualNotice(BaseModel):
    notice_type: str = "other"
    authority: str | None = None
    amount: float | None = None
    due_date: str | None = None
    consequence: str | None = None


@app.post("/api/notices/manual")
def create_manual_notice(body: ManualNotice):
    """Create a notice manually without uploading a photo."""
    ext = extract.normalise({
        "notice_type": body.notice_type,
        "authority": body.authority,
        "amount": {"value": body.amount, "raw": f"₹{body.amount:,.0f}" if body.amount is not None else None, "confidence": 1.0, "bbox": None},
        "due_date": {"value": body.due_date, "raw": body.due_date, "confidence": 1.0, "bbox": None},
        "consequence": body.consequence,
        "risk": "high" if body.notice_type in ("court_summons", "tehsildar_notice") else "medium",
        "summary_en": body.consequence or body.authority or body.notice_type,
    })
    nid = db.add_notice("manual", ext)
    return _notice_payload(nid, "manual", ext)


class CompleteBody(BaseModel):
    completed: bool = True


@app.post("/api/notices/{nid}/complete")
def complete_notice(nid: str, body: CompleteBody):
    if not db.set_notice_completed(nid, body.completed):
        raise HTTPException(404, "notice not found")
    return {"id": nid, "completed": body.completed}


@app.delete("/api/notices/{nid}")
def delete_notice(nid: str):
    if not db.delete_notice(nid):
        raise HTTPException(404, "notice not found")
    _remove_upload(nid)
    return {"deleted": nid}


@app.delete("/api/notices")
def delete_notices(scope: str = "completed"):
    if scope not in ("samples", "completed", "all"):
        raise HTTPException(400, "scope must be 'samples', 'completed', or 'all'")
    ids = db.delete_notices_by_scope(scope)
    for nid in ids:
        _remove_upload(nid)
    return {"deleted": ids, "count": len(ids)}


@app.delete("/api/reminders/{rid}")
def delete_reminder(rid: str):
    if not db.delete_reminder(rid):
        raise HTTPException(404, "reminder not found")
    return {"deleted": rid}


@app.delete("/api/reminders")
def delete_reminders(scope: str = "answered"):
    if scope != "answered":
        raise HTTPException(400, "scope must be 'answered'")
    count = db.delete_completed_reminders()
    return {"deleted": count}


class AskBody(BaseModel):
    question: str
    lang: str = "ta"
    pace: float = 0.9


@app.post("/api/notices/{nid}/ask")
def ask_notice(nid: str, body: AskBody):
    notice = db.get_notice(nid)
    if not notice:
        raise HTTPException(404, "notice not found")
    return ask.ask(notice, body.question, lang=body.lang, pace=body.pace)


@app.get("/api/notices/{nid}/calendar.ics")
def calendar_ics(nid: str):
    notice = db.get_notice(nid)
    if not notice:
        raise HTTPException(404, "notice not found")
    ext = notice.get("extraction", {})
    fin = notice.get("final") or {}
    due = fin.get("due_date") or (ext.get("due_date") or {}).get("value")
    if not due:
        raise HTTPException(400, "Notice has no due date")

    amount = fin.get("amount") or (ext.get("amount") or {}).get("value")
    amt_text = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "Unspecified"
    ntype = ext.get("notice_type") or "Notice"

    types = explain.notice_types()
    info = types.get(ntype, types.get("other", {}))
    type_name = info.get("name_en", ntype)
    summary = f"Kaaval: {type_name} Due - {amt_text}"

    steps = info.get("next_steps_en", [])
    desc = f"Amount: {amt_text}\\nAuthority: {ext.get('authority', 'Office')}\\nSteps: {'; '.join(steps)}"

    from datetime import datetime, timezone
    dtstamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    due_clean = due.replace("-", "")

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Kaaval//Paper Guardian//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        f"UID:kaaval-{nid}@kaaval.app",
        f"DTSTAMP:{dtstamp}",
        f"DTSTART;VALUE=DATE:{due_clean}",
        f"DTEND;VALUE=DATE:{due_clean}",
        f"SUMMARY:{summary}",
        f"DESCRIPTION:{desc}",
        "BEGIN:VALARM",
        "TRIGGER:-P3D",
        "ACTION:DISPLAY",
        "DESCRIPTION:Reminder: 3 days before notice due date",
        "END:VALARM",
        "BEGIN:VALARM",
        "TRIGGER:-P1D",
        "ACTION:DISPLAY",
        "DESCRIPTION:Reminder: 1 day before notice due date",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR",
        "",
    ]
    ics_text = "\r\n".join(lines)
    return Response(
        content=ics_text,
        media_type="text/calendar; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="kaaval-{nid}.ics"'},
    )


class ProfileBody(BaseModel):
    name: str = ""
    phone: str = ""
    city: str = ""
    lang: str = "ta"
    notify_browser: bool = True
    auto_speak: bool = True
    registered: bool = True
    elder: bool = False


@app.get("/api/profile")
def get_profile():
    return db.get_profile()


@app.post("/api/profile")
def save_profile(body: ProfileBody):
    return db.save_profile(body.model_dump())


@app.post("/api/stt")
async def speech_to_text(audio: UploadFile = File(...), hint: str | None = Form(None), lang: str = Form("ta")):
    data = await audio.read()
    out = voice.stt(data, audio.content_type or "audio/webm", hint, lang)
    out["yes_no"] = voice.yes_no(out["text"])
    out["amount"] = spoken_amount(out["text"])
    return out
