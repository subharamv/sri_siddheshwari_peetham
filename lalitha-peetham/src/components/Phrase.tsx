// Hand-written translations for short phrases Google Translate gets wrong.
// e.g. "Book Seva" → "పుస్తక సేవ" ("book" read as the noun, a book) instead of "reserve a seva".
// These render our own wording for the selected language and are marked notranslate so
// Google Translate leaves them alone.
import { useEffect, useState } from 'react';

type Lang = 'en' | 'te' | 'hi' | 'ta' | 'ml' | 'kn' | 'or' | 'sa';

const PHRASES = {
  bookSeva: {
    en: 'Book Seva', te: 'సేవ బుక్ చేయండి', hi: 'सेवा बुक करें', ta: 'சேவை முன்பதிவு', ml: 'സേവ ബുക്ക് ചെയ്യുക',
    kn: 'ಸೇವೆ ಬುಕ್ ಮಾಡಿ', or: 'ସେବା ବୁକ୍ କରନ୍ତୁ', sa: 'सेवां आरक्षयतु',
  },
  bookASeva: {
    en: 'Book a Seva', te: 'సేవను బుక్ చేయండి', hi: 'सेवा बुक करें', ta: 'சேவையை முன்பதிவு செய்யுங்கள்', ml: 'സേവ ബുക്ക് ചെയ്യുക',
    kn: 'ಸೇವೆ ಬುಕ್ ಮಾಡಿ', or: 'ସେବା ବୁକ୍ କରନ୍ତୁ', sa: 'सेवां आरक्षयतु',
  },
  bookThisSeva: {
    en: 'Book this seva', te: 'ఈ సేవను బుక్ చేయండి', hi: 'यह सेवा बुक करें', ta: 'இந்த சேவையை முன்பதிவு செய்யுங்கள்', ml: 'ഈ സേവ ബുക്ക് ചെയ്യുക',
    kn: 'ಈ ಸೇವೆ ಬುಕ್ ಮಾಡಿ', or: 'ଏହି ସେବା ବୁକ୍ କରନ୍ତୁ', sa: 'इमां सेवां आरक्षयतु',
  },
  bookAnotherSeva: {
    en: 'Book another seva', te: 'మరో సేవను బుక్ చేయండి', hi: 'एक और सेवा बुक करें', ta: 'மற்றொரு சேவையை முன்பதிவு செய்யுங்கள்', ml: 'മറ്റൊരു സേവ ബുക്ക് ചെയ്യുക',
    kn: 'ಮತ್ತೊಂದು ಸೇವೆ ಬುಕ್ ಮಾಡಿ', or: 'ଆଉ ଏକ ସେବା ବୁକ୍ କରନ୍ତୁ', sa: 'अन्यां सेवां आरक्षयतु',
  },
  bookNewSeva: {
    en: 'Book New Seva', te: 'కొత్త సేవను బుక్ చేయండి', hi: 'नई सेवा बुक करें', ta: 'புதிய சேவையை முன்பதிவு செய்யுங்கள்', ml: 'പുതിയ സേവ ബുക്ക് ചെയ്യുക',
    kn: 'ಹೊಸ ಸೇವೆ ಬುಕ್ ಮಾಡಿ', or: 'ନୂଆ ସେବା ବୁକ୍ କରନ୍ତୁ', sa: 'नूतनां सेवां आरक्षयतु',
  },
  confirmBooking: {
    en: 'Confirm booking', te: 'బుకింగ్‌ను నిర్ధారించండి', hi: 'बुकिंग की पुष्टि करें', ta: 'முன்பதிவை உறுதிப்படுத்துங்கள்', ml: 'ബുക്കിംഗ് സ്ഥിരീകരിക്കുക',
    kn: 'ಬುಕಿಂಗ್ ದೃಢೀಕರಿಸಿ', or: 'ବୁକିଂ ନିଶ୍ଚିତ କରନ୍ତୁ', sa: 'आरक्षणं निश्चिनोतु',
  },
  onlineSevaBooking: {
    en: 'Online Seva Booking', te: 'ఆన్‌లైన్ సేవా బుకింగ్', hi: 'ऑनलाइन सेवा बुकिंग', ta: 'ஆன்லைன் சேவை முன்பதிவு', ml: 'ഓൺലൈൻ സേവ ബുക്കിംഗ്',
    kn: 'ಆನ್‌ಲೈನ್ ಸೇವಾ ಬುಕಿಂಗ್', or: 'ଅନଲାଇନ୍ ସେବା ବୁକିଂ', sa: 'जालद्वारा सेवा-आरक्षणम्',
  },
  bookingReceived: {
    en: 'Booking received', te: 'బుకింగ్ అందింది', hi: 'बुकिंग प्राप्त हुई', ta: 'முன்பதிவு பெறப்பட்டது', ml: 'ബുക്കിംഗ് ലഭിച്ചു',
    kn: 'ಬುಕಿಂಗ್ ಸ್ವೀಕರಿಸಲಾಗಿದೆ', or: 'ବୁକିଂ ପ୍ରାପ୍ତ ହେଲା', sa: 'आरक्षणं प्राप्तम्',
  },
} satisfies Record<string, Record<Lang, string>>;

export type PhraseKey = keyof typeof PHRASES;

/** Current Google Translate target language (from the googtrans cookie), 'en' when untranslated. */
function currentLang(): Lang {
  const m = document.cookie.match(/googtrans=\/[a-z-]+\/([a-zA-Z-]+)/);
  const code = (m?.[1] ?? 'en') as Lang;
  return code in PHRASES.bookSeva ? code : 'en';
}

/** Re-renders when the language switcher changes language. */
export function useSiteLang() {
  const [lang, setLang] = useState<Lang>(currentLang);
  useEffect(() => {
    const onChange = (e: Event) => {
      const code = (e as CustomEvent<{ code?: string }>).detail?.code;
      setLang(code && code in PHRASES.bookSeva ? (code as Lang) : currentLang());
    };
    window.addEventListener('lp:language-changed', onChange);
    return () => window.removeEventListener('lp:language-changed', onChange);
  }, []);
  return lang;
}

export function phrase(k: PhraseKey, lang: Lang) {
  return PHRASES[k][lang] ?? PHRASES[k].en;
}

/** Renders a phrase in the selected language, protected from Google Translate. */
export default function Phrase({ k }: { k: PhraseKey }) {
  const lang = useSiteLang();
  return <span translate="no" className="notranslate">{phrase(k, lang)}</span>;
}
