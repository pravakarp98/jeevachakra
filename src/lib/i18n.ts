export type LocaleId = 'en' | 'hi' | 'ta' | 'te' | 'bn' | 'gu' | 'kn' | 'ml' | 'mr';

export const LOCALES: Array<{ id: LocaleId; native: string; short: string }> = [
  { id: 'en', native: 'English', short: 'EN' },
  { id: 'hi', native: 'हिन्दी', short: 'हिं' },
  { id: 'ta', native: 'தமிழ்', short: 'த' },
  { id: 'te', native: 'తెలుగు', short: 'తె' },
  { id: 'bn', native: 'বাংলা', short: 'বা' },
  { id: 'gu', native: 'ગુજરાતી', short: 'ગુ' },
  { id: 'kn', native: 'ಕನ್ನಡ', short: 'ಕ' },
  { id: 'ml', native: 'മലയാളം', short: 'മ' },
  { id: 'mr', native: 'मराठी', short: 'म' },
];

type TranslationKeys = {
  backHome: string;
  editChart: string;
  saveChart: string;
  saved: string;
  share: string;
  copied: string;
  print: string;
  trueColor: string;
  navagraha: string;
  exportPng: string;
  exportSvg: string;
  navOverview: string;
  navReports: string;
  navCharts: string;
  navStrengths: string;
  navYogas: string;
  navDasha: string;
  navTiming: string;
  navSystems: string;
  lagnaLabel: string;
  moonRashiLabel: string;
  sunRashiLabel: string;
  nakshatraLabel: string;
  tithiLabel: string;
  atmakarakaLabel: string;
  lifeReport: string;
  lagnaReport: string;
  moonNakReport: string;
  numerology: string;
  savedChartsTitle: string;
  generateBtn: string;
};

const EN: TranslationKeys = {
  backHome: 'Back to Home',
  editChart: 'Edit',
  saveChart: 'Save',
  saved: 'Saved',
  share: 'Share',
  copied: 'Copied',
  print: 'Print',
  trueColor: 'True Color',
  navagraha: 'Navagraha',
  exportPng: 'PNG',
  exportSvg: 'SVG',
  navOverview: 'Overview',
  navReports: 'Reports',
  navCharts: 'Charts',
  navStrengths: 'Strengths',
  navYogas: 'Yogas',
  navDasha: 'Dasha',
  navTiming: 'Timing',
  navSystems: 'Systems',
  lagnaLabel: 'Lagna (Ascendant)',
  moonRashiLabel: 'Moon Rashi (Janma)',
  sunRashiLabel: 'Sun Rashi (Surya)',
  nakshatraLabel: 'Janma Nakshatra',
  tithiLabel: 'Tithi & Paksha',
  atmakarakaLabel: 'Atmakaraka (AK)',
  lifeReport: 'Life Report',
  lagnaReport: 'Lagna Report',
  moonNakReport: 'Moon & Nakshatra',
  numerology: 'Numerology',
  savedChartsTitle: 'Saved Charts',
  generateBtn: 'Generate Birth Chart',
};

const OVERRIDES: Record<Exclude<LocaleId, 'en'>, Partial<TranslationKeys>> = {
  hi: {
    backHome: 'होम पेज',
    editChart: 'संपादित',
    saveChart: 'सहेजें',
    saved: 'सहेजा गया',
    share: 'शेयर',
    copied: 'कॉपी',
    print: 'प्रिंट',
    navOverview: 'सारांश',
    navReports: 'रिपोर्ट',
    navCharts: 'कुंडलियाँ',
    navStrengths: 'बल एवं योग',
    navYogas: 'योग',
    navDasha: 'दशा',
    navTiming: 'गोचर एवं वर्षफल',
    navSystems: 'प्रणालियाँ',
    lagnaLabel: 'लग्न (उदय राशि)',
    moonRashiLabel: 'चंद्र राशि (जन्म)',
    sunRashiLabel: 'सूर्य राशि',
    nakshatraLabel: 'जन्म नक्षत्र',
    tithiLabel: 'तिथि एवं पक्ष',
    atmakarakaLabel: 'आत्मकारक (AK)',
    lifeReport: 'जीवन रिपोर्ट',
    lagnaReport: 'लग्न रिपोर्ट',
    moonNakReport: 'चंद्र व नक्षत्र',
    numerology: 'अंक ज्योतिष',
    savedChartsTitle: 'सहेजी गई कुंडलियाँ',
    generateBtn: 'जन्म कुंडली बनाएँ',
  },
  ta: {
    backHome: 'முகப்பு',
    editChart: 'திருத்து',
    saveChart: 'சேமி',
    saved: 'சேமிக்கப்பட்டது',
    print: 'அச்சிடு',
    navOverview: 'சுருக்கம்',
    navReports: 'அறிக்கைகள்',
    navCharts: 'கட்டங்கள்',
    navStrengths: 'பலம் & யோகம்',
    navYogas: 'யோகங்கள்',
    navDasha: 'தசை',
    navTiming: 'கோசாரம்',
    navSystems: 'முறைகள்',
    lagnaLabel: 'லக்னம்',
    moonRashiLabel: 'சந்திர ராசி',
    sunRashiLabel: 'சூரிய ராசி',
    nakshatraLabel: 'ஜென்ம நட்சத்திரம்',
    tithiLabel: 'திதி & பக்ஷம்',
    lifeReport: 'வாழ்க்கை அறிக்கை',
    lagnaReport: 'லக்ன அறிக்கை',
    numerology: 'எண் கணிதம்',
    savedChartsTitle: 'சேமித்த ஜாதகங்கள்',
    generateBtn: 'ஜாதகம் உருவாக்கு',
  },
  te: {
    backHome: 'హోమ్',
    editChart: 'సవరించు',
    saveChart: 'సేవ్',
    saved: 'సేవ్ అయింది',
    print: 'ప్రింట్',
    navOverview: 'సారాంశం',
    navReports: 'నివేదికలు',
    navCharts: 'చక్రాలు',
    navStrengths: 'బలం & యోగాలు',
    navYogas: 'యోగాలు',
    navDasha: 'దశ',
    navTiming: 'గోచారం',
    navSystems: 'పద్ధతులు',
    lagnaLabel: 'లగ్నం',
    moonRashiLabel: 'చంద్ర రాశి',
    sunRashiLabel: 'సూర్య రాశి',
    nakshatraLabel: 'జన్మ నక్షత్రం',
    lifeReport: 'జీవిత నివేదిక',
    lagnaReport: 'లగ్న నివేదిక',
    numerology: 'సంఖ్యాశాస్త్రం',
    savedChartsTitle: 'సేవ్ చేసిన జాతకాలు',
    generateBtn: 'జాతకం రూపొందించండి',
  },
  bn: {
    backHome: 'হোম',
    editChart: 'সম্পাদনা',
    saveChart: 'সংরক্ষণ',
    saved: 'সংরক্ষিত',
    print: 'প্রিন্ট',
    navOverview: 'সংক্ষিপ্তসার',
    navReports: 'প্রতিবেদন',
    navCharts: 'ছকসমূহ',
    navStrengths: 'বল ও যোগ',
    navYogas: 'যোগসমূহ',
    navDasha: 'দশা',
    navTiming: 'গোচর',
    navSystems: 'পদ্ধতি',
    lagnaLabel: 'লগ্ন',
    moonRashiLabel: 'চন্দ্র রাশি',
    sunRashiLabel: 'সূর্য রাশি',
    nakshatraLabel: 'জন্ম নক্ষত্র',
    lifeReport: 'জীবন প্রতিবেদন',
    lagnaReport: 'লগ্ন প্রতিবেদন',
    numerology: 'সংখ্যাতত্ত্ব',
    savedChartsTitle: 'সংরক্ষিত কুষ্টি',
    generateBtn: 'জন্মছক তৈরি করুন',
  },
  gu: {
    backHome: 'હોમ',
    editChart: 'ફેરફાર',
    saveChart: 'સાચવો',
    saved: 'સાચવેલ',
    print: 'પ્રિન્ટ',
    navOverview: 'સારાંશ',
    navReports: 'અહેવાલો',
    navCharts: 'કુંડળીઓ',
    navStrengths: 'બળ અને યોગ',
    navYogas: 'યોગ',
    navDasha: 'દશા',
    navTiming: 'ગોચર',
    navSystems: 'પદ્ધતિઓ',
    lagnaLabel: 'લગ્ન',
    moonRashiLabel: 'ચંદ્ર રાશિ',
    sunRashiLabel: 'સૂર્ય રાશિ',
    nakshatraLabel: 'જન્મ નક્ષત્ર',
    lifeReport: 'જીવન અહેવાલ',
    lagnaReport: 'લગ્ન અહેવાલ',
    numerology: 'અંકશાસ્ત્ર',
    savedChartsTitle: 'સાચવેલ કુંડળીઓ',
    generateBtn: 'જન્મ કુંડળી બનાવો',
  },
  kn: {
    backHome: 'ಮುಖಪುಟ',
    editChart: 'ತಿದ್ದು',
    saveChart: 'ಉಳಿಸಿ',
    saved: 'ಉಳಿಸಲಾಗಿದೆ',
    print: 'ಮುದ್ರಿಸು',
    navOverview: 'ಸಾರಾಂಶ',
    navReports: 'ವರದಿಗಳು',
    navCharts: 'ಕುಂಡಲಿಗಳು',
    navStrengths: 'ಬಲ & ಯೋಗ',
    navYogas: 'ಯೋಗಗಳು',
    navDasha: 'ದಶಾ',
    navTiming: 'ಗೋಚಾರ',
    navSystems: 'ಪದ್ಧತಿಗಳು',
    lagnaLabel: 'ಲಗ್ನ',
    moonRashiLabel: 'ಚಂದ್ರ ರಾಶಿ',
    sunRashiLabel: 'ಸೂರ್ಯ ರಾಶಿ',
    nakshatraLabel: 'ಜನ್ಮ ನಕ್ಷತ್ರ',
    lifeReport: 'ಜೀವನ ವರದಿ',
    lagnaReport: 'ಲಗ್ನ ವರದಿ',
    numerology: 'ಸಂಖ್ಯಾಶಾಸ್ತ್ರ',
    savedChartsTitle: 'ಉಳಿಸಿದ ಜಾತಕಗಳು',
    generateBtn: 'ಜಾತಕ ರಚಿಸಿ',
  },
  ml: {
    backHome: 'ഹോം',
    editChart: 'മാറ്റുക',
    saveChart: 'സേവ്',
    saved: 'സേവ് ചെയ്തു',
    print: 'പ്രിന്റ്',
    navOverview: 'ചുരുക്കം',
    navReports: 'റിപ്പോർട്ടുകൾ',
    navCharts: 'ചക്രങ്ങൾ',
    navStrengths: 'ബലം & യോഗം',
    navYogas: 'യോഗങ്ങൾ',
    navDasha: 'ദശ',
    navTiming: 'ഗോചാരം',
    navSystems: 'രീതികൾ',
    lagnaLabel: 'ലഗ്നം',
    moonRashiLabel: 'ചന്ദ്ര രാശി',
    sunRashiLabel: 'സൂര്യ രാശി',
    nakshatraLabel: 'ജന്മ നക്ഷത്രം',
    lifeReport: 'ജീവിത റിപ്പോർട്ട്',
    lagnaReport: 'ലഗ്ന റിപ്പോർട്ട്',
    numerology: 'സംഖ്യാശാസ്ത്രം',
    savedChartsTitle: 'സേവ് ചെയ്ത ജാതകങ്ങൾ',
    generateBtn: 'ജാതകം നിർമ്മിക്കുക',
  },
  mr: {
    backHome: 'मुखपृष्ठ',
    editChart: 'संपादित',
    saveChart: 'जतन करा',
    saved: 'जतन झाले',
    print: 'प्रिंट',
    navOverview: 'सारांश',
    navReports: 'अहवाल',
    navCharts: 'कुंडल्या',
    navStrengths: 'बळ व योग',
    navYogas: 'योग',
    navDasha: 'दशा',
    navTiming: 'गोचर व वर्षफल',
    navSystems: 'पद्धती',
    lagnaLabel: 'लग्न',
    moonRashiLabel: 'चंद्र राशी',
    sunRashiLabel: 'सूर्य राशी',
    nakshatraLabel: 'जन्म नक्षत्र',
    lifeReport: 'जीवन अहवाल',
    lagnaReport: 'लग्न अहवाल',
    numerology: 'अंकशास्त्र',
    savedChartsTitle: 'जतन केलेल्या कुंडल्या',
    generateBtn: 'जन्म कुंडली तयार करा',
  },
};

export function getTranslations(locale: LocaleId): TranslationKeys {
  if (locale === 'en') return EN;
  return { ...EN, ...OVERRIDES[locale] };
}

const LOCALE_STORAGE_KEY = 'jeevachakra_locale_v1';

export function readStoredLocale(): LocaleId {
  if (typeof window === 'undefined') return 'en';
  const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  const valid = LOCALES.some((l) => l.id === raw);
  return valid ? (raw as LocaleId) : 'en';
}

export function writeStoredLocale(locale: LocaleId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore storage quota errors
  }
}
