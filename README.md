# காவல் · Kaaval

![Judge test](https://github.com/Vishnx2715/Kaaval/actions/workflows/judge-test.yml/badge.svg)

A voice guardian for scary government paper. Send a photo of a notice (electricity disconnection, property tax, court summons). Kaaval reads it, **reads the amount and date back to you in Tamil and asks "Correct?"**, explains what happens if you ignore it, reminds you before the deadline, and says when you need a human.

**No keys? The app runs in demo mode with 3 sample notices — no setup needed.**

Theme: Public infrastructure and civic services.

## Run it

```bash
docker compose up --build
```

Open http://localhost:8000. No keys and no `.env` needed: the app starts in **demo mode** with sample notices.

## Demo mode vs live mode

| Feature | No keys (demo) | With keys |
|---|---|---|
| Notice reading | 3 sample notices (fixtures) | Photo → Gemini (or Sarvam Vision) |
| Tamil voice out | Browser's built-in voice | Sarvam TTS |
| Voice in (yes/no) | Simulated "ஆம்" | Sarvam STT |
| Reminder call | Played in the browser | Twilio / Exotel call |

If a feature needs a key that is not set, the screen says "key not set".

To go live: `cp .env.example .env`, fill in the keys, then `docker compose up --build`.

## The flow

1. **Upload**: photo or sample notice.
2. **Read-back**: amount and date shown and spoken. Values highlighted on the letter. Low-confidence values are flagged and must be checked. Yes / No / speak.
3. **Explain**: plain Tamil, from verified templates (`app/data/notice_types.json`). High-risk notices show free legal-aid contacts.
4. **Guard**: reminders 3 days and 1 day before the deadline. User answers by voice.

## Troubleshooting photo reading

Test one photo from the terminal. It prints the exact error:

```bash
python -m app.extract path/to/photo.jpg
```

- `bad_key`: GEMINI_API_KEY is wrong.
- `bad_model` / `rate_limit`: Kaaval automatically tries `LLM_FALLBACK_MODELS` (default `gemini-3.5-flash,gemini-2.5-flash`).
- Photos are auto-rotated (EXIF), converted from HEIC/PNG/WebP to JPEG and shrunk to 2000 px before reading, so the highlight boxes line up with the image.

## Accuracy eval

Put real (redacted) notice photos in `fixtures/notices/` and the true values in `fixtures/expected.json` (see `expected.example.json`). Then:

```bash
docker compose run --rm kaaval python -m eval.run_eval
```

## Safety

- Amount and date come only from the letter text. Not found → null, never guessed.
- Every value is read back for the user to confirm.
- Draft and explanation only. Not legal advice. The user decides.

## Layout

```
app/    main.py (routes), extract.py, validate.py, explain.py, voice.py, guard.py, risk.py, db.py, config.py
web/    index.html, style.css, app.js
fixtures/  demo_notices.json, notices/, expected.json
eval/   run_eval.py
```
