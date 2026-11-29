// Kaaval front end. Vanilla JS, no build step.
const $ = (id) => document.getElementById(id);
const TA_MONTHS = ["ஜனவரி","பிப்ரவரி","மார்ச்","ஏப்ரல்","மே","ஜூன்","ஜூலை","ஆகஸ்ட்","செப்டம்பர்","அக்டோபர்","நவம்பர்","டிசம்பர்"];
const EN_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const TYPE_LABELS = {
  ta: {
    tneb_disconnection: "மின் இணைப்பு துண்டிப்பு அறிவிப்பு",
    property_tax_demand: "சொத்து வரி கேட்பு அறிவிப்பு",
    court_summons: "நீதிமன்ற அழைப்பாணை",
    tehsildar_notice: "வட்டாட்சியர் அலுவலக அறிவிப்பு",
    other: "அரசு அறிவிப்பு",
  },
  en: {
    tneb_disconnection: "Electricity Disconnection Notice",
    property_tax_demand: "Property Tax Demand Notice",
    court_summons: "Court Summons",
    tehsildar_notice: "Tahsildar Office Notice",
    other: "Government Notice",
  },
};
const SAMPLE_EN = {
  tneb_sample: "Electricity Bill Notice (Sample)",
  tax_sample_misread: "Property Tax (Sample · Misread)",
  court_sample: "Court Summons (Sample)",
};
const I18N = {
  ta: {
    nav_home: "புதிய கடிதம்", nav_reminders: "நினைவூட்டல்கள்", nav_family: "குடும்பம்", soon: "விரைவில்", nav_help: "மனித உதவி",
    next_rem_label: "அடுத்த நினைவூட்டல்", none: "இல்லை",
    step1: "படி 1 / 4 · கடிதம்", home_title: "கடிதத்தின் படம் அனுப்புங்கள்", home_lead: "காவல் உங்கள் கடிதத்தைப் படித்து, தமிழில் சொல்லும்.",
    photo_cta: "படம் எடுக்கவும் / தேர்வு செய்யவும்", photo_hint: "வெளிச்சத்தில் எடுங்கள்", photo_sub: "Drag & drop or click · JPG, PNG, PDF",
    samples_title: "மாதிரி கடிதங்கள்", samples_sub: "Demo samples · no keys needed",
    step2: "படி 2 / 4 · சரிபார்ப்பு", rb_title: "நான் படித்தது சரியா?", speaking: "காவல் பேசுகிறது…",
    amount_label: "தொகை", date_label: "கடைசி தேதி",
    amount_warn: "சரியாகப் படிக்க முடியவில்லை. கடிதத்தைப் பார்த்து உறுதி செய்யுங்கள்.",
    date_warn: "தேதி உறுதியாகத் தெரியவில்லை.",
    yes_btn: "ஆம், சரி", no_btn: "இல்லை",
    fix_title: "சரியான விவரம்", fix_amount: "தொகை (₹)", fix_date: "கடைசி தேதி", save_btn: "சேமி",
    step3: "படி 3 / 4 · விளக்கம்", replay_btn: "மீண்டும் கேளுங்கள்", next_steps_title: "அடுத்து என்ன செய்யலாம்",
    disclaimer: "இது சட்ட ஆலோசனை அல்ல. முடிவு உங்களுடையது.",
    human_title: "இதற்கு மனித உதவி தேவை", human_desc: "இது முக்கியமான கடிதம். இலவச உதவி கிடைக்கும் இடங்கள்:",
    remind_btn: "நினைவூட்டல் அமைக்கவும்",
    step4: "படி 4 / 4 · காவல்", rem_title: "நான் நினைவூட்டுவேன்", rem_lead: "கடைசி தேதிக்கு 3 நாள் மற்றும் 1 நாள் முன்பு அழைப்பேன்.",
    rem_empty: "நினைவூட்டல் இல்லை", paid_yes: "ஆம், கட்டிவிட்டேன்", paid_no: "இன்னும் இல்லை",
    call_mic: "பேசி பதில் சொல்லுங்கள்", help_title: "மனித உதவி",
    help_note: "Contacts marked VERIFY must be checked by hand before the demo.",
  },
  en: {
    nav_home: "New Notice", nav_reminders: "Reminders", nav_family: "Family", soon: "Soon", nav_help: "Human Help",
    next_rem_label: "Next Reminder", none: "None",
    step1: "Step 1 / 4 · Notice", home_title: "Upload a photo of your notice", home_lead: "Kaaval will read your letter and explain it in English.",
    photo_cta: "Take / Choose Photo", photo_hint: "Take in good lighting", photo_sub: "Drag & drop or click · JPG, PNG, PDF",
    samples_title: "Sample Notices", samples_sub: "Demo samples · no keys needed",
    step2: "Step 2 / 4 · Read-back", rb_title: "Did I read this right?", speaking: "Kaaval is speaking…",
    amount_label: "Amount", date_label: "Due Date",
    amount_warn: "Could not read clearly. Please check the letter and confirm.",
    date_warn: "Due date is uncertain.",
    yes_btn: "Yes, correct", no_btn: "No",
    fix_title: "Correct Details", fix_amount: "Amount (₹)", fix_date: "Due Date", save_btn: "Save",
    step3: "Step 3 / 4 · Explanation", replay_btn: "Listen again", next_steps_title: "What you can do next",
    disclaimer: "This is not legal advice. The final decision is yours.",
    human_title: "Human help is needed", human_desc: "This is an important notice. Free help is available at:",
    remind_btn: "Set Reminder",
    step4: "Step 4 / 4 · Guard", rem_title: "I will remind you", rem_lead: "I will call 3 days and 1 day before the due date.",
    rem_empty: "No reminders yet", paid_yes: "Yes, I paid", paid_no: "Not yet",
    call_mic: "Reply by voice", help_title: "Human Help",
    help_note: "Contacts marked VERIFY must be checked by hand before the demo.",
  },
};

const state = {
  lang: localStorage.getItem("kaaval_lang") === "en" ? "en" : "ta",
  status: null, notice: null, samples: [], photoUrl: null, lastSpeech: "", risk: null,
  explainOut: null, reminders: null, telephony: false,
};
const t = (k) => (I18N[state.lang] || I18N.ta)[k] || k;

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
  const months = state.lang === "en" ? EN_MONTHS : TA_MONTHS;
  return `${d} ${months[m - 1]} ${y}`;
}
function banner(msg, type = "") {
  const b = $("banner");
  b.textContent = msg || "";
  b.hidden = !msg;
  b.className = "banner" + (type ? " " + type : "");
}

let DEMO_MSG = "";
function demoMessage(s) {
  const missing = [];
  if (!s.extract) missing.push("photo reading needs GEMINI_API_KEY + LLM_MODEL (use a sample notice)");
  if (!s.voice) missing.push("Tamil voice uses the browser until SARVAM_API_KEY is set");
  return missing.length ? "Key not set: " + missing.join("; ") + "." : "";
}
function setProgressStep(n) {
  [1,2,3,4].forEach((i) => {
    const el = $(`ps${i}`);
    if (!el) return;
    el.classList.toggle("active", i === n);
    el.classList.toggle("done", i < n);
  });
}

function show(name) {
  banner(DEMO_MSG);
  document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== `screen-${name}`));
  document.querySelectorAll(".nav").forEach((n) => n.classList.toggle("active",
    n.dataset.go === name || (n.dataset.go === "home" && ["readback", "explain"].includes(name))));
  const stepMap = { home: 1, readback: 2, explain: 3, reminders: 4 };
  setProgressStep(stepMap[name] || 1);
  window.scrollTo(0, 0);
}

// Speak: server audio (Sarvam) when available, else the browser's own voice.
let currentAudio = null;
async function speakText(text) {
  try { speak(await postJSON("/api/tts", { text, lang: state.lang })); }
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
    currentAudio.play().catch(() => banner(state.lang === "en" ? "Tap anywhere once to allow audio playback." : "ஒலியை இயக்க திரையில் ஒருமுறை தட்டுங்கள்."));
    return;
  }
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(voice.text);
  u.lang = state.lang === "en" ? "en-IN" : "ta-IN"; u.rate = 0.9;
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
      button.classList.add("recording"); labelEl.textContent = state.lang === "en" ? "Listening…" : "கேட்கிறேன்…";
      rec.start(); await new Promise((r) => setTimeout(r, 3000)); rec.stop(); await done;
      stream.getTracks().forEach((t) => t.stop());
      blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
    }
    const fd = new FormData(); fd.append("audio", blob, "speech.webm");
    fd.append("lang", state.lang);
    if (hint) fd.append("hint", hint);
    return await api("/api/stt", { method: "POST", body: fd });
  } catch (e) {
    banner((state.lang === "en" ? "Mic not working. Please use the buttons. (" : "மைக் வேலை செய்யவில்லை. பொத்தானை அழுத்துங்கள். (") + e.message + ")");
    return null;
  } finally {
    button.classList.remove("recording"); labelEl.textContent = old;
  }
}

// ---------- 1. upload ----------
async function loadStatus() {
  state.status = await api("/api/status");
  applyStatusText();
}
function applyStatusText() {
  const s = state.status; if (!s) return;
  DEMO_MSG = demoMessage(s); banner(DEMO_MSG);
  if (!s.extract) $("photoHint").textContent = state.lang === "en" ? "key not set: use a sample notice" : "key not set: மாதிரி கடிதம் பயன்படுத்துங்கள்";
  else $("photoHint").textContent = t("photo_hint");
  $("micLabel").textContent = state.lang === "en"
    ? (s.voice ? "Speak (Yes / No / Amount)" : "Speak (demo)")
    : (s.voice ? "பேசிச் சொல்லுங்கள் (ஆம் / இல்லை / தொகை)" : "பேசிச் சொல்லுங்கள் (demo)");
}

function renderSamples() {
  const box = $("samples"); box.innerHTML = "";
  state.samples.forEach((s) => {
    const b = document.createElement("button");
    b.className = "sample";
    b.textContent = state.lang === "en" ? (SAMPLE_EN[s.id] || s.label_ta) : s.label_ta;
    b.onclick = () => openSample(s.id);
    box.appendChild(b);
  });
}
async function loadSamples() {
  state.samples = await api("/api/samples");
  renderSamples();
}

async function openSample(id) {
  const fd = new FormData(); fd.append("sample_id", id);
  state.photoUrl = null;
  try { readback(await api("/api/notices", { method: "POST", body: fd })); }
  catch (e) { banner(e.message); }
}

async function uploadFile(file) {
  if (!file) return;
  state.photoUrl = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
  const fd = new FormData(); fd.append("photo", file);
  const dz = $("dropZone");
  dz.classList.add("loading");
  $("photoHint").textContent = state.lang === "en" ? "Reading your notice…" : "கடிதத்தைப் படிக்கிறேன்…";
  try {
    const result = await api("/api/notices", { method: "POST", body: fd });
    banner(""); // clear any old error
    readback(result);
  } catch (e) {
    banner(e.message, "error");
    applyStatusText();
  } finally {
    dz.classList.remove("loading");
  }
}

$("photo").addEventListener("change", (ev) => {
  const file = ev.target.files[0];
  ev.target.value = "";
  uploadFile(file);
});

const dropZone = $("dropZone");
if (dropZone) {
  ["dragenter", "dragover"].forEach((evt) => dropZone.addEventListener(evt, (e) => {
    e.preventDefault(); e.stopPropagation();
    dropZone.classList.add("drag-over");
  }));
  ["dragleave", "dragend"].forEach((evt) => dropZone.addEventListener(evt, () => {
    dropZone.classList.remove("drag-over");
  }));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault(); e.stopPropagation();
    dropZone.classList.remove("drag-over");
    const file = e.dataTransfer?.files?.[0];
    if (file) uploadFile(file);
  });
}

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
  if (!state.photoUrl) {
    const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = "PDF / DOCUMENT";
    p.appendChild(tag);
    [ext.authority, ext.amount?.raw, ext.due_date?.raw, ext.consequence].filter(Boolean).forEach((txt) => {
      const d = document.createElement("div"); d.textContent = txt; p.appendChild(d);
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

function renderReadback(n, shouldSpeak = true) {
  state.notice = n;
  const ext = n.extraction, chk = n.checks;
  const types = TYPE_LABELS[state.lang] || TYPE_LABELS.ta;
  $("typePill").textContent = types[ext.notice_type] || types.other;
  $("rbAmount").textContent = fmtAmount(ext.amount.value);
  $("rbDate").textContent = fmtDate(ext.due_date.value);
  $("rbAmountWarn").hidden = !(chk.needs_confirm.includes("amount") || chk.flags.includes("amount_implausible"));
  $("rbDateWarn").hidden = !(chk.needs_confirm.includes("due_date") || chk.flags.includes("date_past"));
  $("rbConsequence").textContent = chk.ask_officer
    ? (state.lang === "en" ? "Some details are unclear in the letter. Please verify at the office." : "சில விவரங்கள் கடிதத்தில் தெளிவாக இல்லை. அலுவலகத்தில் கேட்டு உறுதி செய்யுங்கள்.")
    : "";
  $("fixForm").hidden = true;
  $("fixAmount").value = ext.amount.value ?? "";
  $("fixDate").value = ext.due_date.value ?? "";
  renderPaper(n);
  if (!shouldSpeak) return;
  show("readback");

  const parts = [];
  if (state.lang === "en") {
    if (ext.amount.value != null) parts.push(`amount ${Number(ext.amount.value).toLocaleString("en-IN")} rupees`);
    if (ext.due_date.value) parts.push(`due date ${fmtDate(ext.due_date.value)}`);
    speakText(`I read: ${parts.join(", ")}. Is this correct?`);
  } else {
    if (ext.amount.value != null) parts.push(`தொகை ${Number(ext.amount.value).toLocaleString("en-IN")} ரூபாய்`);
    if (ext.due_date.value) parts.push(`கடைசி தேதி ${fmtDate(ext.due_date.value)}`);
    speakText(`நான் படித்தது: ${parts.join(", ")}. இது சரியா?`);
  }
}
function readback(n) { renderReadback(n, true); }

async function confirmValues(amount, due) {
  try {
    const out = await postJSON(`/api/notices/${state.notice.id}/confirm`, { amount, due_date: due, lang: state.lang });
    explainScreen(out);
  } catch (e) { banner(e.message); }
}

$("yesBtn").onclick = () => {
  const e = state.notice.extraction;
  if (!$("rbAmountWarn").hidden || !$("rbDateWarn").hidden) {
    $("fixForm").hidden = false; $("fixAmount").focus();
    speakText(state.lang === "en"
      ? "This value is uncertain. Please check the letter and enter the correct amount."
      : "இந்த மதிப்பு உறுதியாகத் தெரியவில்லை. கடிதத்தைப் பார்த்து சரியான தொகையைச் சொல்லுங்கள்.");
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
    speakText(state.lang === "en"
      ? `${Number(r.amount).toLocaleString("en-IN")} rupees. Correct? Press Save.`
      : `${Number(r.amount).toLocaleString("en-IN")} ரூபாய். சரியா? சேமி அழுத்துங்கள்.`);
    return;
  }
  if (r.yes_no === "yes") $("yesBtn").click();
  else if (r.yes_no === "no") $("noBtn").click();
  else if (r.amount != null) { $("fixForm").hidden = false; $("fixAmount").value = r.amount; }
  else banner(r.text
    ? (state.lang === "en" ? `Did not understand: “${r.text}”. Please try again.` : `புரியவில்லை: “${r.text}”. மீண்டும் சொல்லுங்கள்.`)
    : (state.lang === "en" ? "Could not hear voice. Please speak again." : "குரல் கேட்கவில்லை. மீண்டும் பேசுங்கள்."));
};

// ---------- 3. explain ----------
function explainScreen(out, shouldSpeak = true) {
  state.explainOut = out;
  const ex = out.explanation;
  state.risk = out.risk;
  $("exTitle").textContent = ex.title || ex.title_ta;
  $("exSummary").textContent = ex.summary || ex.summary_ta;
  $("exSteps").innerHTML = "";
  (ex.next_steps || ex.next_steps_ta).forEach((s) => { const li = document.createElement("li"); li.textContent = s; $("exSteps").appendChild(li); });
  $("humanCard").hidden = !out.risk.needs_human;
  fillContacts($("contacts"), out.risk.contacts);
  if (shouldSpeak) {
    show("explain");
    speak(out.voice);
  }
}
function fillContacts(ul, contacts) {
  ul.innerHTML = "";
  (contacts || []).forEach((c) => {
    const li = document.createElement("li");
    const name = state.lang === "en" ? (c.name_en || c.name_ta) : c.name_ta;
    li.textContent = `${name}: ${c.what}. ${c.contact}`;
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
  state.reminders = list; state.telephony = telephony;
  const ul = $("reminderList"); ul.innerHTML = "";
  if (!list.length) {
    ul.innerHTML = `<li class="muted">${state.lang === "en" ? "Due date is too close. No reminder needed." : "கடைசி தேதி மிக அருகில். நினைவூட்டல் தேவையில்லை."}</li>`;
    return;
  }
  const locale = state.lang === "en" ? "en-IN" : "ta-IN";
  list.forEach((r) => {
    const li = document.createElement("li");
    const when = new Date(r.fire_at).toLocaleString(locale, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    const lbl = state.lang === "en"
      ? (r.label === "day_minus_3" ? "3 days before" : "1 day before")
      : (r.label === "day_minus_3" ? "3 நாள் முன்" : "1 நாள் முன்");
    li.innerHTML = `<span><strong>${lbl}</strong><br><span class="muted">${when} · ${r.status}</span></span>`;
    const b = document.createElement("button");
    b.className = "btn outline"; b.textContent = state.lang === "en" ? "Test now (demo)" : "இப்போதே சோதிக்க (demo)";
    b.onclick = () => fireReminder(r.id);
    li.appendChild(b); ul.appendChild(li);
  });
  const first = list.find((r) => r.status === "scheduled");
  if (first) {
    const dStr = new Date(first.fire_at).toLocaleDateString(locale, { day: "numeric", month: "long" });
    $("nextReminderVal").textContent = dStr + (state.lang === "en" ? " · Call" : " · அழைப்பு");
  }
}

async function fireReminder(id) {
  const out = await postJSON(`/api/reminders/${id}/fire`, { lang: state.lang });
  $("callCard").hidden = false; $("callCard").dataset.rid = id;
  $("callChannel").textContent = out.channel === "call"
    ? (state.lang === "en" ? "Phone call" : "தொலைபேசி அழைப்பு")
    : (state.lang === "en" ? "Call (simulated: telephony key not set)" : "அழைப்பு (simulated: telephony key not set)");
  $("callScript").textContent = out.script;
  $("callReply").hidden = true;
  speak(out.voice);
}
async function answerCall(text) {
  const out = await postJSON(`/api/reminders/${$("callCard").dataset.rid}/answer`, { text, lang: state.lang });
  $("callReply").textContent = `“${text}” → ${out.reply || out.reply_ta}`; $("callReply").hidden = false;
  speak(out.voice);
}
document.querySelectorAll("[data-answer]").forEach((b) => (b.onclick = () => answerCall(b.dataset.answer)));
$("callMic").onclick = async () => {
  const r = await listen($("callMic"), $("callMicLabel"));
  if (r && r.text) answerCall(r.text);
  else if (r) banner(state.lang === "en" ? "Could not hear voice. Please speak again." : "குரல் கேட்கவில்லை. மீண்டும் பேசுங்கள்.");
};

// ---------- language switcher ----------
function applyLang(lang) {
  state.lang = lang === "en" ? "en" : "ta";
  localStorage.setItem("kaaval_lang", state.lang);
  document.documentElement.lang = state.lang;
  document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === state.lang));
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  if (!state.reminders || !state.reminders.length) $("nextReminderVal").textContent = t("none");
  applyStatusText();
  if (state.samples.length) renderSamples();
  if (state.notice) renderReadback(state.notice, false);
  if (state.explainOut) explainScreen(state.explainOut, false);
  if (state.reminders) renderReminders(state.reminders, state.telephony);
}
document.querySelectorAll(".lang-btn").forEach((b) => (b.onclick = () => applyLang(b.dataset.lang)));

// ---------- nav ----------
document.querySelectorAll(".nav").forEach((n) => (n.onclick = async () => {
  if (n.dataset.go === "help") {
    const c = await fetch("/api/handoff").then((r) => r.json()).catch(() => []);
    fillContacts($("helpContacts"), c);
  }
  show(n.dataset.go);
}));

applyLang(state.lang);
loadStatus().then(loadSamples).catch((e) => banner(e.message));
show("home");
