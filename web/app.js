// Kaaval front end. Vanilla JS, no build step.
const $ = (id) => document.getElementById(id);
const TA_MONTHS = ["ஜனவரி","பிப்ரவரி","மார்ச்","ஏப்ரல்","மே","ஜூன்","ஜூலை","ஆகஸ்ட்","செப்டம்பர்","அக்டோபர்","நவம்பர்","டிசம்பர்"];
const TYPE_TA = {
  tneb_disconnection: "மின் இணைப்பு துண்டிப்பு அறிவிப்பு",
  property_tax_demand: "சொத்து வரி கேட்பு அறிவிப்பு",
  court_summons: "நீதிமன்ற அழைப்பாணை",
  tehsildar_notice: "வட்டாட்சியர் அலுவலக அறிவிப்பு",
  other: "அரசு அறிவிப்பு",
};

const state = { status: null, notice: null, photoUrl: null, lastSpeech: "", risk: null };

// ---------- helpers ----------
async function api(path, opts = {}) {
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);
  return data;
}
const postJSON = (path, body) => api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
const fmtAmount = (v) => (v == null ? "—" : "₹" + Number(v).toLocaleString("en-IN"));
function fmtDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${TA_MONTHS[m - 1]} ${y}`;
}
function banner(msg) { const b = $("banner"); b.textContent = msg || ""; b.hidden = !msg; }

let DEMO_MSG = "";
function demoMessage(s) {
  const missing = [];
  if (!s.extract) missing.push("photo reading needs GEMINI_API_KEY + LLM_MODEL (use a sample notice)");
  if (!s.voice) missing.push("Tamil voice uses the browser until SARVAM_API_KEY is set");
  return missing.length ? "Key not set: " + missing.join("; ") + "." : "";
}
function show(name) {
  banner(DEMO_MSG);
  document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== `screen-${name}`));
  document.querySelectorAll(".nav").forEach((n) => n.classList.toggle("active",
    n.dataset.go === name || (n.dataset.go === "home" && ["readback", "explain"].includes(name))));
  window.scrollTo(0, 0);
}

// Speak: server audio (Sarvam) when available, else the browser's own Tamil voice.
let currentAudio = null;
async function speakText(text) {
  try { speak(await postJSON("/api/tts", { text })); }
  catch { speak({ text, audio_url: null }); }
}
function speak(voice) {
  if (!voice) return;
  state.lastSpeech = voice;
  const dot = document.querySelector(".speaking");
  if (currentAudio) currentAudio.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  if (voice.audio_url) {
    currentAudio = new Audio(voice.audio_url);
    currentAudio.onplay = () => dot && dot.classList.add("on");
    currentAudio.onended = () => dot && dot.classList.remove("on");
    currentAudio.play().catch(() => banner("ஒலியை இயக்க திரையில் ஒருமுறை தட்டுங்கள்."));
    return;
  }
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(voice.text);
  u.lang = "ta-IN"; u.rate = 0.9;
  u.onstart = () => dot && dot.classList.add("on");
  u.onend = () => dot && dot.classList.remove("on");
  speechSynthesis.speak(u);
}

// Record a few seconds of audio and send it to /api/stt.
async function listen(button, labelEl, hint) {
  const old = labelEl.textContent;
  try {
    let blob = new Blob([], { type: "audio/webm" });
    if (navigator.mediaDevices?.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream); const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      const done = new Promise((r) => (rec.onstop = r));
      button.classList.add("recording"); labelEl.textContent = "கேட்கிறேன்…";
      rec.start(); await new Promise((r) => setTimeout(r, 3000)); rec.stop(); await done;
      stream.getTracks().forEach((t) => t.stop());
      blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
    }
    const fd = new FormData(); fd.append("audio", blob, "speech.webm");
    if (hint) fd.append("hint", hint);
    return await api("/api/stt", { method: "POST", body: fd });
  } catch (e) {
    banner("மைக் வேலை செய்யவில்லை. பொத்தானை அழுத்துங்கள். (" + e.message + ")");
    return null;
  } finally {
    button.classList.remove("recording"); labelEl.textContent = old;
  }
}

// ---------- 1. upload ----------
async function loadStatus() {
  state.status = await api("/api/status");
  const s = state.status;
  DEMO_MSG = demoMessage(s); banner(DEMO_MSG);
  if (!s.extract) $("photoHint").textContent = "key not set: மாதிரி கடிதம் பயன்படுத்துங்கள்";
  $("micLabel").textContent = s.voice ? "பேசிச் சொல்லுங்கள் (ஆம் / இல்லை / தொகை)" : "பேசிச் சொல்லுங்கள் (demo)";
}

async function loadSamples() {
  const list = await api("/api/samples");
  const box = $("samples"); box.innerHTML = "";
  list.forEach((s) => {
    const b = document.createElement("button");
    b.className = "sample"; b.textContent = s.label_ta;
    b.onclick = () => openSample(s.id);
    box.appendChild(b);
  });
}

async function openSample(id) {
  const fd = new FormData(); fd.append("sample_id", id);
  state.photoUrl = null;
  try { readback(await api("/api/notices", { method: "POST", body: fd })); }
  catch (e) { banner(e.message); }
}

$("photo").addEventListener("change", async (ev) => {
  const file = ev.target.files[0]; if (!file) return;
  state.photoUrl = URL.createObjectURL(file);
  const fd = new FormData(); fd.append("photo", file);
  $("photoHint").textContent = "படிக்கிறேன்…";
  try { readback(await api("/api/notices", { method: "POST", body: fd })); }
  catch (e) { banner(e.message); }
  finally { $("photoHint").textContent = "வெளிச்சத்தில் எடுங்கள்"; ev.target.value = ""; }
});

// ---------- 2. read-back ----------
function renderPaper(n) {
  const p = $("paper"); p.innerHTML = "";
  const ext = n.extraction;
  if (n.lines) {
    const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = "SAMPLE NOTICE";
    p.appendChild(tag);
    n.lines.forEach((l) => {
      const d = document.createElement("div");
      d.textContent = l.text;
      if (l.style === "title") d.className = "title";
      if (l.field) d.className = "hl";
      p.appendChild(d);
    });
    return;
  }
  const wrap = document.createElement("div"); wrap.className = "photo-wrap";
  const img = document.createElement("img"); img.src = state.photoUrl; img.alt = "உங்கள் கடிதம்";
  wrap.appendChild(img);
  ["amount", "due_date"].forEach((f) => {
    const b = ext[f].bbox; if (!b) return; // [ymin,xmin,ymax,xmax] 0-1000
    const box = document.createElement("div"); box.className = "box";
    Object.assign(box.style, { top: b[0] / 10 + "%", left: b[1] / 10 + "%", height: (b[2] - b[0]) / 10 + "%", width: (b[3] - b[1]) / 10 + "%" });
    wrap.appendChild(box);
  });
  p.appendChild(wrap);
}

function readback(n) {
  state.notice = n;
  const ext = n.extraction, chk = n.checks;
  $("typePill").textContent = TYPE_TA[ext.notice_type] || TYPE_TA.other;
  $("rbAmount").textContent = fmtAmount(ext.amount.value);
  $("rbDate").textContent = fmtDate(ext.due_date.value);
  $("rbAmountWarn").hidden = !(chk.needs_confirm.includes("amount") || chk.flags.includes("amount_implausible"));
  $("rbDateWarn").hidden = !(chk.needs_confirm.includes("due_date") || chk.flags.includes("date_past"));
  $("rbConsequence").textContent = chk.ask_officer ? "சில விவரங்கள் கடிதத்தில் தெளிவாக இல்லை. அலுவலகத்தில் கேட்டு உறுதி செய்யுங்கள்." : "";
  $("fixForm").hidden = true;
  $("fixAmount").value = ext.amount.value ?? "";
  $("fixDate").value = ext.due_date.value ?? "";
  renderPaper(n);
  show("readback");

  const parts = [];
  if (ext.amount.value != null) parts.push(`தொகை ${Number(ext.amount.value).toLocaleString("en-IN")} ரூபாய்`);
  if (ext.due_date.value) parts.push(`கடைசி தேதி ${fmtDate(ext.due_date.value)}`);
  speakText(`நான் படித்தது: ${parts.join(", ")}. இது சரியா?`);
}

async function confirmValues(amount, due) {
  try {
    const out = await postJSON(`/api/notices/${state.notice.id}/confirm`, { amount, due_date: due });
    explainScreen(out);
  } catch (e) { banner(e.message); }
}

$("yesBtn").onclick = () => {
  const e = state.notice.extraction;
  if (!$("rbAmountWarn").hidden || !$("rbDateWarn").hidden) {
    $("fixForm").hidden = false; $("fixAmount").focus();
    speakText("இந்த மதிப்பு உறுதியாகத் தெரியவில்லை. கடிதத்தைப் பார்த்து சரியான தொகையைச் சொல்லுங்கள்.");
    return;
  }
  confirmValues(e.amount.value, e.due_date.value);
};
$("noBtn").onclick = () => { $("fixForm").hidden = false; $("fixAmount").focus(); };
$("fixForm").onsubmit = (ev) => {
  ev.preventDefault();
  const a = $("fixAmount").value; const d = $("fixDate").value;
  confirmValues(a === "" ? null : Number(a), d || null);
};
$("micBtn").onclick = async () => {
  const r = await listen($("micBtn"), $("micLabel"));
  if (!r) return;
  // While the correction form is open, a spoken number fills the amount.
  if (!$("fixForm").hidden && r.amount != null) {
    $("fixAmount").value = r.amount;
    speakText(`${Number(r.amount).toLocaleString("en-IN")} ரூபாய். சரியா? சேமி அழுத்துங்கள்.`);
    return;
  }
  if (r.yes_no === "yes") $("yesBtn").click();
  else if (r.yes_no === "no") $("noBtn").click();
  else if (r.amount != null) { $("fixForm").hidden = false; $("fixAmount").value = r.amount; }
  else banner(r.text ? `புரியவில்லை: “${r.text}”. மீண்டும் சொல்லுங்கள்.` : "குரல் கேட்கவில்லை. மீண்டும் பேசுங்கள்.");
};

// ---------- 3. explain ----------
function explainScreen(out) {
  const ex = out.explanation;
  state.risk = out.risk;
  $("exTitle").textContent = ex.title_ta;
  $("exSummary").textContent = ex.summary_ta;
  $("exSteps").innerHTML = "";
  ex.next_steps_ta.forEach((s) => { const li = document.createElement("li"); li.textContent = s; $("exSteps").appendChild(li); });
  $("humanCard").hidden = !out.risk.needs_human;
  fillContacts($("contacts"), out.risk.contacts);
  show("explain");
  speak(out.voice);
}
function fillContacts(ul, contacts) {
  ul.innerHTML = "";
  (contacts || []).forEach((c) => {
    const li = document.createElement("li");
    li.textContent = `${c.name_ta}: ${c.what}. ${c.contact}`;
    ul.appendChild(li);
  });
}
$("replayBtn").onclick = () => speak(state.lastSpeech);

// ---------- 4. reminders ----------
$("remindBtn").onclick = async () => {
  try {
    const out = await postJSON(`/api/notices/${state.notice.id}/remind`);
    renderReminders(out.reminders, out.telephony);
    show("reminders");
  } catch (e) { banner(e.message); }
};

function renderReminders(list, telephony) {
  const ul = $("reminderList"); ul.innerHTML = "";
  if (!list.length) { ul.innerHTML = '<li class="muted">கடைசி தேதி மிக அருகில். நினைவூட்டல் தேவையில்லை.</li>'; return; }
  list.forEach((r) => {
    const li = document.createElement("li");
    const when = new Date(r.fire_at).toLocaleString("ta-IN", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    li.innerHTML = `<span><strong>${r.label === "day_minus_3" ? "3 நாள் முன்" : "1 நாள் முன்"}</strong><br><span class="muted">${when} · ${r.status}</span></span>`;
    const b = document.createElement("button");
    b.className = "btn outline"; b.textContent = "இப்போதே சோதிக்க (demo)";
    b.onclick = () => fireReminder(r.id);
    li.appendChild(b); ul.appendChild(li);
  });
  const first = list.find((r) => r.status === "scheduled");
  if (first) $("nextReminder").querySelector("strong").textContent = new Date(first.fire_at).toLocaleDateString("ta-IN", { day: "numeric", month: "long" }) + " · அழைப்பு";
}

async function fireReminder(id) {
  const out = await postJSON(`/api/reminders/${id}/fire`);
  $("callCard").hidden = false; $("callCard").dataset.rid = id;
  $("callChannel").textContent = out.channel === "call" ? "தொலைபேசி அழைப்பு" : "அழைப்பு (simulated: telephony key not set)";
  $("callScript").textContent = out.script;
  $("callReply").hidden = true;
  speak(out.voice);
}
async function answerCall(text) {
  const out = await postJSON(`/api/reminders/${$("callCard").dataset.rid}/answer`, { text });
  $("callReply").textContent = `“${text}” → ${out.reply_ta}`; $("callReply").hidden = false;
  speak(out.voice);
}
document.querySelectorAll("[data-answer]").forEach((b) => (b.onclick = () => answerCall(b.dataset.answer)));
$("callMic").onclick = async () => {
  const r = await listen($("callMic"), $("callMicLabel"));
  if (r && r.text) answerCall(r.text);
  else if (r) banner("குரல் கேட்கவில்லை. மீண்டும் பேசுங்கள்.");
};

// ---------- nav ----------
document.querySelectorAll(".nav").forEach((n) => (n.onclick = async () => {
  if (n.dataset.go === "help") {
    const c = await fetch("/api/handoff").then((r) => r.json()).catch(() => []);
    fillContacts($("helpContacts"), c);
  }
  show(n.dataset.go);
}));

loadStatus().then(loadSamples).catch((e) => banner(e.message));
show("home");
