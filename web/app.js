// Kaaval front end. Vanilla JS, no build step.
"use strict";
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const icon = (name, cls = "ic") => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("class", cls);
  const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
  u.setAttribute("href", `#i-${name}`);
  s.appendChild(u);
  return s;
};

// ---------------------------------------------------------------- i18n
const TA_MONTHS = ["ஜனவரி","பிப்ரவரி","மார்ச்","ஏப்ரல்","மே","ஜூன்","ஜூலை","ஆகஸ்ட்","செப்டம்பர்","அக்டோபர்","நவம்பர்","டிசம்பர்"];
const EN_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const HI_MONTHS = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितम्बर","अक्तूबर","नवम्बर","दिसम्बर"];
const TE_MONTHS = ["జనవరి","ఫిబ్రవరి","మార్చి","ఏప్రిల్","మే","జూన్","జూలై","ఆగస్టు","సెప్టెంబర్","అక్టోబర్","నవంబర్","డిసెంబర్"];
const KN_MONTHS = ["ಜನವರಿ","ಫೆಬ್ರವರಿ","ಮಾರ್ಚ್","ಏಪ್ರಿಲ್","ಮೇ","ಜೂನ್","ಜುಲೈ","ಆಗಸ್ಟ್","ಸೆಪ್ಟೆಂಬರ್","ಅಕ್ಟೋಬರ್","ನವೆಂಬರ್","ಡಿಸೆಂಬರ್"];
const ML_MONTHS = ["ജനുവരി","ഫെബ്രുവരി","മാർച്ച്","ഏപ്രിൽ","മേയ്","ജൂൺ","ജൂലൈ","ഓഗസ്റ്റ്","സെപ്റ്റംബർ","ഒക്ടോബർ","നവംബർ","ഡിസംബർ"];
const BN_MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
const MR_MONTHS = ["जानेवारी","फेब्रुवारी","मार्च","एप्रिल","मे","जून","जुलै","ऑगस्ट","सप्टेंबर","ऑक्टोबर","नोव्हेंबर","डिसेंबर"];
const GU_MONTHS = ["જાન્યુઆરી","ફેબ્રુઆરી","માર્ચ","એપ્રિલ","મે","જૂન","જુલાઈ","ઑગસ્ટ","સપ્ટેમ્બર","ઑક્ટોબર","નવેમ્બર","ડિસેમ્બર"];
const PA_MONTHS = ["ਜਨਵਰੀ","ਫ਼ਰਵਰੀ","ਮਾਰਚ","ਅਪ੍ਰੈਲ","ਮਈ","ਜੂਨ","ਜੁਲਾਈ","ਅਗਸਤ","ਸਤੰਬਰ","ਅਕਤੂਬਰ","ਨਵੰਬਰ","ਦਸੰਬਰ"];
const OD_MONTHS = ["ଜାନୁଆରୀ","ଫେବ୍ରୁଆରୀ","ମାର୍ଚ୍ଚ","ଏପ୍ରିଲ","ମଇ","ଜୁନ","ଜୁଲାଇ","ଅଗଷ୍ଟ","ସେପ୍ଟେମ୍ବର","ଅକ୍ଟୋବର","ନଭେମ୍ବର","ଡିସେମ୍ବର"];

const LANG_MONTHS = { ta: TA_MONTHS, en: EN_MONTHS, hi: HI_MONTHS, te: TE_MONTHS, kn: KN_MONTHS, ml: ML_MONTHS, bn: BN_MONTHS, mr: MR_MONTHS, gu: GU_MONTHS, pa: PA_MONTHS, od: OD_MONTHS };

// All supported UI languages with their display names and BCP-47 locale
const LANG_META = {
  ta: { name: "தமிழ்", bcp47: "ta-IN", tts: true },
  hi: { name: "हिंदी", bcp47: "hi-IN", tts: true },
  te: { name: "తెలుగు", bcp47: "te-IN", tts: true },
  kn: { name: "ಕನ್ನಡ", bcp47: "kn-IN", tts: true },
  ml: { name: "മലയാളം", bcp47: "ml-IN", tts: true },
  bn: { name: "বাংলা", bcp47: "bn-IN", tts: true },
  mr: { name: "मराठी", bcp47: "mr-IN", tts: true },
  gu: { name: "ગુજરાતી", bcp47: "gu-IN", tts: true },
  pa: { name: "ਪੰਜਾਬੀ", bcp47: "pa-IN", tts: true },
  od: { name: "ଓଡ଼ିଆ", bcp47: "or-IN", tts: true },
  en: { name: "English", bcp47: "en-IN", tts: true },
};

const TYPE_LABELS = {
  ta: { tneb_disconnection: "மின் இணைப்பு துண்டிப்பு அறிவிப்பு", property_tax_demand: "சொத்து வரி கேட்பு அறிவிப்பு", court_summons: "நீதிமன்ற அழைப்பாணை", tehsildar_notice: "வட்டாட்சியர் அலுவலக அறிவிப்பு", other: "அரசு அறிவிப்பு" },
  hi: { tneb_disconnection: "बिजली कटौती नोटिस", property_tax_demand: "संपत्ति कर मांग", court_summons: "न्यायालय समन", tehsildar_notice: "तहसीलदार कार्यालय नोटिस", other: "सरकारी नोटिस" },
  te: { tneb_disconnection: "విద్యుత్ కనెక్షన్ విచ్ఛిన్న నోటీసు", property_tax_demand: "ఆస్తి పన్ను డిమాండ్", court_summons: "న్యాయస్థాన సమన్లు", tehsildar_notice: "తహశీల్దార్ కార్యాలయ నోటీసు", other: "ప్రభుత్వ నోటీసు" },
  kn: { tneb_disconnection: "ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ತಡೆ ನೋಟಿಸ್", property_tax_demand: "ಆಸ್ತಿ ತೆರಿಗೆ ಬೇಡಿಕೆ", court_summons: "ನ್ಯಾಯಾಲಯ ಸಮನ್ಸ್", tehsildar_notice: "ತಹಸೀಲ್ದಾರ್ ಕಚೇರಿ ನೋಟಿಸ್", other: "ಸರ್ಕಾರಿ ನೋಟಿಸ್" },
  ml: { tneb_disconnection: "വൈദ്യുതി വിച്ഛേദന നോട്ടീസ്", property_tax_demand: "വസ്തു നികുതി ഡിമാൻഡ്", court_summons: "കോടതി സമൻസ്", tehsildar_notice: "തഹസിൽദാർ ഓഫീസ് നോട്ടീസ്", other: "സർക്കാർ നോട്ടീസ്" },
  bn: { tneb_disconnection: "বিদ্যুৎ সংযোগ বিচ্ছিন্ন নোটিশ", property_tax_demand: "সম্পত্তি কর দাবি", court_summons: "আদালত সমন", tehsildar_notice: "তহসিলদার কার্যালয় নোটিশ", other: "সরকারি নোটিশ" },
  mr: { tneb_disconnection: "वीज जोडणी तोडण्याची नोटीस", property_tax_demand: "मालमत्ता कर मागणी", court_summons: "न्यायालय समन", tehsildar_notice: "तहसीलदार कार्यालय नोटीस", other: "सरकारी नोटीस" },
  gu: { tneb_disconnection: "વીજ જોડાણ વિચ્છેદ નોટિસ", property_tax_demand: "મિલ્કત વેરો માગ", court_summons: "અદાલત સમન", tehsildar_notice: "તહેસિલદાર કચેરી નોટિસ", other: "સરકારી નોટિસ" },
  pa: { tneb_disconnection: "ਬਿਜਲੀ ਕੁਨੈਕਸ਼ਨ ਕੱਟਣ ਦਾ ਨੋਟਿਸ", property_tax_demand: "ਜਾਇਦਾਦ ਟੈਕਸ ਮੰਗ", court_summons: "ਅਦਾਲਤ ਸੰਮਨ", tehsildar_notice: "ਤਹਿਸੀਲਦਾਰ ਦਫ਼ਤਰ ਨੋਟਿਸ", other: "ਸਰਕਾਰੀ ਨੋਟਿਸ" },
  od: { tneb_disconnection: "ବିଦ୍ୟୁତ ସଂଯୋଗ ବିଚ୍ଛେଦ ନୋଟିସ", property_tax_demand: "ସ୍ଥାବର ସଂପତ୍ତି କର ଦାବି", court_summons: "ନ୍ୟାୟାଳୟ ସମନ", tehsildar_notice: "ତହଶିଲଦାର ଅଫିସ ନୋଟିସ", other: "ସରକାରୀ ନୋଟିସ" },
  en: { tneb_disconnection: "Electricity Disconnection Notice", property_tax_demand: "Property Tax Demand", court_summons: "Court Summons", tehsildar_notice: "Tahsildar Office Notice", other: "Government Notice" },
};
const SAMPLE_EN = { tneb_sample: "Electricity notice (sample)", tax_sample_misread: "Property tax (sample · misread)", court_sample: "Court summons (sample)" };

const I18N = {
  ta: {
    nav_home: "முகப்பு", nav_history: "என் கடிதங்கள்", nav_reminders: "நினைவூட்டல்கள்", nav_help: "மனித உதவி",
    nav_settings: "அமைப்புகள் & சுயவிவரம்", nav_privacy: "தனியுரிமைக் கொள்கை",
    add_manual: "கைமுறையாக சேர்", remove_samples: "மாதிரிகளை நீக்கு", delete_completed: "முடிந்தவற்றை நீக்கு", clear_rem: "முடிந்தவற்றை நீக்கு",
    manual_title: "கடிதத்தை கைமுறையாக சேர்க்கவும்", manual_lead: "புகைப்படம் இல்லாமல் விவரங்களை நேரடியாக உள்ளிடவும்.",
    manual_type: "கடித வகை", manual_auth: "அலுவலகம் / துறை", manual_note: "குறிப்பு", manual_save: "சேமித்து விளக்கம் காட்டு",
    settings_title: "அமைப்புகள் & சுயவிவரம்", settings_lead: "உங்கள் விவரங்கள், அறிவிப்புகள் மற்றும் பதிவேற்றிய கோப்புகள்.",
    profile_title: "பயனர் விவரம்", prof_name: "பெயர்", prof_phone: "தொலைபேசி எண்", prof_city: "ஊர் / மாவட்டம்",
    prof_notify: "உலாவி அறிவிப்பு பாப்-அப் (Notification popup)", prof_autospeak: "விளக்கத்தை தானாகப் படிக்கவும்",
    prof_elder: "முதியோர் பயன்முறை (பெரிய எழுத்துகள், மெதுவான குரல்)", voice_speed: "குரல் வேகம்",
    reset_profile: "சுயவிவரத்தை மீட்டமை",
    test_notif: "அறிவிப்பைச் சோதி", files_title: "பதிவேற்றிய கோப்புகள்", files_lead: "நீங்கள் பதிவேற்றிய கடிதப் படங்கள் & PDF கோப்புகள்.",
    privacy_title: "தனியுரிமைக் கொள்கை", privacy_lead: "உங்கள் கடிதங்களும் தரவுகளும் எவ்வாறு பாதுகாக்கப்படுகின்றன.",
    save: "சேமி", cancel: "ரத்து", mark_done: "கட்டியாயிற்று", mark_undone: "மீண்டும் திற", delete_btn: "நீக்கு", completed_badge: "முடிந்தது",
    notif_due: "நினைவூட்டல் தயாராக உள்ளது", notif_open: "திற", notif_dismiss: "மூடு",
    reg_title: "காவலுக்கு வரவேற்கிறோம்", reg_lead: "அரசு கடிதங்களுக்கான உங்கள் எளிய பாதுகாவலர்.",
    reg_name_opt: "உங்கள் பெயர் (விருப்பமானது)", reg_city_opt: "ஊர் / மாவட்டம் (விருப்பமானது)",
    reg_lang: "விருப்ப மொழி", reg_btn: "தொடங்கு", reg_skip: "விருந்தினராக தொடரவும்",
    next_rem_label: "அடுத்த நினைவூட்டல்", none: "இல்லை",
    flow_1: "கடிதம்", flow_2: "சரிபார்ப்பு", flow_3: "விளக்கம்", flow_4: "காவல்",
    greet_m: "காலை வணக்கம்", greet_a: "மதிய வணக்கம்", greet_e: "மாலை வணக்கம்",
    home_title: "பயமுறுத்தும் கடிதமா? காவலிடம் காட்டுங்கள்.",
    home_lead: "கடிதத்தின் படம் எடுங்கள். காவல் அதைப் படித்து, தமிழில் சொல்லி, கடைசி தேதிக்கு முன் நினைவூட்டும்.",
    photo_cta: "கடிதத்தைப் படம் எடுங்கள்", try_sample: "மாதிரியைப் பாருங்கள்",
    stat_notices: "படித்த கடிதங்கள்", stat_next: "அடுத்த கடைசி தேதி", stat_reminders: "நினைவூட்டல்கள்",
    drop_title: "படத்தை இங்கே போடுங்கள் அல்லது தேர்வு செய்யுங்கள்", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB வரை",
    photo_hint: "நல்ல வெளிச்சத்தில், முழு கடிதமும் தெரியும்படி எடுங்கள்", photo_nokey: "படம் படிக்க Gemini key தேவை. கீழே மாதிரியை முயற்சிக்கவும்",
    samples_title: "மாதிரி கடிதங்கள்", samples_tag: "DEMO",
    demo_card_title: "மாதிரி கடிதம் முயற்சிக்கவும்",
    demo_card_lead: "API key இல்லை, எனவே படம் படிக்கும் வசதி இல்லை. இந்த மாதிரிகள் முழு flow-ஐ காட்டுகின்றன.",
    demo_try_link: "மாதிரி கடிதத்தை முயற்சிக்கவும்",
    try_sample_btn: "மாதிரியை முயற்சிக்கவும்",
    guide_title: "அரசு அறிவிப்புகள் வழிகாட்டி", guide_lead: "துறை வாரியான விதிகள், காலக்கெடு மற்றும் உடனடி உதவி எண்கள்", guide_tag: "தமிழ்நாடு",
    add_this_type: "இந்தக் கடிதத்தை சேர்", call_helpline: "அழைக்க:", emergency_badge: "உடனடி நடவடிக்கை", legal_aid_btn: "இலவச சட்ட உதவி",
    how_title: "காவல் எப்படி உதவும்", how_1: "கடிதத்தின் படம் அனுப்புங்கள்", how_2: "தொகை, தேதியைப் படித்துச் சொல்லும். நீங்கள் சரிபார்க்கலாம்.", how_3: "என்ன செய்ய வேண்டும் என்று தமிழில் விளக்கும்", how_4: "கடைசி தேதிக்கு முன் அழைத்து நினைவூட்டும்",
    recent_title: "சமீபத்திய கடிதங்கள்", see_all: "அனைத்தும் →",
    scan_title: "கடிதத்தைப் படிக்கிறேன்…", scan_note: "இது சில வினாடிகள் ஆகும்.",
    scan_1: "படத்தைச் சரிசெய்கிறேன்", scan_2: "எழுத்துகளைப் படிக்கிறேன்", scan_3: "தொகையைத் தேடுகிறேன்", scan_4: "கடைசி தேதியைத் தேடுகிறேன்",
    rb_title: "நான் படித்தது சரியா?", rb_lead: "மதிப்பைத் தொட்டால் கடிதத்தில் அது எங்கே என்று காட்டும். தவறு என்றால் திருத்தலாம்.",
    speaking: "காவல் பேசுகிறது…", amount_label: "தொகை", date_label: "கடைசி தேதி",
    amount_warn: "சரியாகப் படிக்க முடியவில்லை. கடிதத்தைப் பார்த்து உறுதி செய்யுங்கள்.", date_warn: "தேதி உறுதியாகத் தெரியவில்லை.",
    conf_high: "உறுதி அதிகம்", conf_mid: "ஓரளவு உறுதி", conf_low: "உறுதி இல்லை", not_found: "கடிதத்தில் இல்லை",
    yes_btn: "ஆம், சரி", no_btn: "இல்லை, தவறு",
    mic_idle: "பேசுங்கள்: ஆம் / இல்லை / தொகை", mic_listen: "கேட்கிறேன்… முடிந்ததும் தட்டுங்கள்", mic_busy: "புரிந்துகொள்கிறேன்…", mic_demo: "பேசுங்கள் (demo)",
    heard: "நீங்கள் சொன்னது", fix_title: "சரியான விவரம்", fix_amount: "தொகை (₹)", fix_date: "கடைசி தேதி", save_btn: "சேமி",
    nothing_title: "இதில் கடிதம் தெரியவில்லை", nothing_body: "முழு கடிதமும் தெரியும்படி, நல்ல வெளிச்சத்தில் மீண்டும் எடுங்கள்.", retake: "மீண்டும் எடுங்கள்",
    ask_officer: "சில விவரங்கள் கடிதத்தில் தெளிவாக இல்லை. அலுவலகத்தில் கேட்டு உறுதி செய்யுங்கள்.",
    listen: "கேளுங்கள்", next_steps_title: "அடுத்து என்ன செய்யலாம்", disclaimer: "இது சட்ட ஆலோசனை அல்ல. முடிவு உங்களுடையது.",
    human_title: "இதற்கு மனித உதவி தேவை", human_desc: "இது முக்கியமான கடிதம். இலவச உதவி கிடைக்கும் இடங்கள்:",
    late_title: "கடைசி தேதி கடந்துவிட்டது", late_body: "இன்றே அலுவலகத்தை அணுகுங்கள். அபராதம் அல்லது துண்டிப்பு தவிர்க்க உடனே செயல்படுங்கள்.",
    remind_btn: "நினைவூட்டல் அமைக்கவும்", next_guard_btn: "நினைவூட்டல்களுக்குச் செல்லுங்கள்", days_left: "நாள் உள்ளது", days_left_1: "நாள் உள்ளது", today: "இன்றே கடைசி நாள்", overdue: "நாள் கடந்தது",
    rem_title: "நான் நினைவூட்டுவேன்", rem_lead: "கடைசி தேதிக்கு 3 நாள் மற்றும் 1 நாள் முன்பு அழைப்பேன். டெமோவுக்கு இப்போதே சோதிக்கலாம்.",
    rem_d3: "3 நாள் முன்", rem_d1: "1 நாள் முன்", rem_soon: "விரைவில்", test_call: "இப்போதே அழைப்பு (demo)",
    st_scheduled: "திட்டமிடப்பட்டது", st_delivered: "அழைத்தேன்", st_answered: "பதில் கிடைத்தது",
    call_incoming: "உள்வரும் அழைப்பு…", call_live: "பேசிக்கொண்டிருக்கிறது", call_sim: "Simulated call · telephony not connected",
    paid_yes: "ஆம், கட்டிவிட்டேன்", paid_no: "இன்னும் இல்லை", call_mic: "பேசி பதில் சொல்லுங்கள்", call_end: "அழைப்பை முடி",
    history_title: "என் கடிதங்கள்", history_lead: "காவல் படித்த எல்லா கடிதங்களும்.",
    confirmed: "சரிபார்த்தது", pending: "சரிபார்க்க வேண்டும்", sample: "மாதிரி",
    help_title: "மனித உதவி", help_lead: "சில கடிதங்களுக்கு மனிதர் தேவை. இவர்கள் இலவசமாக உதவுவார்கள்.",
    saved: "சேமித்தேன்", deleted: "நீக்கப்பட்டது", reminder_set: "நினைவூட்டல் அமைத்தேன்", tap_audio: "ஒலியைக் கேட்க திரையில் ஒருமுறை தட்டுங்கள்.",
    mic_denied: "மைக் அனுமதி இல்லை. பொத்தான்களைப் பயன்படுத்துங்கள்.", not_understood: "புரியவில்லை. மீண்டும் சொல்லுங்கள் அல்லது பொத்தானை அழுத்துங்கள்.",
    st_ai: "AI படிப்பு", st_voice: "Sarvam குரல்", st_demo: "Demo mode",
    busy: "AI பிஸியாக உள்ளது. சில வினாடிகள் கழித்து மீண்டும் முயற்சிக்கவும்.",
    help_note: "இலவச அரசு மற்றும் சட்ட உதவி எண்கள்.",
    // Empty states
    history_empty_title: "கடிதங்கள் இன்னும் இல்லை", history_empty_desc: "அரசு கடிதத்தைப் படம் எடுக்கவும் அல்லது மாதிரியை முயற்சிக்கவும்.",
    rem_empty_title: "நினைவூட்டல்கள் இன்னும் இல்லை", rem_empty_desc: "கடிதத்தைச் சரிபார்த்து நினைவூட்டல் அமைத்தால் அழைப்புகள் வரும்.", rem_empty_action: "கடிதத்தைப் படிக்கவும்", rem_empty_action_demo: "மாதிரியை முயற்சிக்கவும்",
    files_empty_title: "கோப்புகள் இன்னும் இல்லை", files_empty_desc: "நீங்கள் பதிவேற்றிய கடிதப் படங்கள் இங்கே தோன்றும்.", upload_file_btn: "கடிதத்தைப் பதிவேற்றவும்",
    // Confirm modal
    confirm_title: "உறுதிப்படுத்தவும்",
    confirm_remove_samples: "எல்லா மாதிரி கடிதங்களையும் வரலாற்றிலிருந்து நீக்கவா?",
    confirm_delete_completed: "முடிந்த எல்லா கடிதங்களையும் நீக்கவா?",
    confirm_delete_notice: "இந்தக் கடிதத்தை நீக்கவா?",
    confirm_delete_rem: "இந்த நினைவூட்டலை நீக்கவா?",
    confirm_clear_rem: "பதிலளிக்கப்பட்ட நினைவூட்டல்களை நீக்கவா?",
    confirm_reset_prof: "சுயவிவரத்தை மீட்டமைக்கவா?",
    // Features
    ask_title: "காவலிடம் கேளுங்கள்", ask_tag: "குரல் உதவி", ask_lead: "இந்தக் கடிதத்தைப் பற்றி குரல் அல்லது தட்டச்சு மூலம் கேள்வி கேட்கலாம்.",
    ask_placeholder: "கேள்வி கேளுங்கள்... (எ.கா: எங்கே கட்டுவது?)",
    ask_disclaimer: "அறிவிப்பில் உள்ள விவரங்களின் அடிப்படையில் மட்டுமே பதிலளிக்கப்படும். சட்ட ஆலோசனை அல்ல.",
    ask_q1: "எங்கே கட்டுவது?", ask_q2: "கட்டாவிட்டால் என்ன ஆகும்?", ask_q3: "தவணை முறையில் கட்ட முடியுமா?", ask_q4: "எனக்கு யார் உதவுவார்கள்?",
    ai_tag: "AI பதில்", offline_tag: "காவல் பதில்", you_asked: "உங்கள் கேள்வி:",
    share_family: "குடும்பத்தினருடன் பகிர்", copy_text: "நகலெடு", copied: "விவரங்கள் நகலெடுக்கப்பட்டது!",
    add_calendar: "காலெண்டரில் சேர் (.ics)", official_visit: "அதிகாரப்பூர்வ இணையதளத்தில் செலுத்த",
    visit_website: "இணையதளத்தைப் பார்வையிட",
  },
  en: {
    nav_home: "Home", nav_history: "My notices", nav_reminders: "Reminders", nav_help: "Human help",
    nav_settings: "Profile & Settings", nav_privacy: "Privacy Policy",
    add_manual: "Add manually", remove_samples: "Remove samples", delete_completed: "Delete completed", clear_rem: "Clear answered",
    manual_title: "Add a notice manually", manual_lead: "Enter details directly without uploading a photo.",
    manual_type: "Notice type", manual_auth: "Issuing office / Authority", manual_note: "Notes", manual_save: "Save & explain",
    settings_title: "Profile & Settings", settings_lead: "Manage your profile, reminder notifications, and uploaded file records.",
    profile_title: "User profile", prof_name: "Name", prof_phone: "Phone number", prof_city: "City / District",
    prof_notify: "Enable browser notification popups", prof_autospeak: "Auto-play voice readback",
    prof_elder: "Elder mode (bigger text, slower voice)", voice_speed: "Voice speed",
    reset_profile: "Reset profile",
    test_notif: "Test notification", files_title: "Uploaded file records", files_lead: "Photos and PDFs you uploaded to Kaaval.",
    privacy_title: "Privacy Policy", privacy_lead: "How Kaaval handles your notices and personal information.",
    save: "Save", cancel: "Cancel", mark_done: "Mark done", mark_undone: "Reopen", delete_btn: "Delete", completed_badge: "Done",
    notif_due: "Reminder notification", notif_open: "Open", notif_dismiss: "Dismiss",
    reg_title: "Welcome to Kaaval", reg_lead: "Your guardian for official letters & government notices.",
    reg_name_opt: "Your name (optional)", reg_city_opt: "City / District (optional)",
    reg_lang: "Preferred language", reg_btn: "Get started", reg_skip: "Continue as guest",
    next_rem_label: "Next reminder", none: "None",
    flow_1: "Notice", flow_2: "Confirm", flow_3: "Explain", flow_4: "Guard",
    greet_m: "Good morning", greet_a: "Good afternoon", greet_e: "Good evening",
    home_title: "Got a scary letter? Show it to Kaaval.",
    home_lead: "Take a photo of the letter. Kaaval reads it, explains what to do in plain words, and calls before the deadline.",
    photo_cta: "Photograph a notice", try_sample: "Try a sample",
    stat_notices: "Notices read", stat_next: "Next deadline", stat_reminders: "Reminders",
    drop_title: "Drop a photo here or tap to choose", drop_sub: "JPG, PNG, HEIC, PDF · up to 15 MB",
    photo_hint: "Good light, whole letter in frame", photo_nokey: "Photo reading needs a Gemini key. Try a sample below",
    samples_title: "Sample notices", samples_tag: "DEMO",
    demo_card_title: "Try Kaaval with a sample notice",
    demo_card_lead: "No API key set, so photo reading is off. These samples show the full flow.",
    demo_try_link: "Try a demo notice",
    try_sample_btn: "Try a sample",
    guide_title: "Official Notices Guide", guide_lead: "Department rules, deadlines, and direct citizen helplines", guide_tag: "Tamil Nadu",
    add_this_type: "Add this notice", call_helpline: "Call:", emergency_badge: "Action Required", legal_aid_btn: "Free Legal Aid",
    how_title: "How Kaaval helps", how_1: "Send a photo of the letter", how_2: "It reads the amount and date aloud. You confirm.", how_3: "It explains what to do in simple words", how_4: "It calls you before the deadline",
    recent_title: "Recent notices", see_all: "All notices →",
    scan_title: "Reading your notice…", scan_note: "This takes a few seconds.",
    scan_1: "Straightening the photo", scan_2: "Reading the text", scan_3: "Finding the amount", scan_4: "Finding the due date",
    rb_title: "Is this correct?", rb_lead: "Tap a value to see where it was found on the letter. Fix anything that looks wrong.",
    speaking: "Kaaval is speaking…", amount_label: "Amount", date_label: "Due date",
    amount_warn: "I couldn't read this clearly. Please check the letter and confirm.", date_warn: "The date looks uncertain.",
    conf_high: "High confidence", conf_mid: "Medium confidence", conf_low: "Low confidence", not_found: "Not on letter",
    yes_btn: "Yes, correct", no_btn: "No, wrong",
    mic_idle: "Speak: yes / no / amount", mic_listen: "Listening… tap when done", mic_busy: "Understanding…", mic_demo: "Speak (demo)",
    heard: "Heard", fix_title: "Correct value", fix_amount: "Amount (₹)", fix_date: "Due date", save_btn: "Save",
    nothing_title: "I couldn't find a notice here", nothing_body: "Retake the photo in good light with the whole letter visible.", retake: "Retake photo",
    ask_officer: "Some details are unclear on the letter. Please confirm at the office.",
    listen: "Listen", next_steps_title: "What you can do next", disclaimer: "This is not legal advice. The decision is yours.",
    human_title: "This needs a human", human_desc: "This is an important notice. Free help is available here:",
    late_title: "The deadline has passed", late_body: "Contact the office today. Act now to avoid a penalty or disconnection.",
    remind_btn: "Set reminders", next_guard_btn: "Go to Reminders", days_left: "days left", days_left_1: "day left", today: "Due today", overdue: "days overdue",
    rem_title: "I'll remind you", rem_lead: "I'll call 3 days and 1 day before the deadline. For the demo, test a call now.",
    rem_d3: "3 days before", rem_d1: "1 day before", rem_soon: "soon", test_call: "Test call now",
    st_scheduled: "Scheduled", st_delivered: "Called", st_answered: "Answered",
    call_incoming: "Incoming call…", call_live: "Connected", call_sim: "Simulated call · telephony not connected",
    paid_yes: "Yes, paid", paid_no: "Not yet", call_mic: "Tap to speak your answer", call_end: "End call",
    history_title: "My notices", history_lead: "Every notice Kaaval has read.",
    confirmed: "Confirmed", pending: "Needs check", sample: "Sample",
    help_title: "Human help", help_lead: "Some papers need a person. These services help for free.",
    saved: "Saved", deleted: "Deleted", reminder_set: "Reminder scheduled", tap_audio: "Tap anywhere to enable audio.",
    mic_denied: "Microphone access denied. Use the buttons instead.", not_understood: "Didn't catch that. Say it again or tap a button.",
    st_ai: "AI reading", st_voice: "Sarvam voice", st_demo: "Demo mode",
    // Empty states
    history_empty_title: "No notices saved yet", history_empty_desc: "Photograph an official notice or try a sample to see Kaaval in action.",
    rem_empty_title: "No reminders scheduled", rem_empty_desc: "Confirm a notice and set reminders to get phone call alerts.", rem_empty_action: "Read a notice", rem_empty_action_demo: "Try a sample",
    files_empty_title: "No uploaded files yet", files_empty_desc: "Photos and PDFs you upload will appear here.", upload_file_btn: "Upload a notice",
    // Confirm modal
    confirm_title: "Please confirm",
    confirm_remove_samples: "Remove all sample notices from your history?",
    confirm_delete_completed: "Delete all completed notices?",
    confirm_delete_notice: "Delete this notice?",
    confirm_delete_rem: "Delete this reminder?",
    confirm_clear_rem: "Clear all answered reminders?",
    confirm_reset_prof: "Reset your profile and restart onboarding?",
    // Features
    ask_title: "Ask Kaaval", ask_tag: "Voice Q&A", ask_lead: "Ask any question about this notice by voice or typing.",
    ask_placeholder: "Ask a question... (e.g. Where do I pay?)",
    ask_disclaimer: "Answers are generated strictly from the notice facts. Not legal advice.",
    ask_q1: "Where do I pay?", ask_q2: "What if I don't pay?", ask_q3: "Can I pay in instalments?", ask_q4: "Who can help me?",
    ai_tag: "AI answer", offline_tag: "Kaaval answer", you_asked: "You asked:",
    share_family: "Share with family", copy_text: "Copy text", copied: "Notice summary copied to clipboard!",
    add_calendar: "Add to calendar (.ics)", official_visit: "Pay / visit official website",
    visit_website: "Visit official website",
  },
};

const ERRORS = {
  ta: {
    key_not_set: "Gemini key இல்லை. மாதிரி கடிதம் பயன்படுத்தவும்.",
    bad_key: "Gemini API key தவறானது. .env சரிபார்க்கவும்.",
    bad_model: "AI மாதிரி கிடைக்கவில்லை. .env-ல் LLM_MODEL சரிபார்க்கவும்.",
    rate_limit: "AI இலவச வரம்பு முடிந்தது. ஒரு நிமிடம் கழித்து மீண்டும் முயற்சிக்கவும்.",
    busy: "AI பிஸியாக உள்ளது. சில வினாடிகள் கழித்து மீண்டும் முயற்சிக்கவும்.",
    bad_image: "படத்தைத் திறக்க முடியவில்லை. JPG அல்லது PNG பயன்படுத்தவும்.",
  },
  en: {
    key_not_set: "Gemini key not set. Use a sample notice.",
    bad_key: "Gemini rejected the API key. Check .env.",
    bad_model: "AI model not available. Check LLM_MODEL in .env.",
    rate_limit: "AI free-tier limit reached. Try again in a minute.",
    busy: "AI is busy. Try again in a few seconds.",
    bad_image: "Couldn't open this image. Try a JPG or PNG.",
  },
};

// All non-ta/non-en languages share English error messages (fallback)
["hi","te","kn","ml","bn","mr","gu","pa","od"].forEach(l => { ERRORS[l] = ERRORS.en; });

// Non-ta/non-en translations — UI strings translated into each language.
// These extend the English strings, overriding keys that have localized versions.
// Keys not listed here fall back gracefully to English via t().
const _LANG_EXTRAS = {
  hi: {
    nav_home: "होम", nav_history: "मेरे नोटिस", nav_reminders: "रिमाइंडर", nav_help: "मानव सहायता",
    nav_settings: "प्रोफ़ाइल और सेटिंग्स", nav_privacy: "गोपनीयता नीति",
    reg_title: "काावल में आपका स्वागत है", reg_lead: "सरकारी पत्रों का आपका सरल संरक्षक।",
    reg_name_opt: "आपका नाम (वैकल्पिक)", reg_city_opt: "शहर / जिला (वैकल्पिक)",
    reg_lang: "पसंदीदा भाषा", reg_btn: "शुरू करें", reg_skip: "अतिथि के रूप में जारी रखें",
    home_title: "डरावना पत्र मिला? काावल को दिखाएँ।",
    home_lead: "पत्र की फ़ोटो लें। काावल उसे पढ़ेगा, सरल भाषा में समझाएगा और समय सीमा से पहले याद दिलाएगा।",
    photo_cta: "नोटिस की फ़ोटो लें", try_sample: "नमूना देखें",
    drop_title: "यहाँ फ़ोटो छोड़ें या चुनें", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB तक",
    photo_hint: "अच्छी रोशनी में, पूरा पत्र दिखे", photo_nokey: "फ़ोटो पढ़ने के लिए Gemini key चाहिए। नीचे नमूना आज़माएँ",
    demo_card_title: "नमूना नोटिस आज़माएँ",
    demo_card_lead: "API key नहीं है, इसलिए फ़ोटो पढ़ना बंद है। ये नमूने पूरा फ़्लो दिखाते हैं।",
    demo_try_link: "डेमो नोटिस आज़माएँ", try_sample_btn: "नमूना आज़माएँ",
    scan_title: "नोटिस पढ़ रहा हूँ…", scan_note: "इसमें कुछ सेकंड लगेंगे।",
    scan_1: "फ़ोटो सीधी कर रहा हूँ", scan_2: "टेक्स्ट पढ़ रहा हूँ", scan_3: "राशि खोज रहा हूँ", scan_4: "अंतिम तिथि खोज रहा हूँ",
    rb_title: "क्या यह सही है?", rb_lead: "मूल्य छूकर देखें कि यह पत्र में कहाँ था। गलत हो तो सुधारें।",
    speaking: "काावल बोल रहा है…", amount_label: "राशि", date_label: "अंतिम तिथि",
    amount_warn: "मैं इसे स्पष्ट नहीं पढ़ सका। कृपया पत्र देखकर पुष्टि करें।", date_warn: "तिथि अनिश्चित लगती है।",
    yes_btn: "हाँ, सही है", no_btn: "नहीं, गलत है",
    remind_btn: "रिमाइंडर सेट करें", days_left: "दिन बचे", days_left_1: "दिन बचा", today: "आज अंतिम दिन", overdue: "दिन बीत गए",
    history_title: "मेरे नोटिस", history_lead: "काावल ने जो नोटिस पढ़े।",
    confirmed: "पुष्टि हो गई", pending: "जाँच करना है", sample: "नमूना",
    help_title: "मानव सहायता", help_lead: "कुछ पत्रों के लिए इंसान की ज़रूरत है। ये सेवाएँ मुफ़्त में मदद करती हैं।",
    ask_title: "काावल से पूछें", ask_placeholder: "सवाल पूछें... (जैसे: कहाँ जमा करें?)",
    disclaimer: "यह कानूनी सलाह नहीं है। निर्णय आपका है।",
    save: "सहेजें", cancel: "रद्द करें", delete_btn: "हटाएँ", completed_badge: "हो गया",
    history_empty_title: "अभी कोई नोटिस नहीं", history_empty_desc: "कोई सरकारी नोटिस फ़ोटो लें या नमूना आज़माएँ।",
    rem_empty_title: "कोई रिमाइंडर नहीं", rem_empty_desc: "नोटिस की पुष्टि करें और रिमाइंडर सेट करें।", rem_empty_action: "नोटिस पढ़ें", rem_empty_action_demo: "नमूना आज़माएँ",
  },
  te: {
    nav_home: "హోమ్", nav_history: "నా నోటీసులు", nav_reminders: "రిమైండర్లు", nav_help: "మానవ సహాయం",
    nav_settings: "ప్రొఫైల్ & సెట్టింగ్స్", nav_privacy: "గోప్యతా విధానం",
    reg_title: "కావల్‌కు స్వాగతం", reg_lead: "ప్రభుత్వ పత్రాలకు మీ సులభమైన రక్షకుడు.",
    reg_name_opt: "మీ పేరు (ఐచ్ఛికం)", reg_city_opt: "నగరం / జిల్లా (ఐచ్ఛికం)",
    reg_lang: "ఇష్టమైన భాష", reg_btn: "ప్రారంభించండి", reg_skip: "అతిథిగా కొనసాగండి",
    home_title: "భయంకరమైన లేఖ వచ్చిందా? కావల్‌కు చూపించండి.",
    home_lead: "లేఖ ఫోటో తీయండి. కావల్ చదివి, సులభ పదాలలో వివరిస్తుంది, గడువుకు ముందు గుర్తు చేస్తుంది.",
    photo_cta: "నోటీసు ఫోటో తీయండి", try_sample: "నమూనా చూడండి",
    drop_title: "ఇక్కడ ఫోటో వేయండి లేదా ఎంచుకోండి", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB వరకు",
    photo_hint: "మంచి వెలుతురులో, పూర్తి లేఖ కనిపించేలా తీయండి",
    scan_title: "నోటీసు చదువుతున్నాను…", scan_note: "కొన్ని సెకన్లు పడుతుంది.",
    scan_1: "ఫోటో సరిచేస్తున్నాను", scan_2: "వచనం చదువుతున్నాను", scan_3: "మొత్తం వెతుకుతున్నాను", scan_4: "చివరి తేదీ వెతుకుతున్నాను",
    rb_title: "ఇది సరైనదేనా?", amount_label: "మొత్తం", date_label: "చివరి తేదీ",
    yes_btn: "అవును, సరైనది", no_btn: "కాదు, తప్పు",
    remind_btn: "రిమైండర్ సెట్ చేయండి", days_left: "రోజులు మిగిలాయి", days_left_1: "రోజు మిగిలింది", today: "ఈరోజే చివరి రోజు", overdue: "రోజులు గడిచాయి",
    history_title: "నా నోటీసులు", confirmed: "ధృవీకరించబడింది", pending: "తనిఖీ అవసరం", sample: "నమూనా",
    save: "సేవ్ చేయండి", cancel: "రద్దు చేయండి", delete_btn: "తొలగించండి", completed_badge: "పూర్తైంది",
    history_empty_title: "ఇంకా నోటీసులు లేవు", history_empty_desc: "ప్రభుత్వ నోటీసు ఫోటో తీయండి లేదా నమూనా ప్రయత్నించండి.",
    rem_empty_title: "రిమైండర్లు లేవు", rem_empty_desc: "నోటీసు నిర్ధారించి రిమైండర్లు సెట్ చేయండి.", rem_empty_action: "నోటీసు చదవండి", rem_empty_action_demo: "నమూనా ప్రయత్నించండి",
    disclaimer: "ఇది చట్టపరమైన సలహా కాదు. నిర్ణయం మీది.",
  },
  kn: {
    nav_home: "ಮುಖಪುಟ", nav_history: "ನನ್ನ ನೋಟಿಸ್‌ಗಳು", nav_reminders: "ರಿಮೈಂಡರ್‌ಗಳು", nav_help: "ಮಾನವ ಸಹಾಯ",
    nav_settings: "ಪ್ರೊಫೈಲ್ & ಸೆಟ್ಟಿಂಗ್‌ಗಳು", nav_privacy: "ಗೌಪ್ಯತಾ ನೀತಿ",
    reg_title: "ಕಾವಲ್‌ಗೆ ಸ್ವಾಗತ", reg_lead: "ಸರ್ಕಾರಿ ಪತ್ರಗಳಿಗೆ ನಿಮ್ಮ ಸರಳ ರಕ್ಷಕ.",
    reg_name_opt: "ನಿಮ್ಮ ಹೆಸರು (ಐಚ್ಛಿಕ)", reg_city_opt: "ನಗರ / ಜಿಲ್ಲೆ (ಐಚ್ಛಿಕ)",
    reg_lang: "ಆದ್ಯತೆಯ ಭಾಷೆ", reg_btn: "ಪ್ರಾರಂಭಿಸಿ", reg_skip: "ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಯಿರಿ",
    home_title: "ಭಯಾನಕ ಪತ್ರ ಬಂದಿತೇ? ಕಾವಲ್‌ಗೆ ತೋರಿಸಿ.",
    home_lead: "ಪತ್ರದ ಫೋಟೋ ತೆಗೆಯಿರಿ. ಕಾವಲ್ ಓದಿ, ಸರಳ ಮಾತಿನಲ್ಲಿ ವಿವರಿಸಿ, ಗಡುವಿನ ಮೊದಲು ನೆನಪಿಸುತ್ತದೆ.",
    photo_cta: "ನೋಟಿಸ್ ಫೋಟೋ ತೆಗೆಯಿರಿ", try_sample: "ಮಾದರಿ ನೋಡಿ",
    drop_title: "ಇಲ್ಲಿ ಫೋಟೋ ಹಾಕಿ ಅಥವಾ ಆಯ್ಕೆ ಮಾಡಿ", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB ವರೆಗೆ",
    photo_hint: "ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ, ಇಡೀ ಪತ್ರ ಕಾಣಿಸುವಂತೆ ತೆಗೆಯಿರಿ",
    scan_title: "ನೋಟಿಸ್ ಓದುತ್ತಿದ್ದೇನೆ…", scan_note: "ಕೆಲವು ಸೆಕೆಂಡ್‌ಗಳು ತಗಲುತ್ತದೆ.",
    scan_1: "ಫೋಟೋ ಸರಿಪಡಿಸುತ್ತಿದ್ದೇನೆ", scan_2: "ಪಠ್ಯ ಓದುತ್ತಿದ್ದೇನೆ", scan_3: "ಮೊತ್ತ ಹುಡುಕುತ್ತಿದ್ದೇನೆ", scan_4: "ಅಂತಿಮ ದಿನಾಂಕ ಹುಡುಕುತ್ತಿದ್ದೇನೆ",
    rb_title: "ಇದು ಸರಿಯೇ?", amount_label: "ಮೊತ್ತ", date_label: "ಅಂತಿಮ ದಿನಾಂಕ",
    yes_btn: "ಹೌದು, ಸರಿ", no_btn: "ಇಲ್ಲ, ತಪ್ಪು",
    remind_btn: "ರಿಮೈಂಡರ್ ಹೊಂದಿಸಿ", days_left: "ದಿನಗಳು ಉಳಿದಿದೆ", days_left_1: "ದಿನ ಉಳಿದಿದೆ", today: "ಇಂದೇ ಕೊನೆ", overdue: "ದಿನ ಮೀರಿದೆ",
    history_title: "ನನ್ನ ನೋಟಿಸ್‌ಗಳು", confirmed: "ದೃಢಪಡಿಸಲಾಗಿದೆ", pending: "ಪರಿಶೀಲಿಸಬೇಕು", sample: "ಮಾದರಿ",
    save: "ಉಳಿಸಿ", cancel: "ರದ್ದು", delete_btn: "ಅಳಿಸಿ", completed_badge: "ಮುಗಿದಿದೆ",
    history_empty_title: "ಇನ್ನೂ ನೋಟಿಸ್‌ಗಳಿಲ್ಲ", history_empty_desc: "ಸರ್ಕಾರಿ ನೋಟಿಸ್ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಮಾದರಿ ಪ್ರಯತ್ನಿಸಿ.",
    rem_empty_title: "ರಿಮೈಂಡರ್‌ಗಳಿಲ್ಲ", rem_empty_desc: "ನೋಟಿಸ್ ದೃಢಪಡಿಸಿ ರಿಮೈಂಡರ್ ಹೊಂದಿಸಿ.", rem_empty_action: "ನೋಟಿಸ್ ಓದಿ", rem_empty_action_demo: "ಮಾದರಿ ಪ್ರಯತ್ನಿಸಿ",
    disclaimer: "ಇದು ಕಾನೂನು ಸಲಹೆ ಅಲ್ಲ. ನಿರ್ಧಾರ ನಿಮ್ಮದು.",
  },
  ml: {
    nav_home: "ഹോം", nav_history: "എന്റെ നോട്ടീസുകൾ", nav_reminders: "റിമൈൻഡറുകൾ", nav_help: "മാനുഷ സഹായം",
    nav_settings: "പ്രൊഫൈൽ & ക്രമീകരണം", nav_privacy: "സ്വകാര്യതാ നയം",
    reg_title: "കാവലിലേക്ക് സ്വാഗതം", reg_lead: "സർക്കാർ കത്തുകളുടെ ലളിതമായ കാവൽക്കാരൻ.",
    reg_name_opt: "നിങ്ങളുടെ പേര് (ഓപ്ഷണൽ)", reg_city_opt: "നഗരം / ജില്ല (ഓപ്ഷണൽ)",
    reg_lang: "ഇഷ്ടമുള്ള ഭാഷ", reg_btn: "ആരംഭിക്കുക", reg_skip: "അതിഥിയായി തുടരുക",
    home_title: "ഭീതിദമായ കത്ത് കിട്ടിയോ? കാവലിനെ കാണിക്കൂ.",
    home_lead: "കത്തിന്റെ ഫോട്ടോ എടുക്കൂ. കാവൽ വായിച്ച്, ലളിതമായ ഭാഷയിൽ വ്യക്തമാക്കി, അവസാന തീയതിക്ക് മുൻപ് ഓർമ്മിപ്പിക്കും.",
    photo_cta: "നോട്ടീസ് ഫോട്ടോ എടുക്കൂ", try_sample: "സാമ്പിൾ കാണൂ",
    drop_title: "ഇവിടെ ഫോട്ടോ ഇടൂ അല്ലെങ്കിൽ തിരഞ്ഞെടുക്കൂ", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB വരെ",
    photo_hint: "നല്ല വെളിച്ചത്തിൽ, പൂർണ്ണ കത്ത് കാണുന്ന രീതിയിൽ",
    scan_title: "നോട്ടീസ് വായിക്കുന്നു…", scan_note: "ഇതിന് കുറച്ച് സെക്കൻഡ് വേണ്ടി വരും.",
    scan_1: "ഫോട്ടോ ശരിയാക്കുന്നു", scan_2: "ടെക്സ്റ്റ് വായിക്കുന്നു", scan_3: "തുക കണ്ടെത്തുന്നു", scan_4: "അവസാന തീയതി കണ്ടെത്തുന്നു",
    rb_title: "ഇത് ശരിയാണോ?", amount_label: "തുക", date_label: "അവസാന തീയതി",
    yes_btn: "അതെ, ശരിയാണ്", no_btn: "ഇല്ല, തെറ്റാണ്",
    remind_btn: "റിമൈൻഡർ സജ്ജമാക്കൂ", days_left: "ദിവസം ബാക്കി", days_left_1: "ദിവസം ബാക്കി", today: "ഇന്ന് അവസാന ദിനം", overdue: "ദിവസം കഴിഞ്ഞു",
    history_title: "എന്റെ നോട്ടീസുകൾ", confirmed: "സ്ഥിരീകരിച്ചു", pending: "പരിശോധിക്കണം", sample: "സാമ്പിൾ",
    save: "സേവ് ചെയ്യൂ", cancel: "റദ്ദാക്കൂ", delete_btn: "ഇല്ലാതാക്കൂ", completed_badge: "പൂർത്തിയായി",
    history_empty_title: "ഇനിയും നോട്ടീസുകൾ ഇല്ല", history_empty_desc: "ഒരു സർക്കാർ നോട്ടീസ് ഫോട്ടോ എടുക്കൂ അല്ലെങ്കിൽ സാമ്പിൾ ശ്രമിക്കൂ.",
    rem_empty_title: "റിമൈൻഡറുകൾ ഇല്ല", rem_empty_desc: "നോട്ടീസ് സ്ഥിരീകരിച്ച് റിമൈൻഡർ സജ്ജമാക്കൂ.", rem_empty_action: "നോട്ടീസ് വായിക്കൂ", rem_empty_action_demo: "സാമ്പിൾ ശ്രമിക്കൂ",
    disclaimer: "ഇത് നിയമ ഉപദേശം അല്ല. തീരുമാനം നിങ്ങളുടേതാണ്.",
  },
  bn: {
    nav_home: "হোম", nav_history: "আমার নোটিশ", nav_reminders: "রিমাইন্ডার", nav_help: "মানবিক সাহায্য",
    nav_settings: "প্রোফাইল ও সেটিংস", nav_privacy: "গোপনীয়তা নীতি",
    reg_title: "কাভালে স্বাগতম", reg_lead: "সরকারি চিঠির আপনার সরল রক্ষক।",
    reg_name_opt: "আপনার নাম (ঐচ্ছিক)", reg_city_opt: "শহর / জেলা (ঐচ্ছিক)",
    reg_lang: "পছন্দের ভাষা", reg_btn: "শুরু করুন", reg_skip: "অতিথি হিসাবে চালিয়ে যান",
    home_title: "ভয়ের চিঠি এসেছে? কাভালকে দেখান।",
    home_lead: "চিঠির ছবি তুলুন। কাভাল পড়বে, সহজ কথায় বুঝিয়ে বলবে এবং সময়সীমার আগে মনে করিয়ে দেবে।",
    photo_cta: "নোটিশের ছবি তুলুন", try_sample: "নমুনা দেখুন",
    drop_title: "এখানে ছবি রাখুন অথবা বেছে নিন", drop_sub: "JPG, PNG, HEIC, PDF · ১৫ MB পর্যন্ত",
    photo_hint: "ভালো আলোতে, পুরো চিঠি দেখা যাচ্ছে এমনভাবে তুলুন",
    scan_title: "নোটিশ পড়ছি…", scan_note: "কয়েক সেকেন্ড লাগবে।",
    scan_1: "ছবি ঠিক করছি", scan_2: "লেখা পড়ছি", scan_3: "পরিমাণ খুঁজছি", scan_4: "শেষ তারিখ খুঁজছি",
    rb_title: "এটা কি সঠিক?", amount_label: "পরিমাণ", date_label: "শেষ তারিখ",
    yes_btn: "হ্যাঁ, সঠিক", no_btn: "না, ভুল",
    remind_btn: "রিমাইন্ডার সেট করুন", days_left: "দিন বাকি", days_left_1: "দিন বাকি", today: "আজই শেষ দিন", overdue: "দিন পেরিয়ে গেছে",
    history_title: "আমার নোটিশ", confirmed: "নিশ্চিত হয়েছে", pending: "যাচাই করতে হবে", sample: "নমুনা",
    save: "সংরক্ষণ করুন", cancel: "বাতিল করুন", delete_btn: "মুছুন", completed_badge: "সম্পন্ন",
    history_empty_title: "এখনো কোনো নোটিশ নেই", history_empty_desc: "একটি সরকারি নোটিশের ছবি তুলুন অথবা নমুনা চেষ্টা করুন।",
    rem_empty_title: "কোনো রিমাইন্ডার নেই", rem_empty_desc: "নোটিশ নিশ্চিত করুন এবং রিমাইন্ডার সেট করুন।", rem_empty_action: "নোটিশ পড়ুন", rem_empty_action_demo: "নমুনা চেষ্টা করুন",
    disclaimer: "এটি আইনি পরামর্শ নয়। সিদ্ধান্ত আপনার।",
  },
  mr: {
    nav_home: "मुख्यपृष्ठ", nav_history: "माझ्या नोटिसा", nav_reminders: "रिमाइंडर", nav_help: "मानवी मदत",
    nav_settings: "प्रोफाइल आणि सेटिंग्ज", nav_privacy: "गोपनीयता धोरण",
    reg_title: "काावलमध्ये आपले स्वागत आहे", reg_lead: "सरकारी पत्रांसाठी आपला साधा संरक्षक.",
    reg_name_opt: "तुमचे नाव (ऐच्छिक)", reg_city_opt: "शहर / जिल्हा (ऐच्छिक)",
    reg_lang: "आवडती भाषा", reg_btn: "सुरू करा", reg_skip: "पाहुणे म्हणून सुरू ठेवा",
    home_title: "भयावह पत्र आले? काावलला दाखवा.",
    home_lead: "पत्राचा फोटो घ्या. काावल वाचेल, साध्या शब्दांत समजावेल आणि अंतिम मुदतीआधी आठवण करून देईल.",
    photo_cta: "नोटीसचा फोटो घ्या", try_sample: "नमुना पाहा",
    drop_title: "इथे फोटो टाका किंवा निवडा", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB पर्यंत",
    photo_hint: "चांगल्या प्रकाशात, पूर्ण पत्र दिसेल असा",
    scan_title: "नोटीस वाचत आहे…", scan_note: "काही सेकंद लागतील.",
    scan_1: "फोटो व्यवस्थित करत आहे", scan_2: "मजकूर वाचत आहे", scan_3: "रक्कम शोधत आहे", scan_4: "अंतिम तारीख शोधत आहे",
    rb_title: "हे बरोबर आहे का?", amount_label: "रक्कम", date_label: "अंतिम तारीख",
    yes_btn: "हो, बरोबर आहे", no_btn: "नाही, चुकीचे आहे",
    remind_btn: "रिमाइंडर सेट करा", days_left: "दिवस शिल्लक", days_left_1: "दिवस शिल्लक", today: "आज शेवटचा दिवस", overdue: "दिवस उलटले",
    history_title: "माझ्या नोटिसा", confirmed: "पुष्टी झाली", pending: "तपासणे बाकी", sample: "नमुना",
    save: "जतन करा", cancel: "रद्द करा", delete_btn: "हटवा", completed_badge: "पूर्ण झाले",
    history_empty_title: "अजून नोटिसा नाहीत", history_empty_desc: "एखाद्या सरकारी नोटीसचा फोटो घ्या किंवा नमुना वापरून पाहा.",
    rem_empty_title: "रिमाइंडर नाहीत", rem_empty_desc: "नोटीसची पुष्टी करा आणि रिमाइंडर सेट करा.", rem_empty_action: "नोटीस वाचा", rem_empty_action_demo: "नमुना वापरून पाहा",
    disclaimer: "हे कायदेशीर सल्ला नाही. निर्णय तुमचा आहे.",
  },
  gu: {
    nav_home: "હોમ", nav_history: "મારા નોટિસ", nav_reminders: "રિમાઇન્ડર", nav_help: "માનવ સહાય",
    nav_settings: "પ્રોફાઇલ અને સેટિંગ્સ", nav_privacy: "ગોપનીયતા નીતિ",
    reg_title: "કાવલમાં આપનું સ્વાગત છે", reg_lead: "સરકારી પત્રો માટે આપનો સરળ રક્ષક.",
    reg_name_opt: "તમારું નામ (વૈકલ્પિક)", reg_city_opt: "શહેર / જિલ્લો (વૈકલ્પિક)",
    reg_lang: "પસંદીદા ભાષા", reg_btn: "શરૂ કરો", reg_skip: "મહેમાન તરીકે ચાલુ રાખો",
    home_title: "ડરામણો પત્ર આવ્યો? કાવલને બતાવો.",
    home_lead: "પત્રનો ફોટો લો. કાવલ વાંચશે, સરળ ભાષામાં સમજાવશે અને છેલ્લી તારીખ પહેલા યાદ કરાવશે.",
    photo_cta: "નોટિસનો ફોટો લો", try_sample: "નમૂનો જુઓ",
    drop_title: "અહીં ફોટો નાખો અથવા પસંદ કરો", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB સુધી",
    photo_hint: "સારા પ્રકાશમાં, આખો પત્ર દેખાય તેમ",
    scan_title: "નોટિસ વાંચી રહ્યો છું…", scan_note: "થોડી સેકન્ડ લાગશે.",
    scan_1: "ફોટો ઠીક કરી રહ્યો છું", scan_2: "ટેક્સ્ટ વાંચી રહ્યો છું", scan_3: "રકમ શોધી રહ્યો છું", scan_4: "છેલ્લી તારીખ શોધી રહ્યો છું",
    rb_title: "આ સાચું છે?", amount_label: "રકમ", date_label: "છેલ્લી તારીખ",
    yes_btn: "હા, સાચું", no_btn: "ના, ખોટું",
    remind_btn: "રિમાઇન્ડર સેટ કરો", days_left: "દિવસ બાકી", days_left_1: "દિવસ બાકી", today: "આજે છેલ્લો દિવસ", overdue: "દિવસ વીતી ગયા",
    history_title: "મારા નોટિસ", confirmed: "પુષ્ટિ થઈ", pending: "તપાસ બાકી", sample: "નમૂનો",
    save: "સાચવો", cancel: "રદ કરો", delete_btn: "ભૂંસો", completed_badge: "પૂર્ણ",
    history_empty_title: "હજી કોઈ નોટિસ નથી", history_empty_desc: "સરકારી નોટિસ ફોટો લો અથવા નમૂનો અજમાવો.",
    rem_empty_title: "કોઈ રિમાઇન્ડર નથી", rem_empty_desc: "નોટિસ કન્ફર્મ કરો અને રિમાઇન્ડર સેટ કરો.", rem_empty_action: "નોટિસ વાંચો", rem_empty_action_demo: "નમૂનો અજમાવો",
    disclaimer: "આ કાનૂની સલાહ નથી. નિર્ણય આપનો છે.",
  },
  pa: {
    nav_home: "ਘਰ", nav_history: "ਮੇਰੇ ਨੋਟਿਸ", nav_reminders: "ਰਿਮਾਈਂਡਰ", nav_help: "ਮਨੁੱਖੀ ਮਦਦ",
    nav_settings: "ਪ੍ਰੋਫਾਈਲ ਅਤੇ ਸੈਟਿੰਗਾਂ", nav_privacy: "ਗੋਪਨੀਯਤਾ ਨੀਤੀ",
    reg_title: "ਕਾਵਲ ਵਿੱਚ ਜੀ ਆਇਆਂ", reg_lead: "ਸਰਕਾਰੀ ਪੱਤਰਾਂ ਲਈ ਤੁਹਾਡਾ ਸਰਲ ਰਖਵਾਲਾ।",
    reg_name_opt: "ਤੁਹਾਡਾ ਨਾਮ (ਵਿਕਲਪਿਕ)", reg_city_opt: "ਸ਼ਹਿਰ / ਜ਼ਿਲ੍ਹਾ (ਵਿਕਲਪਿਕ)",
    reg_lang: "ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ", reg_btn: "ਸ਼ੁਰੂ ਕਰੋ", reg_skip: "ਮਹਿਮਾਨ ਵਜੋਂ ਜਾਰੀ ਰੱਖੋ",
    home_title: "ਡਰਾਉਣਾ ਪੱਤਰ ਆਇਆ? ਕਾਵਲ ਨੂੰ ਦਿਖਾਓ।",
    home_lead: "ਪੱਤਰ ਦੀ ਫੋਟੋ ਲਓ। ਕਾਵਲ ਪੜ੍ਹੇਗਾ, ਸਰਲ ਭਾਸ਼ਾ ਵਿੱਚ ਸਮਝਾਏਗਾ ਅਤੇ ਆਖਰੀ ਤਾਰੀਖ ਤੋਂ ਪਹਿਲਾਂ ਯਾਦ ਦਿਵਾਏਗਾ।",
    photo_cta: "ਨੋਟਿਸ ਦੀ ਫੋਟੋ ਲਓ", try_sample: "ਨਮੂਨਾ ਦੇਖੋ",
    drop_title: "ਇੱਥੇ ਫੋਟੋ ਪਾਓ ਜਾਂ ਚੁਣੋ", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB ਤੱਕ",
    photo_hint: "ਚੰਗੀ ਰੋਸ਼ਨੀ ਵਿੱਚ, ਪੂਰਾ ਪੱਤਰ ਦਿਖਾਈ ਦੇਣਾ ਚਾਹੀਦਾ ਹੈ",
    scan_title: "ਨੋਟਿਸ ਪੜ੍ਹ ਰਿਹਾ ਹਾਂ…", scan_note: "ਕੁਝ ਸਕਿੰਟ ਲੱਗਣਗੇ।",
    scan_1: "ਫੋਟੋ ਠੀਕ ਕਰ ਰਿਹਾ ਹਾਂ", scan_2: "ਟੈਕਸਟ ਪੜ੍ਹ ਰਿਹਾ ਹਾਂ", scan_3: "ਰਕਮ ਲੱਭ ਰਿਹਾ ਹਾਂ", scan_4: "ਆਖਰੀ ਤਾਰੀਖ ਲੱਭ ਰਿਹਾ ਹਾਂ",
    rb_title: "ਕੀ ਇਹ ਸਹੀ ਹੈ?", amount_label: "ਰਕਮ", date_label: "ਆਖਰੀ ਤਾਰੀਖ",
    yes_btn: "ਹਾਂ, ਸਹੀ ਹੈ", no_btn: "ਨਹੀਂ, ਗਲਤ ਹੈ",
    remind_btn: "ਰਿਮਾਈਂਡਰ ਸੈੱਟ ਕਰੋ", days_left: "ਦਿਨ ਬਾਕੀ", days_left_1: "ਦਿਨ ਬਾਕੀ", today: "ਅੱਜ ਆਖਰੀ ਦਿਨ", overdue: "ਦਿਨ ਲੰਘ ਗਏ",
    history_title: "ਮੇਰੇ ਨੋਟਿਸ", confirmed: "ਪੁਸ਼ਟੀ ਹੋਈ", pending: "ਜਾਂਚਣਾ ਬਾਕੀ ਹੈ", sample: "ਨਮੂਨਾ",
    save: "ਸੁਰੱਖਿਅਤ ਕਰੋ", cancel: "ਰੱਦ ਕਰੋ", delete_btn: "ਮਿਟਾਓ", completed_badge: "ਮੁਕੰਮਲ",
    history_empty_title: "ਅਜੇ ਕੋਈ ਨੋਟਿਸ ਨਹੀਂ", history_empty_desc: "ਕੋਈ ਸਰਕਾਰੀ ਨੋਟਿਸ ਫੋਟੋ ਲਓ ਜਾਂ ਨਮੂਨਾ ਅਜ਼ਮਾਓ।",
    rem_empty_title: "ਕੋਈ ਰਿਮਾਈਂਡਰ ਨਹੀਂ", rem_empty_desc: "ਨੋਟਿਸ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ ਅਤੇ ਰਿਮਾਈਂਡਰ ਸੈੱਟ ਕਰੋ।", rem_empty_action: "ਨੋਟਿਸ ਪੜ੍ਹੋ", rem_empty_action_demo: "ਨਮੂਨਾ ਅਜ਼ਮਾਓ",
    disclaimer: "ਇਹ ਕਾਨੂੰਨੀ ਸਲਾਹ ਨਹੀਂ ਹੈ। ਫੈਸਲਾ ਤੁਹਾਡਾ ਹੈ।",
  },
  od: {
    nav_home: "ହୋମ", nav_history: "ମୋ ନୋଟିସ", nav_reminders: "ରିମାଇଣ୍ଡର", nav_help: "ମଣିଷ ସାହାଯ୍ୟ",
    nav_settings: "ପ୍ରୋଫାଇଲ ଏବଂ ସେଟିଂ", nav_privacy: "ଗୋପନୀୟତା ନୀତି",
    reg_title: "କାଭଲ-ରେ ସ୍ୱାଗତ", reg_lead: "ସରକାରୀ ଚିଠି ପାଇଁ ଆପଣଙ୍କ ସରଳ ରକ୍ଷାକର୍ତ୍ତା।",
    reg_name_opt: "ଆପଣଙ୍କ ନାମ (ଐଚ୍ଛିକ)", reg_city_opt: "ସହର / ଜିଲ୍ଲା (ଐଚ୍ଛିକ)",
    reg_lang: "ପସନ୍ଦର ଭାଷା", reg_btn: "ଆରମ୍ଭ କରନ୍ତୁ", reg_skip: "ଅତିଥି ଭାବେ ଜାରି ରଖନ୍ତୁ",
    home_title: "ଭୟାବହ ଚିଠି ଆସିଛି? କାଭଲ-କୁ ଦେଖାନ୍ତୁ।",
    home_lead: "ଚିଠିର ଫୋଟୋ ନିନ୍ତୁ। କାଭଲ ପଢ଼ିବ, ସରଳ ଭାଷାରେ ବୁଝାଇବ ଏବଂ ଶେଷ ତାରିଖ ପୂର୍ବରୁ ମନେ କରାଇବ।",
    photo_cta: "ନୋଟିସ ଫୋଟୋ ନିନ୍ତୁ", try_sample: "ନମୁନା ଦେଖନ୍ତୁ",
    drop_title: "ଏଠାରେ ଫୋଟୋ ରଖନ୍ତୁ ବା ବାଛନ୍ତୁ", drop_sub: "JPG, PNG, HEIC, PDF · 15 MB ପର୍ଯ୍ୟନ୍ତ",
    photo_hint: "ଭଲ ଆଲୋକରେ, ପୁରା ଚିଠି ଦେଖା ଯାଉ",
    scan_title: "ନୋଟିସ ପଢ଼ୁଛି…", scan_note: "କିଛି ସେକେଣ୍ଡ ଲାଗିବ।",
    scan_1: "ଫୋଟୋ ଠିକ କରୁଛି", scan_2: "ଲେଖା ପଢ଼ୁଛି", scan_3: "ପରିମାଣ ଖୋଜୁଛି", scan_4: "ଶେଷ ତାରିଖ ଖୋଜୁଛି",
    rb_title: "ଏଟା ସଠିକ ଅଛି?", amount_label: "ପରିମାଣ", date_label: "ଶେଷ ତାରିଖ",
    yes_btn: "ହଁ, ଠିକ ଅଛି", no_btn: "ନାହିଁ, ଭୁଲ",
    remind_btn: "ରିମାଇଣ୍ଡର ସେଟ କରନ୍ତୁ", days_left: "ଦିନ ବାକି", days_left_1: "ଦିନ ବାକି", today: "ଆଜି ଶେଷ ଦିନ", overdue: "ଦିନ ବିତି ଯାଇଛି",
    history_title: "ମୋ ନୋଟିସ", confirmed: "ନିଶ୍ଚିତ ହୋଇଛି", pending: "ଯାଞ୍ଚ ଦରକାର", sample: "ନମୁନା",
    save: "ସଞ୍ଚୟ କରନ୍ତୁ", cancel: "ବାତିଲ କରନ୍ତୁ", delete_btn: "ଡିଲ୍ଟ କରନ୍ତୁ", completed_badge: "ସମ୍ପୂର୍ଣ",
    history_empty_title: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ନୋଟିସ ନାହିଁ", history_empty_desc: "ଗୋଟିଏ ସରକାରୀ ନୋଟିସ ଫୋଟୋ ନିନ୍ତୁ ବା ନମୁନା ଚେଷ୍ଟା କରନ୍ତୁ।",
    rem_empty_title: "କୌଣସି ରିମାଇଣ୍ଡର ନାହିଁ", rem_empty_desc: "ନୋଟିସ ନିଶ୍ଚିତ କରନ୍ତୁ ଏବଂ ରିମାଇଣ୍ଡର ସେଟ କରନ୍ତୁ।", rem_empty_action: "ନୋଟିସ ପଢ଼ନ୍ତୁ", rem_empty_action_demo: "ନମୁନା ଚେଷ୍ଟା କରନ୍ତୁ",
    disclaimer: "ଏହା ଆଇନ ପରାମର୍ଶ ନୁହେଁ। ନିଷ୍ପତ୍ତି ଆପଣଙ୍କ।",
  },
};
// Merge each language's extras on top of English (English is the complete base)
Object.keys(_LANG_EXTRAS).forEach(l => {
  I18N[l] = Object.assign({}, I18N.en, _LANG_EXTRAS[l]);
});


function t(k) { return (I18N[state.lang] && I18N[state.lang][k]) || (I18N.en && I18N.en[k]) || k; }
function L(ta, en) { return state.lang === "ta" ? ta : en; }

// ---------------------------------------------------------------- state
const SUPPORTED_LANGS = new Set(Object.keys(LANG_META));
const state = {
  lang: (() => { try { const l = localStorage.getItem("kaaval_lang"); return SUPPORTED_LANGS.has(l) ? l : "ta"; } catch { return "ta"; } })(),
  elder: (() => { try { return localStorage.getItem("kaaval_elder") === "true"; } catch { return false; } })(),
  status: null, samples: [], notice: null, photoUrl: null, explainOut: null, pendingAudio: null,
  notices: [], reminders: [], lastSpeech: null, screen: "home", profile: null,
  askChatHistory: [],
};

// ---------------------------------------------------------------- in-app confirm dialog (A1)
function showConfirmDialog({ title, desc, confirmText, danger = true, triggerEl = null }) {
  return new Promise((resolve) => {
    const overlay = $("confirmOverlay");
    const titleEl = $("confirmTitle");
    const descEl = $("confirmDesc");
    const cancelBtn = $("confirmCancelBtn");
    const okBtn = $("confirmOkBtn");

    titleEl.textContent = title || t("confirm_title");
    descEl.textContent = desc || "";
    okBtn.textContent = confirmText || t("delete_btn");
    okBtn.className = danger ? "btn danger" : "btn primary";

    overlay.hidden = false;
    cancelBtn.focus();

    function cleanup() {
      overlay.hidden = true;
      document.removeEventListener("keydown", onKeyDown);
      if (triggerEl && typeof triggerEl.focus === "function") {
        try { triggerEl.focus(); } catch {}
      }
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        cleanup();
        resolve(false);
      } else if (e.key === "Tab") {
        if (e.shiftKey && document.activeElement === cancelBtn) {
          e.preventDefault(); okBtn.focus();
        } else if (!e.shiftKey && document.activeElement === okBtn) {
          e.preventDefault(); cancelBtn.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);

    cancelBtn.onclick = () => { cleanup(); resolve(false); };
    okBtn.onclick = () => { cleanup(); resolve(true); };
  });
}

// ---------------------------------------------------------------- reusable empty state (A4)
function renderEmptyState({ iconName, title, desc, actions = [] }) {
  const wrap = el("div", "empty-state-card");
  const icCircle = el("div", "empty-icon-circle");
  icCircle.appendChild(icon(iconName));
  const tEl = el("h3", "empty-title", title);
  const dEl = el("p", "empty-desc", desc);
  wrap.append(icCircle, tEl, dEl);
  if (Array.isArray(actions) && actions.length) {
    const actRow = el("div", "empty-actions");
    actions.forEach((a) => {
      const btn = el("button", `btn ${a.variant || "primary"}`, a.text);
      btn.type = "button";
      btn.onclick = a.onClick;
      actRow.appendChild(btn);
    });
    wrap.appendChild(actRow);
  }
  return wrap;
}

// ---------------------------------------------------------------- helpers
function fmtAmount(val) {
  if (val == null || val === "") return "—";
  const n = Number(val);
  return isNaN(n) ? String(val) : `₹${n.toLocaleString("en-IN")}`;
}
function parseDate(iso) {
  if (!iso) return null;
  const parts = String(iso).split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}
function fmtDate(iso, short = false) {
  const d = parseDate(iso);
  if (!d) return "—";
  const months = LANG_MONTHS[state.lang] || EN_MONTHS;
  return short ? `${d.getDate()} ${months[d.getMonth()].slice(0, 3)}` : `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
function daysLeft(iso) {
  const d = parseDate(iso);
  if (!d) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((d - today) / (1000 * 60 * 60 * 24));
}
function daysText(dl) {
  if (dl == null) return "—";
  if (dl < 0) return `${Math.abs(dl)} ${t("overdue")}`;
  if (dl === 0) return t("today");
  if (dl === 1) return `1 ${t("days_left_1")}`;
  return `${dl} ${t("days_left")}`;
}
function daysTone(dl) {
  if (dl == null) return "";
  if (dl < 0) return "overdue";
  if (dl <= 3) return "urgent";
  if (dl <= 7) return "soon";
  return "";
}

// ---------------------------------------------------------------- API client
async function api(path, opts = {}) {
  const res = await fetch(path, opts);
  if (!res.ok) {
    let payload;
    try { payload = await res.json(); } catch { payload = { detail: await res.text() }; }
    const err = new Error(payload.detail?.message || payload.detail || payload.message || res.statusText);
    err.status = res.status; err.payload = payload.detail || payload;
    throw err;
  }
  const ct = res.headers.get("content-type") || "";
  return ct.includes("json") ? res.json() : res.text();
}
async function postJSON(path, data) {
  return api(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
}

// ---------------------------------------------------------------- toast & notif popup (A6)
function toast(msg, type = "info") {
  const box = $("toasts");
  const tDiv = el("div", `toast ${type}`);
  tDiv.append(el("span", null, msg));
  const x = el("button", null, "×");
  x.type = "button";
  x.setAttribute("aria-label", "Close");
  x.onclick = () => tDiv.remove();
  tDiv.appendChild(x);
  box.prepend(tDiv);
  while (box.children.length > 3) {
    box.lastElementChild.remove();
  }
  if (type !== "error") {
    setTimeout(() => { if (tDiv.parentNode) tDiv.remove(); }, 5000);
  }
}

function errorToast(err) {
  console.error("Kaaval error:", err);
  const code = err?.payload?.code || err?.code;
  const map = ERRORS[state.lang] || ERRORS.en;
  toast((code && map[code]) || err.message || t("busy"), "error");
}

function showNotificationPopup(notice, onOpen) {
  const box = $("toasts");
  const p = el("div", "notif-popup");
  const head = el("div", "notif-header");
  head.append(icon("bell"), el("strong", null, t("notif_due")));
  const x = el("button", "notif-close", "×");
  x.type = "button";
  x.setAttribute("aria-label", "Close");
  x.onclick = () => p.remove();
  head.appendChild(x);

  const types = TYPE_LABELS[state.lang] || TYPE_LABELS.en;
  const typeText = types[notice?.notice_type] || types.other;
  const amtText = fmtAmount(notice?.amount);
  const dueText = notice?.due_date ? fmtDate(notice.due_date) : "";

  const bodyEl = el("div", "notif-body");
  bodyEl.textContent = `${typeText} · ${amtText}${dueText ? ` · ${dueText}` : ""}`;

  const acts = el("div", "notif-actions");
  const openBtn = el("button", "btn saffron", t("notif_open"));
  openBtn.type = "button";
  openBtn.onclick = () => { p.remove(); if (onOpen) onOpen(); };
  const dismissBtn = el("button", "btn outline light", t("notif_dismiss"));
  dismissBtn.type = "button";
  dismissBtn.onclick = () => p.remove();
  acts.append(openBtn, dismissBtn);

  p.append(head, bodyEl, acts);
  box.prepend(p);
  while (box.children.length > 3) {
    box.lastElementChild.remove();
  }
}

// ---------------------------------------------------------------- audio / speech
let currentAudio = null;

function setPlayBtnState(playing) {
  const btn = $("playBtn");
  const ic = $("playIc");
  const prog = $("playProg");
  if (!btn) return;
  btn.classList.toggle("playing", !!playing);
  btn.setAttribute("aria-pressed", playing ? "true" : "false");
  if (ic) ic.innerHTML = playing
    ? '<use href="#i-pause"/>'
    : '<use href="#i-play"/>';
  if (!playing && prog) prog.style.width = "0%";
}

function stopSpeech() {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  state.lastSpeech = null;
  setPlayBtnState(false);
}

function speakVoiceData(voiceData) {
  stopSpeech();
  const pace = Number(localStorage.getItem("kaaval_pace") || (state.elder ? "0.75" : "0.9"));
  if (voiceData && (voiceData.audio_url || voiceData.url)) {
    const url = voiceData.audio_url || voiceData.url;
    const a = new Audio(url);
    currentAudio = a;
    a.ontimeupdate = () => {
      if (a.duration) {
        const pct = Math.min(100, (a.currentTime / a.duration) * 100);
        const prog = $("playProg");
        if (prog) prog.style.width = `${pct}%`;
      }
    };
    a.onplay = () => setPlayBtnState(true);
    a.onended = () => { currentAudio = null; setPlayBtnState(false); };
    a.onerror = () => { currentAudio = null; setPlayBtnState(false); };
    a.play().catch((err) => {
      // Autoplay blocked by browser policy — user can tap Listen
      currentAudio = null;
      setPlayBtnState(false);
      state.pendingAudio = url;
    });
    return;
  }
  if (voiceData && voiceData.text) {
    speakBrowser(voiceData.text, state.lang, pace);
  }
}

function speakBrowser(text, lang, pace = 0.9) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = (LANG_META[lang] || LANG_META.en).bcp47;
  u.rate = pace <= 0.8 ? 0.8 : 0.95;
  u.onstart = () => setPlayBtnState(true);
  u.onend = () => setPlayBtnState(false);
  u.onerror = () => setPlayBtnState(false);
  window.speechSynthesis.speak(u);
}

async function speakText(text, lang = state.lang) {
  stopSpeech();
  const pace = Number(localStorage.getItem("kaaval_pace") || (state.elder ? "0.75" : "0.9"));
  try {
    const res = await postJSON("/api/tts", { text, lang, pace });
    speakVoiceData(res);
  } catch {
    speakBrowser(text, lang, pace);
  }
}

// ---------------------------------------------------------------- scroll reveal & animations
let scrollObserver = null;
function initScrollReveal() {
  if (scrollObserver) {
    try { scrollObserver.disconnect(); } catch {}
  }
  if (typeof IntersectionObserver === "undefined") {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
    return;
  }
  scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
      }
    });
  }, { threshold: 0.05, rootMargin: "0px 0px -20px 0px" });

  document.querySelectorAll(".card:not(.paper), .stat, .hero, .notice-card-wrap, .help-card, .timeline li").forEach((el) => {
    el.classList.add("reveal");
    scrollObserver.observe(el);
  });
}
function triggerScrollReveal() {
  setTimeout(initScrollReveal, 30);
}

// ---------------------------------------------------------------- navigation
const FLOW = { readback: 2, explain: 3, reminders: 4, scan: 1 };
function show(name) {
  state.screen = name;
  document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== `screen-${name}`));
  document.querySelectorAll(".nav").forEach((n) => n.classList.toggle("active",
    n.dataset.go === name || (n.dataset.go === "home" && ["scan", "readback", "explain"].includes(name))));
  const step = FLOW[name];
  const inFlow = step && (name !== "reminders" || state.notice);
  $("flow").hidden = !inFlow;
  document.querySelectorAll("#flow li").forEach((li) => {
    const s = Number(li.dataset.step);
    li.classList.toggle("active", s === step); li.classList.toggle("done", s < step);
  });
  if (name !== "readback" && name !== "explain") stopSpeech();
  window.scrollTo({ top: 0, behavior: "smooth" });
  triggerScrollReveal();
}
document.querySelectorAll("[data-go]").forEach((n) => (n.onclick = () => go(n.dataset.go)));
document.querySelectorAll("#flow li").forEach((li) => {
  li.onclick = () => {
    const s = Number(li.dataset.step);
    if (s === 1) go("home");
    else if (s === 2 && state.notice) readback(state.notice, false);
    else if (s === 3 && (state.explainOut || state.notice?.final)) {
      if (state.explainOut) explainScreen(state.explainOut, false);
      else reopen(state.notice);
    }
    else if (s === 4) go("reminders");
  };
});
async function go(name) {
  if (name === "history") await loadHistory();
  if (name === "reminders") await loadReminders();
  if (name === "help") await loadHelp();
  if (name === "settings") await loadSettings();
  if (name === "privacy") renderPrivacy();
  show(name);
}

// ---------------------------------------------------------------- elder mode (C4)
function setElderMode(enabled) {
  state.elder = !!enabled;
  try { localStorage.setItem("kaaval_elder", state.elder ? "true" : "false"); } catch {}
  document.body.classList.toggle("elder", state.elder);
  if ($("profElder")) $("profElder").checked = state.elder;
  if ($("regElder")) $("regElder").checked = state.elder;
}

// ---------------------------------------------------------------- status & home
async function loadStatus() {
  try {
    state.status = await api("/api/status");
    renderStatus();
  } catch { /* offline default */ }
}
function renderStatus() {
  const box = $("statusChips");
  if (!box) return;
  box.innerHTML = "";
  const s = state.status || { extract: false, voice: false, demo_mode: true };
  const add = (label, on) => {
    const c = el("span", `chip ${on ? "on" : ""}`, label);
    box.appendChild(c);
  };
  add(t("st_ai"), s.extract);
  add(t("st_voice"), s.voice);
  if (s.demo_mode) add(t("st_demo"), true);
  renderDemoCard();
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? t("greet_m") : h < 17 ? t("greet_a") : t("greet_e");
}

// ---------------------------------------------------------------- samples (Home screen)
const SAMPLE_ICON = { tneb_sample: ["doc", ""], tax_sample_misread: ["alert", "warn"], court_sample: ["help", "hi"] };

function buildSampleButtons(container, miniStyle = false) {
  container.innerHTML = "";
  const list = Array.isArray(state.samples) && state.samples.length ? state.samples : [
    { id: "tneb_sample", label_ta: "மின் இணைப்பு துண்டிப்பு அறிவிப்பு" },
    { id: "tax_sample_misread", label_ta: "சொத்து வரி கேட்பு (பிழையான வாசிப்பு)" },
    { id: "court_sample", label_ta: "நீதிமன்ற அழைப்பாணை" }
  ];
  list.forEach((s) => {
    const b = el("button", miniStyle ? "sample mini" : "sample"); b.type = "button";
    const [ic, tone] = SAMPLE_ICON[s.id] || ["doc", ""];
    const ib = el("span", `s-ic ${tone}`); ib.appendChild(icon(ic));
    b.append(ib, el("span", null, state.lang === "en" ? (SAMPLE_EN[s.id] || s.label_ta) : s.label_ta), icon("arrow", "ic arrow"));
    b.onclick = () => openSample(s.id);
    container.appendChild(b);
  });
}

function renderSamples() {
  const box = $("samples");
  if (box) buildSampleButtons(box, false);
  const mini = $("samplesMini");
  if (mini) buildSampleButtons(mini, true);
}

function renderDemoCard() {
  const noKey = !(state.status && state.status.extract);
  const demoCard = $("demoCard");
  const demoLinkRow = $("demoLinkRow");
  const dropZone = $("dropZone");
  const photoEl = $("photo");
  const hint = $("photoHint");
  const dropDemoLink = $("dropDemoLink");

  if (demoCard) {
    demoCard.hidden = !noKey;
    if (!noKey && demoLinkRow) demoLinkRow.hidden = false;
    else if (demoLinkRow) demoLinkRow.hidden = true;
    // Populate demo card text
    const title = $("demoCdTitle"); if (title) title.textContent = t("demo_card_title");
    const lead = $("demoCdLead"); if (lead) lead.textContent = t("demo_card_lead");
    const tag = $("demoCdTag"); if (tag) tag.textContent = t("samples_tag");
  }

  if (hint) {
    hint.textContent = noKey ? t("photo_nokey") : t("photo_hint");
    hint.className = noKey ? "drop-tip warn" : "drop-tip";
  }

  // Drop zone: when no key, clicking the file input is blocked; redirect to demo card
  if (photoEl && dropZone) {
    if (noKey) {
      photoEl.setAttribute("disabled", "disabled");
      dropZone.classList.add("no-key");
      dropZone.setAttribute("title", t("photo_nokey"));
      // Override label click to scroll instead
      dropZone.onclick = (e) => {
        e.preventDefault();
        const card = $("demoCard");
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    } else {
      photoEl.removeAttribute("disabled");
      dropZone.classList.remove("no-key");
      dropZone.removeAttribute("title");
      dropZone.onclick = null;
    }
  }

  if (dropDemoLink) {
    dropDemoLink.hidden = !noKey;
    if (!noKey && demoLinkRow) {
      demoLinkRow.hidden = false;
      const link = $("demoTryLink");
      if (link) {
        link.textContent = t("demo_try_link");
        link.onclick = () => {
          const mini = $("demoMiniMenu");
          if (mini) {
            mini.hidden = !mini.hidden;
            if (!mini.hidden) buildSampleButtons($("samplesMini"), true);
          }
        };
      }
    }
  }
}

// ---------------------------------------------------------------- notice guide & directory
const NOTICE_GUIDES = [
  {
    id: "tneb_disconnection",
    icon: "zap",
    title_ta: "மின் இணைப்பு (TANGEDCO / TNEB)",
    title_en: "Electricity (TANGEDCO / TNEB)",
    auth_ta: "தமிழ்நாடு மின் உற்பத்தி மற்றும் பகிர்மான கழகம்",
    auth_en: "Tamil Nadu Generation & Distribution Corporation",
    rule_ta: "கடைசி தேதிக்கு பின் 15 நாட்கள் அவகாசம் வழங்கப்படும். அதன் பிறகு அறிவிப்பின்றி மின் இணைப்பு துண்டிக்கப்படலாம்.",
    rule_en: "15-day grace period from notice date. Disconnection may occur after deadline; reconnection fee applies.",
    consequence_ta: "மின் இணைப்பு துண்டிக்கப்படும் மற்றும் மறுஇணைப்புக் கட்டணம் செலுத்த வேண்டும்.",
    consequence_en: "Power will be cut and reconnection penalty fee will be levied.",
    helpline: "1912",
    helpline_label: "TNEB 24x7: 1912"
  },
  {
    id: "property_tax_demand",
    icon: "home",
    title_ta: "சொத்து வரி / நகராட்சி வரி",
    title_en: "Property Tax / GCC Demand",
    auth_ta: "பெருநகர சென்னை மாநகராட்சி / நகராட்சி நிர்வாகம்",
    auth_en: "Greater Chennai Corporation / Municipal Administration",
    rule_ta: "தாமதமாகும் ஒவ்வொரு மாதத்திற்கும் 1% அபராத வட்டி விதிக்கப்படும். தொடர்ந்து கட்டாவிட்டால் சொத்து பறிமுதல் அல்லது குடிநீர் இணைப்பு துண்டிப்பு எச்சரிக்கை வரும்.",
    rule_en: "1% monthly penalty interest for delayed payments under TN Municipalities Act.",
    consequence_ta: "மாதாந்திர 1% அபராத வட்டி மற்றும் சட்டப்பூர்வ வசூல் நடவடிக்கை.",
    consequence_en: "1% monthly penalty interest and statutory recovery notice.",
    helpline: "1913",
    helpline_label: "GCC Helpline: 1913"
  },
  {
    id: "court_summons",
    icon: "shield",
    title_ta: "நீதிமன்ற அழைப்பாணை (Summons)",
    title_en: "Court Summons / Legal Notice",
    auth_ta: "மாவட்ட சிவில் நீதிமன்றம் / நீதித்துறை நடுவர்",
    auth_en: "District Civil Court / Judicial Magistrate",
    rule_ta: "குறிப்பிட்ட தேதியில் நேரில் அல்லது வழக்கறிஞர் மூலம் ஆஜராக வேண்டும். தவறினால் ஒருதலைப்பட்ச தீர்ப்பு (Ex-Parte) அல்லது பிடிவாரண்ட் பிறப்பிக்கப்படலாம்.",
    rule_en: "Mandatory appearance in person or via advocate. Ignoring it leads to ex-parte orders or warrant.",
    consequence_ta: "ஒருதலைப்பட்ச தீர்ப்பு அல்லது பிடிவாரண்ட் பிறப்பிக்கப்படலாம்.",
    consequence_en: "Ex-parte decision against you or warrant issuance.",
    helpline: "15100",
    helpline_label: "Free Legal Aid: 15100"
  },
  {
    id: "tehsildar_notice",
    icon: "doc",
    title_ta: "வட்டாட்சியர் / வருவாய்த்துறை",
    title_en: "Tahsildar / Revenue Notice",
    auth_ta: "வட்டார அலுவலகம் / வருவாய்த்துறை",
    auth_en: "Taluk Office / Revenue Administration",
    rule_ta: "நில ஆவணங்கள், பட்டா அல்லது ஆக்கிரமிப்பு விசாரணைக்கான அழைப்பு. 7 முதல் 15 நாட்களுக்குள் அசல் ஆவணங்களுடன் ஆஜராக வேண்டும்.",
    rule_en: "Land records, patta, boundary or encroachment inquiry. Appear with original documents within 7–15 days.",
    consequence_ta: "பட்டா ரத்து, ஆக்கிரமிப்பு அகற்றம் அல்லது ஆவணப் பதிவு தடை.",
    consequence_en: "Patta cancellation, eviction proceedings, or registry freeze.",
    helpline: "1100",
    helpline_label: "CM Helpline: 1100"
  }
];

let activeGuideId = "tneb_disconnection";
function openManualAdd(presetType = null, presetAuth = "") {
  go("manual");
  if (presetType && $("manType")) $("manType").value = presetType;
  if (presetAuth && $("manAuth")) $("manAuth").value = presetAuth;
}

function renderGuide() {
  const tabs = $("guideTabs");
  const content = $("guideContent");
  if (!tabs || !content) return;
  tabs.innerHTML = "";
  NOTICE_GUIDES.forEach((g) => {
    const isAct = g.id === activeGuideId;
    const b = el("button", `guide-tab-btn ${isAct ? "active" : ""}`);
    b.type = "button";
    b.append(icon(g.icon), el("span", null, state.lang === "ta" ? g.title_ta : g.title_en));
    b.onclick = () => { activeGuideId = g.id; renderGuide(); };
    tabs.appendChild(b);
  });

  const active = NOTICE_GUIDES.find((g) => g.id === activeGuideId) || NOTICE_GUIDES[0];
  content.innerHTML = "";

  const meta = el("div", "guide-meta");
  meta.append(
    el("span", "guide-auth", state.lang === "ta" ? active.auth_ta : active.auth_en),
    el("span", "tag-pill live-pill", active.helpline_label)
  );

  const rule = el("p", "guide-rule", state.lang === "ta" ? active.rule_ta : active.rule_en);
  const alert = el("div", "guide-alert", `⚠️ ${state.lang === "ta" ? active.consequence_ta : active.consequence_en}`);

  const acts = el("div", "guide-actions");
  const addBtn = el("button", "btn primary", t("add_this_type"));
  addBtn.type = "button";
  addBtn.onclick = () => openManualAdd(active.id, state.lang === "ta" ? active.auth_ta : active.auth_en);

  const callBtn = el("a", "btn outline", `${t("call_helpline")} ${active.helpline}`);
  callBtn.href = `tel:${active.helpline}`;
  acts.append(addBtn, callBtn);

  if (active.id === "court_summons") {
    const aidBtn = el("button", "btn ghost", t("legal_aid_btn"));
    aidBtn.type = "button";
    aidBtn.onclick = () => go("help");
    acts.append(aidBtn);
  }

  content.append(meta, rule, alert, acts);
}

// ---------------------------------------------------------------- refresh home
async function refreshHome() {
  const name = state.profile?.name;
  $("greeting").textContent = name ? `${greeting()}, ${name}` : greeting();
  try {
    [state.notices, state.reminders] = await Promise.all([api("/api/notices"), api("/api/reminders")]);
  } catch { /* offline: keep old */ }

  const noticesList = Array.isArray(state.notices) ? state.notices : [];
  const remindersList = Array.isArray(state.reminders) ? state.reminders : [];

  const upcoming = noticesList.map((n) => (n.final || {}).due_date || (n.extraction && n.extraction.due_date && n.extraction.due_date.value))
    .filter((d) => d && daysLeft(d) >= 0).sort()[0];
  $("statNotices").textContent = noticesList.length;
  $("statReminders").textContent = remindersList.filter((r) => r.status === "scheduled").length;
  $("statNext").textContent = upcoming ? fmtDate(upcoming, true) : "—";
  const nc = $("countNotices"); nc.textContent = noticesList.length; nc.hidden = !noticesList.length;
  const sched = remindersList.filter((r) => r.status === "scheduled");
  const rc = $("countReminders"); rc.textContent = sched.length; rc.hidden = !sched.length;
  const next = sched.sort((a, b) => a.fire_at.localeCompare(b.fire_at))[0];
  $("nextReminderVal").textContent = next ? new Date(next.fire_at).toLocaleString((LANG_META[state.lang] || LANG_META.en).bcp47, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : t("none");
  const recent = noticesList.slice(0, 3);
  $("recentWrap").hidden = !recent.length;
  renderNoticeCards($("recent"), recent);
}

if ($("heroSample")) $("heroSample").onclick = () => openSample("tax_sample_misread");
if ($("manualHomeBtn")) $("manualHomeBtn").onclick = () => openManualAdd();
if ($("manualHistBtn")) $("manualHistBtn").onclick = () => openManualAdd();
$("orb").onclick = () => {
  speakText(L("வணக்கம்! நான் காவல். உங்கள் கடிதத்தின் படத்தை அனுப்புங்கள். நான் படித்துச் சொல்கிறேன்.",
              "Hello! I'm Kaaval. Send me a photo of your letter and I'll read it to you."));
};

// ---------------------------------------------------------------- notice cards
function renderNoticeCards(box, list) {
  box.innerHTML = "";
  const arr = Array.isArray(list) ? list : [];
  const isHistory = box.id === "historyGrid";

  if (!arr.length) {
    if (isHistory) {
      if ($("clearSamplesBtn")) $("clearSamplesBtn").hidden = true;
      const noKey = !(state.status && state.status.extract);
      const histActions = [
        { text: t("add_manual"), variant: "outline", onClick: () => openManualAdd() }
      ];
      if (noKey) {
        histActions.unshift({ text: t("try_sample_btn"), variant: "saffron", onClick: () => openSample("tax_sample_misread") });
      } else {
        histActions.unshift({ text: t("photo_cta"), variant: "saffron", onClick: () => $("photo").click() });
      }
      box.appendChild(renderEmptyState({
        iconName: "doc",
        title: t("history_empty_title"),
        desc: t("history_empty_desc"),
        actions: histActions
      }));
    } else {
      box.appendChild(el("div", "empty", t("history_empty_title")));
    }
    return;
  }

  if (isHistory && $("clearSamplesBtn")) {
    $("clearSamplesBtn").hidden = !arr.some(n => n.source === "sample");
  }

  arr.forEach((n) => {
    const ext = n.extraction || {}; const fin = n.final || {};
    const amount = fin.amount ?? (ext.amount && ext.amount.value);
    const due = fin.due_date ?? (ext.due_date && ext.due_date.value);
    const dl = daysLeft(due);
    const card = el("button", `notice-card ${n.completed ? "completed" : ""} ${(n.risk && n.risk.needs_human) ? "high" : dl != null && dl <= 7 ? "urgent" : ""}`);
    card.type = "button";
    const top = el("div", "nc-top");
    top.append(
      el("span", null, n.source === "sample" ? t("sample") : n.created_at ? new Date(n.created_at).toLocaleDateString((LANG_META[state.lang] || LANG_META.en).bcp47, { day: "numeric", month: "short" }) : ""),
      el("span", `badge ${n.completed ? "green" : n.final ? "green" : "amber"}`, n.completed ? t("completed_badge") : n.final ? t("confirmed") : t("pending"))
    );
    const types = TYPE_LABELS[state.lang] || TYPE_LABELS.en;
    const row = el("div", "nc-row");
    row.append(el("span", "nc-amt", fmtAmount(amount)), el("span", `badge ${daysTone(dl) || ""}`, due ? daysText(dl) : "—"));
    card.append(top, el("div", "nc-title", types[ext.notice_type] || types.other), row, el("span", "muted", due ? fmtDate(due) : ""));
    card.onclick = () => reopen(n);
    if (!isHistory) { box.appendChild(card); return; }

    const wrap = el("div", "notice-card-wrap");
    const acts = el("div", "notice-actions");
    const doneBtn = el("button", `btn ${n.completed ? "primary" : "outline"} small-btn`, n.completed ? t("mark_undone") : t("mark_done"));
    doneBtn.type = "button";
    doneBtn.onclick = async (e) => {
      e.stopPropagation();
      try {
        await postJSON(`/api/notices/${n.id}/complete`, { completed: !n.completed });
        await loadHistory(); await refreshHome();
      } catch (err) { errorToast(err); }
    };

    const iconsGroup = el("div", "notice-icon-acts");

    const shareBtn = el("button", "icon-action-btn", "");
    shareBtn.type = "button";
    shareBtn.setAttribute("aria-label", t("share_family"));
    shareBtn.setAttribute("title", t("share_family"));
    shareBtn.appendChild(icon("whatsapp"));
    shareBtn.onclick = (e) => { e.stopPropagation(); shareNoticeOnWhatsApp(n); };
    iconsGroup.appendChild(shareBtn);

    if (n.image_url) {
      const view = el("a", "icon-action-btn", "");
      view.href = n.image_url; view.target = "_blank"; view.rel = "noopener";
      view.setAttribute("aria-label", "View original document");
      view.setAttribute("title", "View document");
      view.appendChild(icon("doc"));
      view.onclick = (e) => e.stopPropagation();
      iconsGroup.appendChild(view);
    }

    const delBtn = el("button", "icon-action-btn danger-hover", "");
    delBtn.type = "button";
    delBtn.setAttribute("aria-label", t("delete_btn"));
    delBtn.setAttribute("title", t("delete_btn"));
    delBtn.appendChild(icon("trash"));
    delBtn.onclick = async (e) => {
      e.stopPropagation();
      const ok = await showConfirmDialog({
        title: t("confirm_title"),
        desc: t("confirm_delete_notice"),
        confirmText: t("delete_btn"),
        triggerEl: e.currentTarget
      });
      if (!ok) return;
      try {
        await api(`/api/notices/${n.id}`, { method: "DELETE" });
        toast(t("deleted"), "ok");
        await loadHistory(); await refreshHome();
      } catch (err) { errorToast(err); }
    };
    iconsGroup.appendChild(delBtn);

    acts.append(doneBtn, iconsGroup);
    wrap.append(card, acts);
    box.appendChild(wrap);
  });
  triggerScrollReveal();
}

async function loadHistory() {
  try {
    state.notices = await api("/api/notices");
    renderNoticeCards($("historyGrid"), state.notices);
  } catch (e) { errorToast(e); }
}

// ---------------------------------------------------------------- upload + scan
async function openSample(id) {
  const fd = new FormData(); fd.append("sample_id", id);
  state.photoUrl = null;
  try {
    const res = await api("/api/notices", { method: "POST", body: fd });
    readback(res);
  } catch (e) { errorToast(e); }
}

$("photo").onchange = (e) => {
  const file = e.target.files[0];
  if (file) handlePhoto(file);
};
const drop = $("dropZone");
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("drag-over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("drag-over"); }));
drop.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) handlePhoto(file);
});

async function handlePhoto(file) {
  // Guard: if no extraction key, refuse the file and scroll to demo card
  if (!(state.status && state.status.extract)) {
    const card = $("demoCard");
    if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    toast(t("photo_nokey"), "error");
    return;
  }
  show("scan");
  state.photoUrl = URL.createObjectURL(file);
  $("scanPhoto").style.backgroundImage = `url(${state.photoUrl})`;

  // Build scan step <li> elements fresh each time (they are not in static HTML)
  const stepKeys = ["scan_1", "scan_2", "scan_3", "scan_4"];
  const stepsList = $("scanSteps");
  stepsList.innerHTML = "";
  stepKeys.forEach((k, i) => {
    const li = el("li", "", t(k));
    li.id = `scanStep${i + 1}`;
    stepsList.appendChild(li);
  });

  const steps = stepKeys.map((_, i) => $(`scanStep${i + 1}`));
  steps.forEach((s) => (s.className = ""));
  let stepIdx = 0;
  steps[0].className = "doing";
  const timer = setInterval(() => {
    if (stepIdx < steps.length) {
      steps[stepIdx].className = "done";
      stepIdx += 1;
      if (stepIdx < steps.length) steps[stepIdx].className = "doing";
    }
  }, 1200);

  // 45-second timeout: Gemini can be slow on first request
  const ctrl = new AbortController();
  const fetchTimeout = setTimeout(() => ctrl.abort(), 45000);

  const fd = new FormData(); fd.append("photo", file);
  try {
    const res = await api("/api/notices", { method: "POST", body: fd, signal: ctrl.signal });
    clearTimeout(fetchTimeout);
    clearInterval(timer);
    steps.forEach((s) => (s.className = "done"));
    setTimeout(() => readback(res), 300);
  } catch (err) {
    clearTimeout(fetchTimeout);
    clearInterval(timer);
    show("home");
    if (err.name === "AbortError") {
      toast(state.lang === "ta"
        ? "படிக்க அதிக நேரம் ஆகிறது. மீண்டும் முயற்சிக்கவும்."
        : t("busy"), "error");
    } else {
      errorToast(err);
    }
  }
}

// ---------------------------------------------------------------- readback (step 2)
function renderPaper(n) {
  const p = $("paper"); p.innerHTML = "";
  const ext = n.extraction;
  if (n.lines) {
    p.appendChild(el("span", "tag", "SAMPLE NOTICE"));
    // Lines may be objects {text, style, field} or plain strings (newer fixtures).
    const rawAmt = String(ext.amount?.raw || "").replace(/[₹,\s]/g, "");
    const rawDate = String(ext.due_date?.raw || "");
    n.lines.forEach((l, i) => {
      let line = typeof l === "string" ? { text: l } : (l || {});
      if (typeof l === "string") {
        const flat = l.replace(/[₹,\s]/g, "");
        if (i === 0 || (i === 1 && /NOTICE|அறிவிப்பு|SUMMONS|அழைப்பாணை/i.test(l))) line.style = "title";
        else if (rawAmt && flat.includes(rawAmt)) line.field = "amount";
        else if (rawDate && l.includes(rawDate)) line.field = "due_date";
      }
      const d = el("div", line.style === "title" ? "title" : line.field ? "hl" : "", line.text || "");
      if (line.field) d.dataset.field = line.field;
      p.appendChild(d);
    });
    return;
  }
  const imgBox = el("div", "photo-wrap");
  const img = el("img"); img.src = n.image_url || state.photoUrl || "";
  img.alt = "Notice photo";
  const box = el("div", "box"); box.id = "photoBbox"; box.hidden = true;
  const bLbl = el("b"); box.appendChild(bLbl);
  imgBox.append(img, box);
  imgBox.onclick = () => imgBox.classList.toggle("zoom");
  p.appendChild(imgBox);
}

function highlightField(field, label) {
  document.querySelectorAll("#paper [data-field]").forEach((elNode) => {
    elNode.classList.toggle("active", elNode.dataset.field === field);
    if (elNode.dataset.field === field) elNode.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  const n = state.notice;
  const bbox = n && n.extraction && n.extraction[field] && n.extraction[field].bbox;
  const box = $("photoBbox");
  if (box && bbox && bbox.length === 4) {
    const [tY, lX, bY, rX] = bbox;
    box.style.top = `${tY / 10}%`; box.style.left = `${lX / 10}%`;
    box.style.height = `${(bY - tY) / 10}%`; box.style.width = `${(rX - lX) / 10}%`;
    box.querySelector("b").textContent = label;
    box.hidden = false;
  }
}

function confTone(score) {
  if (score == null) return "mid";
  if (score >= 0.8) return "";
  if (score >= 0.5) return "mid";
  return "low";
}

function readback(n, speakIt = true) {
  state.notice = n; state.explainOut = null;
  const ext = n.extraction, chk = n.checks;
  const types = TYPE_LABELS[state.lang] || TYPE_LABELS.en;
  $("typePill").textContent = types[ext.notice_type] || types.other;
  const nothing = chk.flags.includes("nothing_found");
  $("nothingFound").hidden = !nothing; $("rbBody").hidden = nothing;
  $("rbAmount").textContent = fmtAmount(ext.amount.value);
  $("rbDate").textContent = fmtDate(ext.due_date.value);
  const dl = daysLeft(ext.due_date.value);
  const days = $("rbDays"); days.textContent = daysText(dl); days.className = `days ${daysTone(dl)}`;

  const setConf = (barId, lblId, f) => {
    const c = f ? f.confidence : 0.6;
    const tone = confTone(c);
    const b = $(barId);
    if (b) {
      b.className = tone;
      b.style.width = `${Math.round((c ?? 0.6) * 100)}%`;
    }
    const lbl = $(lblId);
    if (lbl) {
      lbl.textContent = c >= 0.8 ? t("conf_high") : c >= 0.5 ? t("conf_mid") : (f && f.value == null) ? t("not_found") : t("conf_low");
    }
  };
  setConf("confAmount", "confAmountTxt", ext.amount);
  setConf("confDate", "confDateTxt", ext.due_date);

  $("rbAmountWarn").hidden = !chk.needs_confirm.includes("amount");
  $("rbDateWarn").hidden = !chk.needs_confirm.includes("due_date");
  renderPaper(n);
  show("readback");
  highlightField("amount", t("amount_label"));

  if (speakIt && state.profile?.auto_speak !== false) {
    const amtSpeak = ext.amount.value != null ? fmtAmount(ext.amount.value) : t("not_found");
    const dateSpeak = ext.due_date.value ? fmtDate(ext.due_date.value) : t("not_found");
    // Build a simple read-back sentence using English as the base for all non-ta/non-hi languages
    let sentence;
    if (state.lang === "ta") {
      sentence = `நான் படித்த தொகை ${amtSpeak}. கடைசி தேதி ${dateSpeak}. இது சரியா?`;
    } else if (state.lang === "hi") {
      sentence = `मैंने पढ़ी राशि ${amtSpeak}. अंतिम तिथि ${dateSpeak}. क्या यह सही है?`;
    } else {
      sentence = `I read the amount as ${amtSpeak}, due on ${dateSpeak}. Is this correct?`;
    }
    speakText(sentence);
  }
}

if ($("vcAmount")) $("vcAmount").onclick = () => openFix("fixAmount");
if ($("vcDate")) $("vcDate").onclick = () => openFix("fixDate");

$("yesBtn").onclick = () => {
  const e = state.notice.extraction;
  if (!$("rbAmountWarn").hidden || !$("rbDateWarn").hidden) {
    openFix(!$("rbAmountWarn").hidden ? "fixAmount" : "fixDate");
    speakText(L("இந்த மதிப்பு உறுதியாகத் தெரியவில்லை. கடிதத்தைப் பார்த்து சரியான தொகையைச் சொல்லுங்கள்.",
                "I'm not sure about this value. Please check the letter and tell me the correct amount."));
    return;
  }
  confirmValues(e.amount.value, e.due_date.value);
};
$("noBtn").onclick = () => openFix("fixAmount");

function openFix(focusId) {
  const ext = state.notice.extraction;
  $("fixAmount").value = ext.amount.value ?? "";
  $("fixDate").value = ext.due_date.value ?? "";
  if ($("fixForm")) $("fixForm").hidden = false;
  if ($("ynRow")) $("ynRow").hidden = true;
  if (focusId) $(focusId).focus();
}
if ($("fixCancel")) {
  $("fixCancel").onclick = () => {
    if ($("fixForm")) $("fixForm").hidden = true;
    if ($("ynRow")) $("ynRow").hidden = false;
  };
}
if ($("fixForm")) {
  $("fixForm").onsubmit = (e) => {
    e.preventDefault();
    if ($("fixForm")) $("fixForm").hidden = true;
    if ($("ynRow")) $("ynRow").hidden = false;
    const aRaw = $("fixAmount").value.trim();
    const amt = aRaw === "" ? null : Number(aRaw.replace(/[^0-9.]/g, ""));
    const due = $("fixDate").value.trim() || null;
    confirmValues(amt, due);
  };
}

async function confirmValues(amount, due_date) {
  const n = state.notice;
  try {
    const out = await postJSON(`/api/notices/${n.id}/confirm`, {
      amount, due_date, lang: state.lang,
    });
    n.final = { amount, due_date };
    explainScreen(out, state.profile?.auto_speak !== false);
    await refreshHome();
  } catch (err) { errorToast(err); }
}

// ---------------------------------------------------------------- explain (step 3)
function explainScreen(out, speakIt = true) {
  state.explainOut = out;
  const ex = out.explanation || {}; const n = state.notice;
  const fin = (n && n.final) || {};
  const types = TYPE_LABELS[state.lang] || TYPE_LABELS.en;
  $("exTitle").textContent = ex.title || ex.title_ta || "";
  $("exSubtitle").textContent = ex.amount_text ? `${ex.amount_text} · ${ex.due_text || ""}` : "";
  const auth = (n && n.extraction && n.extraction.authority) || "";
  $("exPill").textContent = auth; $("exPill").hidden = !auth;
  $("exSummary").textContent = ex.summary || ex.summary_ta || "";

  // checklist
  const key = `kaaval_ck_${n?.id}`; let done = [];
  try { done = JSON.parse(localStorage.getItem(key) || "[]"); } catch {}
  const ul = $("exSteps"); ul.innerHTML = "";
  const stepsList = Array.isArray(ex.next_steps) ? ex.next_steps : (Array.isArray(ex.next_steps_ta) ? ex.next_steps_ta : []);
  stepsList.forEach((s, i) => {
    const li = el("li", done.includes(i) ? "done" : ""); li.tabIndex = 0; li.setAttribute("role", "checkbox");
    li.setAttribute("aria-checked", done.includes(i));
    const ck = el("span", "box-ck"); ck.appendChild(icon("check"));
    li.append(ck, el("span", null, s));
    const toggle = () => {
      li.classList.toggle("done"); const on = li.classList.contains("done"); li.setAttribute("aria-checked", on);
      done = on ? [...done, i] : done.filter((x) => x !== i);
      try { localStorage.setItem(key, JSON.stringify(done)); } catch {}
    };
    li.onclick = toggle;
    li.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } };
    ul.appendChild(li);
  });

  const due = fin.due_date ?? (n && n.extraction && n.extraction.due_date && n.extraction.due_date.value);
  const amount = fin.amount ?? (n && n.extraction && n.extraction.amount && n.extraction.amount.value);
  const dl = daysLeft(due);
  $("exDue").textContent = fmtDate(due); $("exAmount").textContent = fmtAmount(amount);
  $("lateCard").hidden = dl == null || dl >= 0;
  renderCountdownRing(dl);

  // Human help contacts (high risk)
  const riskData = out.risk || (n && n.risk) || {};
  const hCard = $("humanCard");
  const contacts = Array.isArray(riskData.contacts) ? riskData.contacts : [];
  if (riskData.needs_human && contacts.length) {
    hCard.hidden = false;
    const cBox = $("contacts"); cBox.innerHTML = "";
    contacts.forEach((c) => {
      const card = el("div", "contact");
      const name = state.lang === "ta" ? c.name_ta : c.name_en;
      card.append(el("strong", null, name), el("span", "muted", c.what));
      if (c.verified && c.phone) {
        const b = el("a", "btn saffron small-btn", `${t("call_helpline")} ${c.phone}`);
        b.href = `tel:${c.phone}`;
        card.appendChild(b);
      } else if (c.url) {
        const b = el("a", "btn outline small-btn", t("visit_website"));
        b.href = c.url; b.target = "_blank"; b.rel = "noopener";
        card.appendChild(b);
      }
      cBox.appendChild(card);
    });
  } else { hCard.hidden = true; }

  // Official pay / visit link (C6)
  const offUrl = ex.official_url;
  const offBtn = $("exOfficialLink");
  if (offBtn) {
    if (offUrl) {
      offBtn.href = offUrl;
      offBtn.hidden = false;
    } else {
      offBtn.hidden = true;
    }
  }

  // Setup Ask Kaaval Q&A card (C1)
  setupAskKaaval(n);

  // Remind button visibility
  const remBtn = $("remindBtn");
  const nextGuard = $("nextGuardBtn");
  if (dl != null && dl < 0) {
    remBtn.hidden = true; nextGuard.hidden = false;
    nextGuard.onclick = () => go("reminders");
  } else {
    remBtn.hidden = false; nextGuard.hidden = true;
  }

  show("explain");

  if (speakIt && out.voice) speakVoiceData(out.voice);
}

function renderCountdownRing(dl) {
  const num = $("ringNum"), lbl = $("ringLbl"), fg = $("ringFg");
  if (!fg) return;
  const circ = 2 * Math.PI * 52;
  fg.style.strokeDasharray = `${circ} ${circ}`;
  if (dl == null) {
    if (num) num.textContent = "—";
    if (lbl) lbl.textContent = "";
    fg.style.strokeDashoffset = "0";
    fg.setAttribute("class", "ring-fg");
    return;
  }
  if (dl < 0) {
    if (num) num.textContent = Math.abs(dl);
    if (lbl) lbl.textContent = t("overdue");
    fg.style.strokeDashoffset = "0";
    fg.setAttribute("class", "ring-fg red");
    return;
  }
  if (num) num.textContent = dl;
  if (lbl) lbl.textContent = dl === 1 ? t("days_left_1") : t("days_left");
  const frac = Math.max(0, Math.min(1, dl / 30));
  fg.style.strokeDashoffset = `${circ * (1 - frac)}`;
  fg.setAttribute("class", `ring-fg ${daysTone(dl)}`);
}

$("playBtn").onclick = async () => {
  if (currentAudio && !currentAudio.paused) { stopSpeech(); return; }
  const voice = state.explainOut?.voice;
  const ex = state.explainOut?.explanation;
  const text = state.lang === "ta" ? (ex?.summary_ta || ex?.summary) : (ex?.summary || ex?.summary_ta);

  // If pre-synthesized audio URL exists, play immediately in user click:
  const audioUrl = state.pendingAudio || (voice && (voice.audio_url || voice.url));
  if (audioUrl) {
    state.pendingAudio = null;
    const a = new Audio(audioUrl);
    currentAudio = a;
    a.ontimeupdate = () => {
      if (a.duration) {
        const pct = Math.min(100, (a.currentTime / a.duration) * 100);
        const prog = $("playProg");
        if (prog) prog.style.width = `${pct}%`;
      }
    };
    a.onplay = () => setPlayBtnState(true);
    a.onended = () => { currentAudio = null; setPlayBtnState(false); };
    a.onerror = () => {
      currentAudio = null;
      setPlayBtnState(false);
      if (text) speakBrowser(text, state.lang);
    };
    try {
      await a.play();
      return;
    } catch (e) {
      console.warn("Direct audio play failed, falling back to speech synthesis:", e);
      if (text) speakBrowser(text, state.lang);
      return;
    }
  }

  // Otherwise synthesize and play
  if (text) {
    await speakText(text, state.lang);
  }
};

// WhatsApp share & Calendar export (C2, C3)
function formatNoticeShareText(notice) {
  const ext = notice.extraction || {};
  const fin = notice.final || {};
  const types = TYPE_LABELS[state.lang] || TYPE_LABELS.en;
  const typeText = types[ext.notice_type] || types.other;
  const amount = fmtAmount(fin.amount ?? (ext.amount && ext.amount.value));
  const due = fmtDate(fin.due_date ?? (ext.due_date && ext.due_date.value));

  if (state.lang === "ta") {
    return `காவல்: ${typeText}. தொகை ${amount}. கடைசி தேதி ${due}. 3 நாள் முன் நினைவூட்டல் அமைக்கப்பட்டுள்ளது.`;
  }
  return `Kaaval: ${typeText}. Amount ${amount}. Due date ${due}. Reminder set for 3 days before.`;
}

function shareNoticeOnWhatsApp(notice) {
  const msg = formatNoticeShareText(notice);
  const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function copyNoticeText(notice) {
  const msg = formatNoticeShareText(notice);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(msg).then(() => toast(t("copied"), "ok")).catch(() => {});
  } else {
    toast(t("copied"), "ok");
  }
}

function downloadCalendar(noticeId) {
  if (!noticeId) return;
  window.location.href = `/api/notices/${noticeId}/calendar.ics`;
}

if ($("exShareBtn")) $("exShareBtn").onclick = () => state.notice && shareNoticeOnWhatsApp(state.notice);
if ($("exCopyBtn")) $("exCopyBtn").onclick = () => state.notice && copyNoticeText(state.notice);
if ($("exCalendarBtn")) $("exCalendarBtn").onclick = () => state.notice && downloadCalendar(state.notice.id);
if ($("remCalendarBtn")) $("remCalendarBtn").onclick = () => {
  const n = state.notices && state.notices[0];
  if (n) downloadCalendar(n.id);
  else toast(t("none"), "info");
};

// ---------------------------------------------------------------- Ask Kaaval (C1)
function setupAskKaaval(notice) {
  const chipsBox = $("askChips");
  const chatBox = $("askChat");
  chipsBox.innerHTML = "";
  chatBox.innerHTML = "";
  state.askChatHistory = [];

  const questions = [t("ask_q1"), t("ask_q2"), t("ask_q3"), t("ask_q4")];
  questions.forEach((q) => {
    const btn = el("button", "suggested-chip", q);
    btn.type = "button";
    btn.onclick = () => {
      $("askInput").value = q;
      handleAskQuestion(q);
    };
    chipsBox.appendChild(btn);
  });

  $("askInput").placeholder = t("ask_placeholder");
}

async function handleAskQuestion(q) {
  const n = state.notice;
  if (!n) return;
  const question = (q || $("askInput").value || "").trim();
  if (!question) return;

  const chatBox = $("askChat");
  const userBubble = el("div", "chat-bubble user", question);
  chatBox.appendChild(userBubble);
  $("askInput").value = "";

  const sendBtn = $("askSendBtn");
  sendBtn.disabled = true;
  const loadingBubble = el("div", "chat-bubble assistant", "...");
  chatBox.appendChild(loadingBubble);
  chatBox.scrollTop = chatBox.scrollHeight;

  const pace = Number(localStorage.getItem("kaaval_pace") || (state.elder ? "0.75" : "0.9"));
  try {
    const res = await postJSON(`/api/notices/${n.id}/ask`, {
      question,
      lang: state.lang,
      pace,
    });
    loadingBubble.innerHTML = "";
    loadingBubble.append(
      el("span", null, res.answer),
      el("div", "bubble-meta", "")
    );
    const meta = loadingBubble.querySelector(".bubble-meta");
    meta.append(
      el("span", "bubble-tag", res.source === "ai" ? t("ai_tag") : t("offline_tag")),
      el("small", "muted", "Not legal advice")
    );

    // Speak response
    if (res.voice) speakVoiceData(res.voice);
  } catch (err) {
    loadingBubble.textContent = err.message || t("busy");
  } finally {
    sendBtn.disabled = false;
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

$("askForm").onsubmit = (e) => {
  e.preventDefault();
  handleAskQuestion();
};

$("askMicBtn").onclick = () => {
  if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
    toast(t("mic_denied"), "info"); return;
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new SR();
  rec.lang = (LANG_META[state.lang] || LANG_META.en).bcp47;
  $("askMicBtn").classList.add("doing");
  rec.onresult = (e) => {
    $("askMicBtn").classList.remove("doing");
    const text = e.results[0][0].transcript;
    if (text) {
      $("askInput").value = text;
      handleAskQuestion(text);
    }
  };
  rec.onerror = () => $("askMicBtn").classList.remove("doing");
  rec.onend = () => $("askMicBtn").classList.remove("doing");
  rec.start();
};

// ---------------------------------------------------------------- reminders (step 4)
$("remindBtn").onclick = async () => {
  const n = state.notice;
  try {
    await postJSON(`/api/notices/${n.id}/remind`, {});
    toast(t("reminder_set"), "ok");
    await loadReminders();
    show("reminders");
  } catch (err) { errorToast(err); }
};

async function loadReminders() {
  try {
    state.reminders = await api("/api/reminders");
    renderReminders();
  } catch (e) { errorToast(e); }
}

function renderReminders() {
  const ul = $("reminderList"); ul.innerHTML = "";
  const arr = Array.isArray(state.reminders) ? state.reminders : [];
  if (!arr.length) {
    const noKey = !(state.status && state.status.extract);
    const remActions = noKey
      ? [
          { text: t("rem_empty_action_demo"), variant: "saffron", onClick: () => openSample("tneb_sample") },
          { text: t("rem_empty_action"), variant: "outline", onClick: () => go("home") }
        ]
      : [{ text: t("rem_empty_action"), variant: "primary", onClick: () => go("home") }];
    ul.appendChild(renderEmptyState({
      iconName: "bell",
      title: t("rem_empty_title"),
      desc: t("rem_empty_desc"),
      actions: remActions
    }));
    return;
  }

  arr.forEach((r) => {
    const li = el("li", r.status);
    const top = el("div", "rem-top");
    top.append(el("strong", null, r.label), el("span", `badge ${r.status === "scheduled" ? "amber" : "green"}`, t(`st_${r.status}`)));
    const when = el("div", "rem-when", fmtDate(r.fire_at.split("T")[0]));
    const actions = el("div", "btn-row wrap");
    const b = el("button", "btn outline"); b.type = "button";
    b.append(icon("phone"), el("span", null, t("test_call")));
    b.onclick = () => openCall(r.id);
    const del = el("button", "btn outline small-btn"); del.type = "button";
    del.append(icon("trash")); del.setAttribute("aria-label", t("delete_btn"));
    del.onclick = async (e) => {
      const ok = await showConfirmDialog({
        title: t("confirm_title"),
        desc: t("confirm_delete_rem"),
        confirmText: t("delete_btn"),
        triggerEl: e.currentTarget
      });
      if (!ok) return;
      try {
        await api(`/api/reminders/${r.id}`, { method: "DELETE" });
        toast(t("deleted"), "ok");
        await loadReminders();
      } catch (err) { errorToast(err); }
    };
    actions.append(b, del);
    li.append(top, when, actions);
    ul.appendChild(li);
  });
}

// ---------------------------------------------------------------- call simulation
let callRid = null;
let callAudio = null;
function stopCallAudio() {
  if (callAudio) { callAudio.pause(); callAudio = null; }
  stopSpeech();
}

async function playScriptVoice(script) {
  stopCallAudio();
  try {
    const res = await postJSON("/api/tts", { text: script, lang: state.lang });
    if (res.audio_url || res.url) {
      callAudio = new Audio(res.audio_url || res.url);
      callAudio.play().catch(() => speakBrowser(script, state.lang));
    } else {
      speakBrowser(script, state.lang);
    }
  } catch {
    speakBrowser(script, state.lang);
  }
}

function openCall(rid) {
  callRid = rid;
  const ov = $("callOverlay"); ov.hidden = false;
  ov.querySelector(".call-phone").classList.remove("live");
  $("callChannel").textContent = t("call_sim");
  $("callStatus").textContent = t("call_incoming");
  $("callScript").hidden = true; $("callAnswer").hidden = true;
  $("callRinging").hidden = false; $("callEnd").hidden = true;
  speakText(t("call_incoming"));
}

$("callDecline").onclick = () => { stopCallAudio(); $("callOverlay").hidden = true; };
$("callEnd").onclick = () => { stopCallAudio(); $("callOverlay").hidden = true; };

$("callAccept").onclick = async () => {
  $("callRinging").hidden = true; $("callEnd").hidden = false;
  $("callStatus").textContent = t("call_live");
  $("callOverlay").querySelector(".call-phone").classList.add("live");
  try {
    const res = await postJSON(`/api/reminders/${callRid}/fire`, {});
    const s = $("callScript"); s.textContent = `"${res.script}"`; s.hidden = false;
    $("callAnswer").hidden = false;
    await playScriptVoice(res.script);
  } catch (err) { errorToast(err); }
};

document.querySelectorAll("[data-answer]").forEach((b) => {
  b.onclick = async () => {
    const ans = b.dataset.answer;
    try {
      const res = await postJSON(`/api/reminders/${callRid}/answer`, { answer: ans, lang: state.lang });
      const r = $("callReply"); r.textContent = res.reply; r.hidden = false;
      await playScriptVoice(res.reply);
      await loadReminders();
    } catch (err) { errorToast(err); }
  };
});

// ---------------------------------------------------------------- human help (A5)
async function loadHelp() {
  try {
    const contacts = await api("/api/handoff");
    const box = $("helpContacts") || $("helpList");
    if (!box) return;
    box.innerHTML = "";
    box.className = "help-grid";

    (Array.isArray(contacts) ? contacts : []).forEach((c) => {
      const card = el("div", "help-card");
      const name = state.lang === "ta" ? c.name_ta : c.name_en;
      const head = el("h3", null, name);
      const desc = el("p", null, c.what);
      const act = el("div", "help-action");

      if (c.verified && c.phone) {
        const btn = el("a", "btn saffron", `${t("call_helpline")} ${c.phone}`);
        btn.href = `tel:${c.phone}`;
        act.appendChild(btn);
      } else if (c.url) {
        const btn = el("a", "btn outline", t("visit_website"));
        btn.href = c.url; btn.target = "_blank"; btn.rel = "noopener";
        act.appendChild(btn);
      }
      card.append(head, desc, act);
      box.appendChild(card);
    });
  } catch (e) { errorToast(e); }
}

// ---------------------------------------------------------------- manual notice add
$("manualForm").onsubmit = async (e) => {
  e.preventDefault();
  try {
    const payload = {
      notice_type: $("manType").value,
      authority: $("manAuth").value.trim() || undefined,
      amount: $("manAmount").value ? Number($("manAmount").value) : undefined,
      due_date: $("manDate").value || undefined,
      consequence: $("manNote").value.trim() || undefined,
      lang: state.lang,
    };
    const n = await postJSON("/api/notices/manual", payload);
    const out = await postJSON(`/api/notices/${n.id}/confirm`, {
      amount: payload.amount,
      due_date: payload.due_date,
      lang: state.lang,
    });
    n.final = { amount: payload.amount, due_date: payload.due_date };
    state.notice = n;
    explainScreen(out, state.profile?.auto_speak !== false);
    await refreshHome();
  } catch (err) { errorToast(err); }
};

// ---------------------------------------------------------------- bulk actions & confirm modal (A1)
$("clearSamplesBtn").onclick = async (e) => {
  const ok = await showConfirmDialog({
    title: t("confirm_title"),
    desc: t("confirm_remove_samples"),
    confirmText: t("delete_btn"),
    triggerEl: e.currentTarget
  });
  if (!ok) return;
  try {
    await api("/api/notices?scope=samples", { method: "DELETE" });
    toast(t("deleted"), "ok");
    await loadHistory(); await refreshHome();
  } catch (err) { errorToast(err); }
};

$("clearDoneBtn").onclick = async (e) => {
  const ok = await showConfirmDialog({
    title: t("confirm_title"),
    desc: t("confirm_delete_completed"),
    confirmText: t("delete_btn"),
    triggerEl: e.currentTarget
  });
  if (!ok) return;
  try {
    await api("/api/notices?scope=completed", { method: "DELETE" });
    toast(t("deleted"), "ok");
    await loadHistory(); await refreshHome();
  } catch (err) { errorToast(err); }
};

$("clearRemBtn").onclick = async (e) => {
  const ok = await showConfirmDialog({
    title: t("confirm_title"),
    desc: t("confirm_clear_rem"),
    confirmText: t("delete_btn"),
    triggerEl: e.currentTarget
  });
  if (!ok) return;
  try {
    await api("/api/reminders?scope=answered", { method: "DELETE" });
    toast(t("deleted"), "ok");
    await loadReminders();
  } catch (err) { errorToast(err); }
};

// ---------------------------------------------------------------- settings & files (A7)
async function loadSettings() {
  try {
    const [prof, notices] = await Promise.all([api("/api/profile"), api("/api/notices")]);
    state.profile = prof;
    $("profName").value = prof.name || "";
    $("profPhone").value = prof.phone || "";
    $("profCity").value = prof.city || "";
    $("profNotify").checked = prof.notify_browser !== false;
    $("profAutoSpeak").checked = prof.auto_speak !== false;
    if ($("profElder")) $("profElder").checked = !!prof.elder;
    if ($("profPace")) $("profPace").value = String(prof.pace || (prof.elder ? "0.75" : "0.9"));

    const fl = $("filesList"); fl.innerHTML = "";
    const uploaded = (Array.isArray(notices) ? notices : []).filter((n) => n.image_url);
    if (!uploaded.length) {
      fl.appendChild(renderEmptyState({
        iconName: "upload",
        title: t("files_empty_title"),
        desc: t("files_empty_desc"),
        actions: [{ text: t("upload_file_btn"), variant: "outline", onClick: () => $("photo").click() }]
      }));
    } else {
      uploaded.forEach((n) => {
        const row = el("div", "file-row");
        const info = el("div", "file-info");
        const isImg = n.image_url.endsWith(".jpg") || n.image_url.endsWith(".jpeg") || n.image_url.endsWith(".png");

        if (isImg) {
          const thumb = el("img", "file-thumb");
          thumb.src = n.image_url; thumb.alt = "Thumbnail";
          info.appendChild(thumb);
        } else {
          const iconThumb = el("div", "file-icon-thumb");
          iconThumb.appendChild(icon("doc"));
          info.appendChild(iconThumb);
        }

        const kb = n.file_size ? `${Math.max(1, Math.round(n.file_size / 1024))} KB` : "";
        const types = TYPE_LABELS[state.lang] || TYPE_LABELS.en;
        const meta = el("div", "file-meta");
        meta.append(
          el("strong", null, `${types[n.extraction?.notice_type] || types.other}`),
          el("small", null, `${kb} · ${n.created_at ? fmtDate(n.created_at.split("T")[0]) : ""}`)
        );
        info.appendChild(meta);

        const acts = el("div", "btn-row");
        const link = el("a", "btn outline small-btn", "View");
        link.href = n.image_url; link.target = "_blank"; link.rel = "noopener";
        const del = el("button", "btn outline small-btn", t("delete_btn"));
        del.type = "button";
        del.onclick = async (e) => {
          const ok = await showConfirmDialog({
            title: t("confirm_title"),
            desc: t("confirm_delete_notice"),
            confirmText: t("delete_btn"),
            triggerEl: e.currentTarget
          });
          if (!ok) return;
          try {
            await api(`/api/notices/${n.id}`, { method: "DELETE" });
            toast(t("deleted"), "ok");
            await loadSettings(); await refreshHome();
          } catch (err) { errorToast(err); }
        };
        acts.append(link, del);
        row.append(info, acts);
        fl.appendChild(row);
      });
    }
  } catch (e) { errorToast(e); }
}

$("profileForm").onsubmit = async (e) => {
  e.preventDefault();
  try {
    const elderVal = $("profElder") ? $("profElder").checked : state.elder;
    const paceVal = $("profPace") ? Number($("profPace").value) : (elderVal ? 0.75 : 0.9);
    setElderMode(elderVal);
    try { localStorage.setItem("kaaval_pace", String(paceVal)); } catch {}

    state.profile = await postJSON("/api/profile", {
      name: $("profName").value.trim(),
      phone: $("profPhone").value.trim(),
      city: $("profCity").value.trim(),
      lang: state.lang,
      notify_browser: $("profNotify").checked,
      auto_speak: $("profAutoSpeak").checked,
      elder: elderVal,
      pace: paceVal,
      registered: true,
    });
    toast(t("saved"), "ok");
    await refreshHome();
  } catch (err) { errorToast(err); }
};

if ($("resetProfBtn")) $("resetProfBtn").onclick = async (e) => {
  const ok = await showConfirmDialog({
    title: t("confirm_title"),
    desc: t("confirm_reset_prof"),
    confirmText: t("reset_profile"),
    triggerEl: e.currentTarget
  });
  if (!ok) return;
  try {
    try { localStorage.removeItem("kaaval_onboarded"); } catch {}
    await postJSON("/api/profile", {
      name: "", phone: "", city: "", lang: state.lang,
      notify_browser: true, auto_speak: true, registered: false, elder: false
    });
    setElderMode(false);
    toast(t("saved"), "ok");
    $("regOverlay").hidden = false;
    await refreshHome();
  } catch (err) { errorToast(err); }
};

$("testNotifBtn").onclick = () => {
  showNotificationPopup(
    { notice_type: "tneb_disconnection", amount: 1845, due_date: "2026-12-18" },
    () => go("reminders")
  );
};

// ---------------------------------------------------------------- privacy
function renderPrivacy() {
  const grid = $("privacyBody");
  if (!grid) return;
  grid.innerHTML = "";
  const data = state.lang === "ta"
    ? [
        ["காவல் என்ன படிக்கிறது?", "கடிதத்தின் படம் அனுப்பும்போது, கடித வகை, அனுப்பிய அலுவலகம், கட்ட வேண்டிய தொகை, மற்றும் கடைசி தேதி மட்டுமே பிரித்தெடுக்கப்படுகிறது."],
        ["உங்கள் தரவு எங்கே உள்ளது?", "உங்கள் கடிதங்கள், புகைப்படங்கள், மற்றும் சுயவிவரம் இந்த கணினியின் உள்ளேயே (SQLite) பாதுகாப்பாக வைக்கப்படுகின்றன. தரவுகள் வெளி சேவையகங்களுக்கு அனுப்பப்படுவதில்லை."],
        ["மூன்றாம் தரப்பு AI சேவைகள்", "படம் படிப்பதற்கு Google Gemini AI மற்றும் குரல் வாசிப்புக்கு Sarvam AI மட்டுமே பயன்படுத்தப்படுகிறது. உங்கள் தனிப்பட்ட தரவுகள் விற்கப்படாது, பரிமாறப்படாது."],
        ["Gemini AI & Sarvam AI", "புகைப்படங்கள் Google Gemini-க்கு மட்டுமே OCR நோக்கத்திற்காக அனுப்பப்படுகின்றன. உரை வாசிப்புக்கு Sarvam AI பயன்படுத்தப்படுகிறது. API key இல்லாமல் இந்த சேவைகள் இயங்காது."],
        ["உங்கள் கட்டுப்பாடு", "எப்போது வேண்டுமானாலும் உங்கள் கடிதங்களை நீக்கலாம். அமைப்புகளில் உங்கள் சுயவிவரத்தை முழுமையாக அழிக்கலாம். பதிவேற்றிய படங்கள் நீக்கினால் சேவையகத்திலிருந்தும் நீக்கப்படும்."],
        ["குழந்தைகள் தரவுகள்", "காவல் 13 வயதுக்கு கீழ் உள்ளவர்களிடமிருந்து தரவு சேகரிக்கவில்லை."],
        ["அறிவிப்புகள்", "உலாவி அறிவிப்புகளை நீங்கள் அனுமதித்தால் மட்டுமே நினைவூட்டல்கள் அனுப்பப்படும். அனுமதி மறுக்கப்பட்டால் அறிவிப்புகள் வராது."],
        ["சட்ட மறுப்பு", "காவல் எளிய தமிழ்/ஆங்கில விளக்கத்தையும் நினைவூட்டலையும் மட்டுமே வழங்குகிறது. இது சட்ட ஆலோசனை அல்ல. எந்த முடிவும் பயனரின் சொந்த தீர்மானமே."],
        ["தொடர்பு கொள்ள", "இந்த செயலியை பற்றிய கேள்விகள் அல்லது புகார்களுக்கு github.com/Vishnx2715/Kaaval-ல் Issue திறக்கலாம்."],
        ["கொள்கை புதுப்பிப்புகள்", "இந்த தனியுரிமைக் கொள்கை திட்டத்தின் Github repository-ல் புதுப்பிக்கப்படும். தொடர்ந்து பயன்படுத்துவது நீங்கள் ஒப்புக்கொண்டதாக கருதப்படும்."]
      ]
    : [
        ["What Kaaval reads", "When you upload a notice photo, Kaaval extracts only the notice type, issuing authority, amount due, and deadline. No personal chats or unrelated content is read."],
        ["Where your data lives", "Your notices, uploaded files, and profile are stored locally on this device in a SQLite database. No data is sent to any external server except when processing with AI keys you configure."],
        ["Third-party AI services", "Notice images are sent to Google Gemini (for OCR) and Sarvam AI (for Tamil/English voice). These are only activated when you provide your own API keys. Without keys, the app runs in demo mode offline."],
        ["Google Gemini API", "Photos you upload are sent to Google Gemini's API solely for text extraction. Google's privacy policy at policies.google.com/privacy applies. Keys are stored only in your .env file, never committed to code."],
        ["Sarvam AI (Voice)", "Tamil speech synthesis and speech-to-text use Sarvam AI's API (api.sarvam.ai). Audio files are cached locally to avoid repeated API calls. Sarvam's privacy policy applies when this service is used."],
        ["Browser notifications", "Reminder notifications are only sent if you grant permission in your browser. You can revoke permission at any time through your browser settings."],
        ["Your control", "You can delete any notice, uploaded file, or reminder at any time. Deleting a notice also removes the uploaded photo from the server. You can reset your entire profile from the Settings screen."],
        ["Children's privacy", "Kaaval is designed for adult citizens managing official notices. We do not knowingly collect data from persons under 13 years of age."],
        ["Data retention", "Notices and reminders remain until you delete them. Uploaded photos are stored only for as long as the associated notice exists. There is no automatic expiry."],
        ["Legal disclaimer", "Kaaval provides plain-language explanations and deadline reminders only. It does not provide legal advice. All decisions remain yours. For serious legal matters, consult a qualified advocate or the NALSA free legal aid helpline: 15100."],
        ["Contact & source code", "Kaaval is open source. File questions, bugs, or concerns at github.com/Vishnx2715/Kaaval. The full source code is publicly available for audit."],
        ["Policy updates", "This privacy policy is maintained in the project's GitHub repository. Continued use after any update constitutes acceptance of the revised policy."]
      ];

  data.forEach(([h, pText]) => {
    const card = el("div", "card privacy-card");
    card.append(el("h3", null, h), el("p", null, pText));
    grid.appendChild(card);
  });
}

// ---------------------------------------------------------------- language
function applyLang(lang) {
  state.lang = SUPPORTED_LANGS.has(lang) ? lang : "ta";
  try { localStorage.setItem("kaaval_lang", state.lang); } catch {}
  document.documentElement.lang = (LANG_META[state.lang] || LANG_META.en).bcp47;
  // Update the compact dropdown
  const sel = $("langSelect");
  if (sel && sel.value !== state.lang) sel.value = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((x) => (x.textContent = t(x.dataset.i18n)));
  renderStatus();
  renderSamples();
  renderGuide();
  const name = state.profile?.name;
  $("greeting").textContent = name ? `${greeting()}, ${name}` : greeting();
  if (state.screen === "readback" && state.notice) readback(state.notice, false);
  if (state.screen === "explain" && state.explainOut && state.notice) reopen(state.notice);
  if (state.screen === "history") renderNoticeCards($("historyGrid"), state.notices);
  if (state.screen === "reminders") loadReminders();
  if (state.screen === "help") loadHelp();
  if (state.screen === "settings") loadSettings();
  if (state.screen === "privacy") renderPrivacy();
  refreshHome();
}
// Set up the language selector (a <select> in the sidebar)
(function initLangSelect() {
  const sel = $("langSelect");
  if (!sel) return;
  sel.innerHTML = "";
  Object.entries(LANG_META).forEach(([code, meta]) => {
    const opt = document.createElement("option");
    opt.value = code; opt.textContent = meta.name;
    sel.appendChild(opt);
  });
  sel.value = state.lang;
  sel.onchange = () => applyLang(sel.value);
})();

function reopen(n) {
  state.notice = n;
  if (!n.final) { readback(n, false); return; }
  postJSON(`/api/notices/${n.id}/confirm`, {
    amount: n.final.amount,
    due_date: n.final.due_date,
    lang: state.lang,
  }).then((out) => explainScreen(out, false)).catch(errorToast);
}

// ---------------------------------------------------------------- boot & safe registration (B1-B5)
const notifiedIds = new Set();
async function pollRemindersAndNotify() {
  await refreshHome();
  (Array.isArray(state.reminders) ? state.reminders : []).forEach((r) => {
    if (r.status === "delivered" && !notifiedIds.has(r.id)) {
      notifiedIds.add(r.id);
      showNotificationPopup(r, () => openCall(r.id));
    }
  });
}

// Registration form submit
$("regForm").onsubmit = async (e) => {
  e.preventDefault();
  const lang = $("regLang").value || "ta";
  const elderVal = $("regElder") ? $("regElder").checked : false;
  setElderMode(elderVal);
  try { localStorage.setItem("kaaval_onboarded", "1"); } catch {}

  try {
    state.profile = await postJSON("/api/profile", {
      name: $("regName").value.trim(),
      phone: "",
      city: $("regCity").value.trim(),
      lang,
      notify_browser: true,
      auto_speak: true,
      elder: elderVal,
      pace: elderVal ? 0.75 : 0.9,
      registered: true,
    });
  } catch (err) {
    console.warn("Could not save profile, continuing as guest:", err);
  }
  $("regOverlay").hidden = true;
  applyLang(lang);
  toast(t("saved"), "ok");
};

// Continue as guest (B2)
$("regSkipBtn").onclick = () => {
  try { localStorage.setItem("kaaval_onboarded", "1"); } catch {}
  $("regOverlay").hidden = true;
  show("home");
};

(async function boot() {
  setElderMode(state.elder);
  applyLang(state.lang);
  await loadStatus();

  // Safe registration check (B1-B4)
  let onboarded = false;
  try { onboarded = localStorage.getItem("kaaval_onboarded") === "1"; } catch {}

  try {
    state.profile = await api("/api/profile");
    if (state.profile?.elder) setElderMode(true);
    if (!onboarded && state.profile && !state.profile.registered) {
      $("regLang").value = state.lang;
      if ($("regElder")) $("regElder").checked = state.elder;
      $("regOverlay").hidden = false;
    } else if (state.profile?.name) {
      $("greeting").textContent = `${greeting()}, ${state.profile.name}`;
    }
  } catch (err) {
    console.warn("Profile fetch failed, continuing safely:", err);
    if (!onboarded) $("regOverlay").hidden = false;
  }

  try { state.samples = await api("/api/samples"); } catch {}
  renderSamples();
  renderGuide();
  await pollRemindersAndNotify();
  show("home");
  setInterval(pollRemindersAndNotify, 30000);
})();
