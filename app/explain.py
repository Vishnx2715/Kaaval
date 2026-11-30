"""Plain-language explanation of a confirmed notice.

Template based (from data/notice_types.json) so facts never drift. An LLM may
later rephrase, but amount, date and next steps always come from here.
"""
import json
from datetime import date

from . import config

TA_MONTHS = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்",
             "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"]

HI_MONTHS = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून",
             "जुलाई", "अगस्त", "सितम्बर", "अक्तूबर", "नवम्बर", "दिसम्बर"]

TE_MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్",
             "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"]

KN_MONTHS = ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್",
             "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"]

ML_MONTHS = ["ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ", "മേയ്", "ജൂൺ",
             "ജൂലൈ", "ഓഗസ്റ്റ്", "സെപ്റ്റംബർ", "ഒക്ടോബർ", "നവംബർ", "ഡിസംബർ"]

BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
             "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"]

MR_MONTHS = ["जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून",
             "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"]

GU_MONTHS = ["જાન્યુઆરી", "ફેબ્રુઆરી", "માર્ચ", "એપ્રિલ", "મે", "જૂન",
             "જુલાઈ", "ઑગસ્ટ", "સપ્ટેમ્બર", "ઑક્ટોબર", "નવેમ્બર", "ડિસેમ્બર"]

PA_MONTHS = ["ਜਨਵਰੀ", "ਫ਼ਰਵਰੀ", "ਮਾਰਚ", "ਅਪ੍ਰੈਲ", "ਮਈ", "ਜੂਨ",
             "ਜੁਲਾਈ", "ਅਗਸਤ", "ਸਤੰਬਰ", "ਅਕਤੂਬਰ", "ਨਵੰਬਰ", "ਦਸੰਬਰ"]

OD_MONTHS = ["ଜାନୁଆରୀ", "ଫେବ୍ରୁଆରୀ", "ମାର୍ଚ୍ଚ", "ଏପ୍ରିଲ", "ମଇ", "ଜୁନ",
             "ଜୁଲାଇ", "ଅଗଷ୍ଟ", "ସେପ୍ଟେମ୍ବର", "ଅକ୍ଟୋବର", "ନଭେମ୍ବର", "ଡିସେମ୍ବର"]

LANG_MONTHS = {
    "ta": TA_MONTHS, "hi": HI_MONTHS, "te": TE_MONTHS, "kn": KN_MONTHS,
    "ml": ML_MONTHS, "bn": BN_MONTHS, "mr": MR_MONTHS, "gu": GU_MONTHS,
    "pa": PA_MONTHS, "od": OD_MONTHS,
}

# Localized "not found" and amount-unit phrases per language
AMOUNT_UNIT = {
    "ta": "ரூபாய்", "hi": "रुपये", "te": "రూపాయలు", "kn": "ರೂಪಾಯಿ",
    "ml": "രൂപ", "bn": "টাকা", "mr": "रुपये", "gu": "રૂપિયા",
    "pa": "ਰੁਪਏ", "od": "ଟଙ୍କା", "en": "",
}
NOT_FOUND = {
    "ta": "குறிப்பிடப்படவில்லை", "hi": "उल्लेख नहीं", "te": "పేర్కొనబడలేదు",
    "kn": "ನಮೂದಿಸಿಲ್ಲ", "ml": "പരാമർശിച്ചിട്ടില്ല", "bn": "উল্লেখ নেই",
    "mr": "नमूद नाही", "gu": "ઉલ્લેખ નથી", "pa": "ਜ਼ਿਕਰ ਨਹੀਂ",
    "od": "ଉଲ୍ଲେଖ ନାହିଁ", "en": "not specified",
}


def fmt_date_lang(iso: str | None, lang: str) -> str:
    if not iso:
        return NOT_FOUND.get(lang, "not mentioned")
    try:
        d = date.fromisoformat(iso)
    except (ValueError, TypeError):
        return iso or NOT_FOUND.get(lang, "not mentioned")
    months = LANG_MONTHS.get(lang)
    if months:
        return f"{d.day} {months[d.month - 1]} {d.year}"
    return d.strftime("%d %B %Y").lstrip("0")


def ta_date(iso: str | None) -> str:
    return fmt_date_lang(iso, "ta")


def en_date(iso: str | None) -> str:
    return fmt_date_lang(iso, "en")


def notice_types() -> dict:
    return json.loads((config.APP_DATA / "notice_types.json").read_text(encoding="utf-8"))


def explain(final: dict, notice_type: str | None, lang: str = "ta") -> dict:
    info = notice_types().get(notice_type or "", notice_types()["other"])
    amount = final.get("amount")
    due_iso = final.get("due_date")

    # Tamil (always generated for audio fallback)
    amt_ta = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "குறிப்பிடப்படவில்லை"
    due_ta = fmt_date_lang(due_iso, "ta")
    lines_ta = [f"இது ஒரு {info['name_ta']}."]
    if isinstance(amount, (int, float)):
        lines_ta.append(f"கட்ட வேண்டிய தொகை {amt_ta}.")
    lines_ta.append(f"கடைசி தேதி {due_ta}.")
    lines_ta.append(info["if_ignored_ta"])
    summary_ta = " ".join(lines_ta)

    # English
    amt_en = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else "not specified"
    due_en = fmt_date_lang(due_iso, "en")
    name_en = info.get("name_en", info["name_ta"])
    article = "an" if name_en[:1].lower() in "aeiou" else "a"
    lines_en = [f"This is {article} {name_en}."]
    if isinstance(amount, (int, float)):
        lines_en.append(f"Amount to pay is {amt_en}.")
    lines_en.append(f"Due date is {due_en}.")
    lines_en.append(info.get("if_ignored_en", ""))
    summary_en = " ".join(lines_en).strip()

    # Localized summary for the requested language (non-ta/en falls back to en)
    if lang == "ta":
        summary_loc = summary_ta
        title_loc = info["name_ta"]
        steps_loc = info["next_steps_ta"]
        amt_loc = amt_ta
        due_loc = due_ta
    elif lang == "en":
        summary_loc = summary_en
        title_loc = name_en
        steps_loc = info.get("next_steps_en", info["next_steps_ta"])
        amt_loc = amt_en
        due_loc = due_en
    else:
        # For other Indian languages: build a simple localized summary using the
        # translated amount/date strings; full template translations TBD.
        amt_loc = f"₹{amount:,.0f}" if isinstance(amount, (int, float)) else NOT_FOUND.get(lang, "not specified")
        due_loc = fmt_date_lang(due_iso, lang)
        summary_loc = summary_en  # fall back to English explanation text
        title_loc = name_en
        steps_loc = info.get("next_steps_en", info["next_steps_ta"])

    return {
        "title": title_loc,
        "summary": summary_loc,
        "next_steps": steps_loc,
        "title_ta": info["name_ta"],
        "summary_ta": summary_ta,
        "next_steps_ta": info["next_steps_ta"],
        "amount_text": amt_loc,
        "due_text": due_loc,
        "official_url": info.get("official_url"),
    }
