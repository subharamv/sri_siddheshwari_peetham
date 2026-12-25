// "Priest list": one row per devotee per seva date, for the temple priests and office.
// Built from the bookings the admin page has already loaded; exported as a printable
// sheet (browser print → paper or PDF, Telugu renders correctly) or as an Excel-ready CSV.
import { TEMPLE, type LalithaBooking } from './data';
import { PRINT_FONT_LINKS, printHtml } from './printDoc';
import { readPrintSettings, rollPageMm, rollPrintMm, type PriestFormat, type ThermalWidth } from './printSettings';

export type PriestRow = {
  date: string;
  seva: string;
  category: string;
  sevaType: string;
  slot: string;
  online: boolean;
  devotee: string;
  gotram: string;
  nakshatram: string;
  family: string;
  mobile: string;
  ref: string;
  status: LalithaBooking['status'];
  visited: boolean;
};

export type PrintLanguage = 'en' | 'te' | 'hi';

export type PriestListOptions = {
  from: string;            // YYYY-MM-DD
  to: string;              // YYYY-MM-DD
  statuses: LalithaBooking['status'][];
  category: string;        // 'all' or a category name
  selectedSevas: string[]; // empty = all sevas, otherwise filter to these specific seva names
  languages: PrintLanguage[]; // which languages to print (default: all three)
};

/** Trilingual labels for the priest list */
const LABELS = {
  gotram: { en: 'Gotram', te: 'గోత్రం', hi: 'गोत्रम' },
  devoteeName: { en: 'Devotee name', te: 'భక్తుడి పేరు', hi: 'भक्त का नाम' },
  nakshatram: { en: 'Nakshatram', te: 'నక్షత్రం', hi: 'नक्षत्र' },
  familyMembers: { en: 'Family members', te: 'కుటుంబ సభ్యులు', hi: 'परिवार के सदस्य' },
  ref: { en: 'Ref', te: 'రిఫ్', hi: 'रेफ' },
  done: { en: 'Done', te: 'పూర్తి', hi: 'पूर्ण' },
  sevaListForPriests: { en: 'Seva list for priests', te: 'పూజారుల సేవా జాబితా', hi: 'पुजारियों की सेवा सूची' },
  devotees: { en: 'devotees', te: 'భక్తులు', hi: 'भक्त' },
  devotee: { en: 'devotee', te: 'భక్తుడు', hi: 'भक्त' },
  sevaEntries: { en: 'seva entries', te: 'సేవా ఎంట్రీలు', hi: 'सेवा प्रविष्टियाँ' },
  sevaEntry: { en: 'seva entry', te: 'సేవా ఎంట్రీ', hi: 'सेवा प्रविष्टि' },
  noSevasBooked: { en: 'No sevas booked for this period.', te: 'ఈ కాలానికి సేవలు బుక్ చేయబడలేదు.', hi: 'इस अवधि के लिए कोई सेवा बुक नहीं की गई।' },
  generated: { en: 'Generated', te: 'రూపొందించబడింది', hi: 'उत्पन्न' },
  paymentPending: { en: 'payment pending', te: 'చెల్లింపు పెండింగ్', hi: 'भुगतान लंबित' },
  online: { en: 'ONLINE', te: 'ఆన్‌లైన్', hi: 'ऑनलाइन' },
};

const getLabel = (key: keyof typeof LABELS, langs: PrintLanguage[]): string => {
  return langs.map(l => LABELS[key][l]).join(' / ');
};

/** Trilingual gotra lookup: key is the English name (case-insensitive) */
const GOTRAS: Record<string, { en: string; te: string; hi: string }> = {
  bharadwaja: { en: 'Bharadwaja', te: 'భరద్వాజ', hi: 'भरद्वाज' },
  kashyapa: { en: 'Kashyapa', te: 'కశ్యప', hi: 'कश्यप' },
  vasishta: { en: 'Vasishta', te: 'వశిష్ఠ', hi: 'वशिष्ठ' },
  vasistha: { en: 'Vasishta', te: 'వశిష్ఠ', hi: 'वशिष्ठ' },
  vishwamitra: { en: 'Vishwamitra', te: 'విశ్వామిత్ర', hi: 'विश्वामित्र' },
  gautama: { en: 'Gautama', te: 'గౌతమ', hi: 'गौतम' },
  jamadagni: { en: 'Jamadagni', te: 'జమదగ్ని', hi: 'जमदग्नि' },
  atri: { en: 'Atri', te: 'అత్రి', hi: 'अत्रि' },
  angirasa: { en: 'Angirasa', te: 'ఆంగీరస', hi: 'आंगिरस' },
  agastya: { en: 'Agastya', te: 'అగస్త్య', hi: 'अगस्त्य' },
  kaundinya: { en: 'Kaundinya', te: 'కౌండిన్య', hi: 'कौंडिन्य' },
  harita: { en: 'Harita', te: 'హరిత', hi: 'हरित' },
  sandilya: { en: 'Sandilya', te: 'శాండిల్య', hi: 'शांडिल्य' },
  shandilya: { en: 'Sandilya', te: 'శాండిల్య', hi: 'शांडिल्य' },
  kaushika: { en: 'Kaushika', te: 'కౌశిక', hi: 'कौशिक' },
  parasara: { en: 'Parasara', te: 'పరాశర', hi: 'पराशर' },
  mudgala: { en: 'Mudgala', te: 'ముద్గల', hi: 'मुद्गल' },
  bhrigu: { en: 'Bhrigu', te: 'భృగు', hi: 'भृगु' },
  garga: { en: 'Garga', te: 'గర్గ', hi: 'गर्ग' },
  vatsa: { en: 'Vatsa', te: 'వత్స', hi: 'वत्स' },
  maitreya: { en: 'Maitreya', te: 'మైత్రేయ', hi: 'मैत्रेय' },
  dhananjaya: { en: 'Dhananjaya', te: 'ధనంజయ', hi: 'धनंजय' },
  naidhruva: { en: 'Naidhruva', te: 'నైధ్రువ', hi: 'नैध्रुव' },
  srivatsa: { en: 'Srivatsa', te: 'శ్రీవత్స', hi: 'श्रीवत्स' },
  lohita: { en: 'Lohita', te: 'లోహిత', hi: 'लोहित' },
  mandavya: { en: 'Mandavya', te: 'మాండవ్య', hi: 'मांडव्य' },
  kapila: { en: 'Kapila', te: 'కపిల', hi: 'कपिल' },
  kanva: { en: 'Kanva', te: 'కణ్వ', hi: 'कण्व' },
  kasyapa: { en: 'Kashyapa', te: 'కశ్యప', hi: 'कश्यप' },
  vatsya: { en: 'Vatsya', te: 'వాత్స్య', hi: 'वात्स्य' },
  upamanyu: { en: 'Upamanyu', te: 'ఉపమన్యు', hi: 'उपमन्यु' },
  shaunaka: { en: 'Shaunaka', te: 'శౌనక', hi: 'शौनक' },
  kutsa: { en: 'Kutsa', te: 'కుత్స', hi: 'कुत्स' },
};

/** Trilingual nakshatra lookup: key is the English name (case-insensitive, without Telugu suffix) */
const NAKSHATRA_MAP: Record<string, { en: string; te: string; hi: string }> = {
  aswini: { en: 'Aswini', te: 'అశ్విని', hi: 'अश्विनी' },
  ashwini: { en: 'Aswini', te: 'అశ్విని', hi: 'अश्विनी' },
  bharani: { en: 'Bharani', te: 'భరణి', hi: 'भरणी' },
  krittika: { en: 'Krittika', te: 'కృత్తిక', hi: 'कृत्तिका' },
  rohini: { en: 'Rohini', te: 'రోహిణి', hi: 'रोहिणी' },
  mrigashira: { en: 'Mrigashira', te: 'మృగశిర', hi: 'मृगशिरा' },
  ardra: { en: 'Ardra', te: 'ఆర్ద్ర', hi: 'आर्द्रा' },
  punarvasu: { en: 'Punarvasu', te: 'పునర్వసు', hi: 'पुनर्वसु' },
  pushya: { en: 'Pushya', te: 'పుష్యమి', hi: 'पुष्य' },
  pushyami: { en: 'Pushya', te: 'పుష్యమి', hi: 'पुष्य' },
  ashlesha: { en: 'Ashlesha', te: 'ఆశ్లేష', hi: 'आश्लेषा' },
  magha: { en: 'Magha', te: 'మఖ', hi: 'मघा' },
  makha: { en: 'Magha', te: 'మఖ', hi: 'मघा' },
  'purva phalguni': { en: 'Purva Phalguni', te: 'పూర్వ ఫల్గుని', hi: 'पूर्व फाल्गुनी' },
  purvaphalguni: { en: 'Purva Phalguni', te: 'పూర్వ ఫల్గుని', hi: 'पूर्व फाल्गुनी' },
  pubba: { en: 'Purva Phalguni', te: 'పూర్వ ఫల్గుని', hi: 'पूर्व फाल्गुनी' },
  'uttara phalguni': { en: 'Uttara Phalguni', te: 'ఉత్తర ఫల్గుని', hi: 'उत्तर फाल्गुनी' },
  uttaraphalguni: { en: 'Uttara Phalguni', te: 'ఉత్తర ఫల్గుని', hi: 'उत्तर फाल्गुनी' },
  uttara: { en: 'Uttara Phalguni', te: 'ఉత్తర ఫల్గుని', hi: 'उत्तर फाल्गुनी' },
  hasta: { en: 'Hasta', te: 'హస్త', hi: 'हस्त' },
  chitra: { en: 'Chitra', te: 'చిత్త', hi: 'चित्रा' },
  chitta: { en: 'Chitra', te: 'చిత్త', hi: 'चित्रा' },
  swati: { en: 'Swati', te: 'స్వాతి', hi: 'स्वाति' },
  vishakha: { en: 'Vishakha', te: 'విశాఖ', hi: 'विशाखा' },
  anuradha: { en: 'Anuradha', te: 'అనూరాధ', hi: 'अनुराधा' },
  jyeshta: { en: 'Jyeshta', te: 'జ్యేష్ఠ', hi: 'ज्येष्ठा' },
  jyeshtha: { en: 'Jyeshta', te: 'జ్యేష్ఠ', hi: 'ज्येष्ठा' },
  moola: { en: 'Moola', te: 'మూల', hi: 'मूल' },
  mula: { en: 'Moola', te: 'మూల', hi: 'मूल' },
  'purva ashadha': { en: 'Purva Ashadha', te: 'పూర్వాషాఢ', hi: 'पूर्वाषाढ़ा' },
  purvashadha: { en: 'Purva Ashadha', te: 'పూర్వాషాఢ', hi: 'पूर्वाषाढ़ा' },
  'uttara ashadha': { en: 'Uttara Ashadha', te: 'ఉత్తరాషాఢ', hi: 'उत्तराषाढ़ा' },
  uttarashadha: { en: 'Uttara Ashadha', te: 'ఉత్తరాషాఢ', hi: 'उत्तराषाढ़ा' },
  shravana: { en: 'Shravana', te: 'శ్రవణం', hi: 'श्रवण' },
  sravana: { en: 'Shravana', te: 'శ్రవణం', hi: 'श्रवण' },
  dhanishta: { en: 'Dhanishta', te: 'ధనిష్ఠ', hi: 'धनिष्ठा' },
  shatabhisha: { en: 'Shatabhisha', te: 'శతభిషం', hi: 'शतभिषा' },
  'purva bhadrapada': { en: 'Purva Bhadrapada', te: 'పూర్వ భాద్రపద', hi: 'पूर्व भाद्रपदा' },
  purvabhadra: { en: 'Purva Bhadrapada', te: 'పూర్వ భాద్రపద', hi: 'पूर्व भाद्रपदा' },
  'uttara bhadrapada': { en: 'Uttara Bhadrapada', te: 'ఉత్తర భాద్రపద', hi: 'उत्तर भाद्रपदा' },
  uttarabhadra: { en: 'Uttara Bhadrapada', te: 'ఉత్తర భాద్రపద', hi: 'उत्तर भाद्रपदा' },
  revati: { en: 'Revati', te: 'రేవతి', hi: 'रेवती' },
};


/** Simple phonetic transliteration of English text to Telugu/Hindi */
const transliterate = (text: string, lang: 'te' | 'hi'): string => {
  if (!text) return text;
  const matra = lang === 'te'
    ? { aa: 'ా', a: '', i: 'ి', ii: 'ీ', ee: 'ీ', u: 'ు', oo: 'ూ', uu: 'ూ', e: 'ె', ai: 'ై', o: 'ో', au: 'ౌ', ou: 'ౌ' }
    : { aa: 'ा', a: '', i: 'ि', ii: 'ी', ee: 'ी', u: 'ु', oo: 'ू', uu: 'ू', e: 'े', ai: 'ै', o: 'ो', au: 'ौ', ou: 'ौ' };
  const consonants = lang === 'te'
    ? { k: 'క', kh: 'ఖ', g: 'గ', gh: 'ఘ', ch: 'చ', chh: 'ఛ', j: 'జ', jh: 'ఝ', t: 'ట', th: 'ఠ', d: 'డ', dh: 'ఢ', n: 'న', p: 'ప', ph: 'ఫ', f: 'ఫ', b: 'బ', bh: 'భ', m: 'మ', y: 'య', r: 'ర', l: 'ల', v: 'వ', w: 'వ', sh: 'శ', s: 'స', h: 'హ', z: 'జ', x: 'క్స' }
    : { k: 'क', kh: 'ख', g: 'ग', gh: 'घ', ch: 'च', chh: 'छ', j: 'ज', jh: 'झ', t: 'त', th: 'थ', d: 'द', dh: 'ध', n: 'न', p: 'प', ph: 'फ', f: 'फ', b: 'ब', bh: 'भ', m: 'म', y: 'य', r: 'र', l: 'ल', v: 'व', w: 'व', sh: 'श', s: 'स', h: 'ह', z: 'ज', x: 'क्स' };
  const vowels = lang === 'te'
    ? { a: 'అ', aa: 'ఆ', i: 'ఇ', ii: 'ఈ', ee: 'ఈ', u: 'ఉ', oo: 'ఊ', uu: 'ఊ', e: 'ఎ', ai: 'ఐ', o: 'ఒ', au: 'ఔ', ou: 'ఔ' }
    : { a: 'अ', aa: 'आ', i: 'इ', ii: 'ई', ee: 'ई', u: 'उ', oo: 'ऊ', uu: 'ऊ', e: 'ए', ai: 'ऐ', o: 'ओ', au: 'औ', ou: 'औ' };

  let result = '';
  const words = text.toLowerCase().split(/\s+/);

  for (let w = 0; w < words.length; w++) {
    if (w > 0) result += ' ';
    const word = words[w];
    let i = 0;

    while (i < word.length) {
      let matched = false;

      // Try multi-char consonants first (kh, gh, ch, sh, etc.)
      for (const len of [3, 2]) {
        const chunk = word.slice(i, i + len);
        if (consonants[chunk as keyof typeof consonants]) {
          // Check if followed by vowel
          let vowelLen = 0;
          let vowelMatch = '';
          for (const vl of [2, 1]) {
            const vc = word.slice(i + len, i + len + vl);
            if (matra[vc as keyof typeof matra] !== undefined) {
              vowelLen = vl;
              vowelMatch = vc;
              break;
            }
          }
          result += consonants[chunk as keyof typeof consonants];
          if (vowelLen > 0) {
            result += matra[vowelMatch as keyof typeof matra];
            i += len + vowelLen;
          } else {
            // No vowel follows - add inherent 'a' matra or halant at word end
            if (i + len < word.length) {
              result += matra.a; // inherent 'a'
            }
            i += len;
          }
          matched = true;
          break;
        }
      }
      if (matched) continue;

      // Try single consonant
      const c = word[i];
      if (consonants[c as keyof typeof consonants]) {
        let vowelLen = 0;
        let vowelMatch = '';
        for (const vl of [2, 1]) {
          const vc = word.slice(i + 1, i + 1 + vl);
          if (matra[vc as keyof typeof matra] !== undefined) {
            vowelLen = vl;
            vowelMatch = vc;
            break;
          }
        }
        result += consonants[c as keyof typeof consonants];
        if (vowelLen > 0) {
          result += matra[vowelMatch as keyof typeof matra];
          i += 1 + vowelLen;
        } else {
          if (i + 1 < word.length) {
            result += matra.a;
          }
          i += 1;
        }
        continue;
      }

      // Try vowels (standalone at word start or after vowel)
      for (const vl of [2, 1]) {
        const vc = word.slice(i, i + vl);
        if (vowels[vc as keyof typeof vowels]) {
          result += vowels[vc as keyof typeof vowels];
          i += vl;
          matched = true;
          break;
        }
      }
      if (matched) continue;

      // Unknown character - keep as-is
      result += word[i];
      i++;
    }
  }
  return result;
};

/** Translate name to selected language(s) - uses cache if available, falls back to local transliteration */
const translateName = (name: string, langs: PrintLanguage[], cache?: Map<string, Record<PrintLanguage, string>>): string => {
  if (!name) return '';
  const cached = cache?.get(name.toLowerCase().trim());
  if (cached) {
    return langs.map(l => cached[l] || name).join(' / ');
  }
  // Fallback to local transliteration
  if (langs.length === 1) {
    return langs[0] === 'en' ? name : transliterate(name, langs[0]);
  }
  return langs.map(l => l === 'en' ? name : transliterate(name, l)).join(' / ');
};

/** Successful Google translations for this page session (`lang|text`), shared by preview and print. */
const translationMemo = new Map<string, string>();

/** Translate one text with Google Translate (memoised); local transliteration if the call fails. */
async function fetchTranslation(text: string, targetLang: 'te' | 'hi'): Promise<string> {
  if (!text?.trim()) return '';
  const key = `${targetLang}|${text.toLowerCase().trim()}`;
  const hit = translationMemo.get(key);
  if (hit) return hit;
  try {
    // Use Google Translate's free endpoint (CORS-friendly for simple requests)
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('API error');
    const data = await res.json() as unknown[][];
    // Response format: [[["translated","original",...],...],...]
    const translated = (data?.[0] as unknown[][])?.map((s: unknown[]) => s?.[0] ?? '').join('') || text;
    translationMemo.set(key, translated);
    return translated;
  } catch (e) {
    console.warn('Google Translate failed for:', text, e);
    return transliterate(text, targetLang); // Fallback to local transliteration (not memoised, so it retries)
  }
}

/** Translate texts a few at a time. */
async function fetchTranslations(texts: string[], targetLang: 'te' | 'hi'): Promise<string[]> {
  const results: string[] = new Array(texts.length);
  let next = 0;
  const worker = async () => {
    while (next < texts.length) {
      const i = next++;
      results[i] = await fetchTranslation(texts[i], targetLang);
    }
  };
  await Promise.all(Array.from({ length: Math.min(6, texts.length) }, worker));
  return results;
}

/** Pre-translate all names in rows using Google Translate API */
export async function preTranslateRows(rows: PriestRow[], langs: PrintLanguage[]): Promise<Map<string, Record<PrintLanguage, string>>> {
  const cache = new Map<string, Record<PrintLanguage, string>>();
  // Collect unique texts to translate (names, families, gotras/nakshatras not in lookup)
  const textsToTranslate = new Set<string>();
  for (const r of rows) {
    if (r.devotee) textsToTranslate.add(r.devotee);
    if (r.family) textsToTranslate.add(r.family);
    // Gotra not in lookup
    if (r.gotram && !GOTRAS[r.gotram.toLowerCase().trim()]) textsToTranslate.add(r.gotram);
    // Nakshatra not in lookup
    const nakshaEnglish = r.nakshatram?.replace(/\s*\([^)]*\)\s*$/, '').trim() || '';
    if (nakshaEnglish && !NAKSHATRA_MAP[nakshaEnglish.toLowerCase()]) textsToTranslate.add(nakshaEnglish);
  }
  const textList = [...textsToTranslate];
  if (!textList.length) return cache;

  // Initialize cache with English
  for (const t of textList) {
    cache.set(t.toLowerCase().trim(), { en: t, te: t, hi: t });
  }

  // Translate to each non-English language
  for (const lang of langs.filter(l => l !== 'en') as ('te' | 'hi')[]) {
    const translated = await fetchTranslations(textList, lang);
    for (let i = 0; i < textList.length; i++) {
      const entry = cache.get(textList[i].toLowerCase().trim())!;
      entry[lang] = translated[i] || textList[i];
    }
  }
  return cache;
}

/** Translate a gotra value to selected language(s) */
const translateGotra = (gotram: string, langs: PrintLanguage[], cache?: Map<string, Record<PrintLanguage, string>>): string => {
  if (!gotram) return '';
  const key = gotram.toLowerCase().trim();
  const entry = GOTRAS[key];
  if (entry) {
    return langs.map(l => entry[l]).join(' / ');
  }
  // Not in static lookup — check cache from Google Translate
  const cached = cache?.get(key);
  if (cached) {
    return langs.map(l => cached[l] || gotram).join(' / ');
  }
  return gotram;
};

/** Translate a nakshatra value to selected language(s) */
const translateNakshatra = (nakshatram: string, langs: PrintLanguage[], cache?: Map<string, Record<PrintLanguage, string>>): string => {
  if (!nakshatram) return '';
  // Strip any existing Telugu suffix like "Rohini (రోహిణి)" → "Rohini"
  const english = nakshatram.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const key = english.toLowerCase();
  const entry = NAKSHATRA_MAP[key];
  if (entry) {
    return langs.map(l => entry[l]).join(' / ');
  }
  // Not in static lookup — check cache from Google Translate
  const cached = cache?.get(key);
  if (cached) {
    return langs.map(l => cached[l] || english).join(' / ');
  }
  return nakshatram;
};

const STATUS_LABEL: Record<LalithaBooking['status'], string> = {
  pending: 'Payment pending', approved: 'Confirmed', completed: 'Visited', rejected: 'Rejected',
};

export const shortCategory = (c: string) => c.replace(/\s*\(.*\)\s*$/, '');

export const fmtLongDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function buildPriestRows(bookings: LalithaBooking[], o: PriestListOptions): PriestRow[] {
  const rows: PriestRow[] = [];
  for (const b of bookings) {
    if (!o.statuses.includes(b.status)) continue;
    if (o.category !== 'all' && b.seva_category !== o.category) continue;
    // Filter by specific sevas if any are selected
    if (o.selectedSevas.length > 0 && !o.selectedSevas.includes(b.seva_name)) continue;
    const visited = new Set([...(b.visits ?? []).map(v => v.visit_date), ...(b.visit_dates ?? '').split(',').filter(Boolean)]);
    for (const date of b.seva_dates) {
      if (date < o.from || date > o.to) continue;
      rows.push({
        date,
        seva: b.seva_name,
        category: b.seva_category,
        sevaType: b.seva_type,
        slot: b.slot_label ?? '',
        online: b.seva_mode === 'online',
        devotee: b.devotee_name,
        gotram: b.gotram ?? '',
        nakshatram: b.nakshatram ?? '',
        // Homam participation members are chanted with the family (name + gotram).
        family: [b.family_members, (b.participants ?? []).map(p => (p.gotram ? `${p.name} (${p.gotram})` : p.name)).join(', ')].filter(Boolean).join('; '),
        mobile: b.mobile,
        ref: b.booking_ref,
        status: b.status,
        // Single-date bookings marked completed count as visited even without a scan record.
        visited: visited.has(date) || (b.status === 'completed' && b.seva_dates.length === 1),
      });
    }
  }
  return rows.sort((a, b) =>
    a.date.localeCompare(b.date) || a.slot.localeCompare(b.slot) || a.category.localeCompare(b.category) || a.seva.localeCompare(b.seva) || a.devotee.localeCompare(b.devotee));
}

/** Groups rows as date → seva → rows, keeping sort order. */
export function groupRows(rows: PriestRow[]) {
  const byDate = new Map<string, Map<string, PriestRow[]>>();
  for (const r of rows) {
    const sevas = byDate.get(r.date) ?? new Map<string, PriestRow[]>();
    const key = `${r.seva}|||${r.category}|||${r.slot}`;
    sevas.set(key, [...(sevas.get(key) ?? []), r]);
    byDate.set(r.date, sevas);
  }
  return byDate;
}

const csvCell = (v: string | number) => {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV with a UTF-8 BOM so Excel shows Telugu correctly. */
export function downloadPriestCsv(rows: PriestRow[], o: PriestListOptions) {
  const header = ['S.No', 'Date', 'Day', 'Time slot', 'Mode', 'Seva', 'Category', 'Seva type', 'Devotee name', 'Gotram', 'Nakshatram',
    'Family members', 'Mobile', 'Booking ref', 'Status', 'Visited', 'Priest remarks'];
  const lines = [header.map(csvCell).join(',')];
  rows.forEach((r, i) => {
    const day = new Date(`${r.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' });
    lines.push([i + 1, r.date, day, r.slot, r.online ? 'Online seva' : 'Temple visit', r.seva, shortCategory(r.category), r.sevaType, r.devotee, r.gotram, r.nakshatram,
      r.family, r.mobile, r.ref, STATUS_LABEL[r.status], r.visited ? 'Yes' : '', ''].map(csvCell).join(','));
  });
  const blob = new Blob([`﻿${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `priest-list_${o.from}${o.to !== o.from ? `_to_${o.to}` : ''}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** The printable A4 sheet as a full HTML document. */
export function priestListHtml(rows: PriestRow[], o: PriestListOptions, translationCache?: Map<string, Record<PrintLanguage, string>>) {
  const langs = o.languages?.length ? o.languages : ['en', 'te', 'hi'] as PrintLanguage[];
  const cache = translationCache;
  const groups = groupRows(rows);
  const period = o.from === o.to ? fmtLongDate(o.from) : `${fmtLongDate(o.from)} – ${fmtLongDate(o.to)}`;
  let sections = '';
  for (const [date, sevas] of groups) {
    const count = [...sevas.values()].reduce((n, l) => n + l.length, 0);
    const devLabel = count === 1 ? getLabel('devotee', langs) : getLabel('devotees', langs);
    sections += `<section class="day"><h2>${esc(fmtLongDate(date))}<span>${count} ${devLabel}</span></h2>`;
    for (const [key, list] of sevas) {
      const [seva, category, slot] = key.split('|||');
      sections += `<h3>${slot ? `<span class="slot">${esc(slot)}</span> ` : ''}${esc(seva)} <small>${esc(category)}</small></h3>
        <table><thead><tr><th class="n">#</th><th>${getLabel('gotram', langs)}</th><th>${getLabel('devoteeName', langs)}</th><th>${getLabel('nakshatram', langs)}</th><th>${getLabel('familyMembers', langs)}</th><th>${getLabel('ref', langs)}</th><th class="tick">${getLabel('done', langs)}</th></tr></thead><tbody>
        ${list.map((r, i) => `<tr${r.status === 'pending' ? ' class="pending"' : ''}>
          <td class="n">${i + 1}</td>
          <td><b>${esc(translateGotra(r.gotram, langs, cache)) || '—'}</b></td>
          <td>${esc(translateName(r.devotee, langs, cache))}${r.online ? `<span class="online">${getLabel('online', langs)}</span>` : ''}${r.status === 'pending' ? `<em>${getLabel('paymentPending', langs)}</em>` : ''}</td>
          <td>${esc(translateNakshatra(r.nakshatram, langs, cache)) || '—'}</td>
          <td>${esc(r.family ? translateName(r.family, langs, cache) : '') || '—'}</td>
          <td class="mono">${esc(r.ref)}</td>
          <td class="tick">${r.visited ? '✓' : '☐'}</td></tr>`).join('')}
        </tbody></table>`;
    }
    sections += '</section>';
  }
  if (!sections) sections = `<p class="empty">${getLabel('noSevasBooked', langs)}</p>`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Priest list · ${esc(period)}</title>
${PRINT_FONT_LINKS}
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: Inter, 'Noto Sans Telugu', 'Noto Sans Devanagari', sans-serif; color: #2a1a14; margin: 0; font-size: 11px; }
  .lang { display: block; font-weight: 400; font-size: 8px; color: #78716c; line-height: 1.3; }
  header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #A02D23; padding-bottom: 8px; margin-bottom: 10px; }
  header h1 { font-size: 18px; margin: 0; color: #A02D23; }
  header p { margin: 2px 0 0; color: #78716c; }
  header .meta { text-align: right; }
  .day { break-inside: auto; margin-bottom: 14px; }
  .day + .day { break-before: page; }
  h2 { font-size: 14px; margin: 8px 0 6px; display: flex; justify-content: space-between; background: #FBF6EE; padding: 6px 8px; border-left: 4px solid #D4AF37; }
  h2 span { font-weight: 400; color: #78716c; font-size: 11px; }
  h3 { font-size: 12px; margin: 10px 0 4px; }
  h3 small { font-weight: 400; color: #78716c; margin-left: 6px; }
  .online { display: inline-block; margin-left: 6px; border: 1px solid #0369a1; color: #0369a1; border-radius: 3px; padding: 0 4px; font-size: 8.5px; font-weight: 600; vertical-align: middle; }
  h3 .slot { display: inline-block; background: #A02D23; color: #fff; border-radius: 4px; padding: 1px 6px; font-size: 10.5px; margin-right: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
  th, td { border: 1px solid #d6d3d1; padding: 4px 6px; text-align: left; vertical-align: top; }
  th { background: #f5f5f4; font-size: 9.5px; text-transform: uppercase; letter-spacing: .04em; }
  tr { break-inside: avoid; }
  td.n, th.n { width: 24px; text-align: center; }
  td.tick, th.tick { width: 38px; text-align: center; }
  td.tick { font-size: 13px; }
  .mono { font-family: ui-monospace, Consolas, monospace; font-size: 10px; white-space: nowrap; }
  tr.pending td { background: #fffbeb; }
  em { display: block; font-style: normal; color: #b45309; font-size: 9.5px; }
  .empty { padding: 30px; text-align: center; color: #78716c; }
  footer { margin-top: 10px; color: #78716c; font-size: 9.5px; display: flex; justify-content: space-between; }
</style></head><body>
<header>
  <div><h1>${esc(TEMPLE.fullName)}</h1><p>${esc(TEMPLE.teluguName)} · ${getLabel('sevaListForPriests', langs)}</p></div>
  <div class="meta"><b>${esc(period)}</b><p>${rows.length} ${rows.length === 1 ? getLabel('sevaEntry', langs) : getLabel('sevaEntries', langs)}</p></div>
</header>
${sections}
<footer><span>${getLabel('generated', langs)} ${esc(new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))}</span><span>${esc(TEMPLE.quote)}</span></footer>
</body></html>`;
  return html;
}

/** Compact list for a 2-inch (58 mm) or 3-inch (80 mm) thermal roll: one block per devotee, black only. */
export function priestListThermalHtml(rows: PriestRow[], o: PriestListOptions, translationCache?: Map<string, Record<PrintLanguage, string>>, width: ThermalWidth = readPrintSettings().thermalWidth) {
  const k = width === 58 ? 0.88 : 1;
  const pt = (n: number) => `${(n * k).toFixed(1)}pt`;
  const langs = o.languages?.length ? o.languages : ['en'] as PrintLanguage[];
  const cache = translationCache;
  const groups = groupRows(rows);
  const short = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const period = o.from === o.to ? short(o.from) : `${short(o.from)} – ${short(o.to)}`;
  let body = '';
  for (const [date, sevas] of groups) {
    const count = [...sevas.values()].reduce((n, l) => n + l.length, 0);
    body += `<h2>${esc(short(date))}<span>${count}</span></h2>`;
    for (const [key, list] of sevas) {
      const [seva, category, slot] = key.split('|||');
      body += `<h3>${slot ? `<span class="slot">${esc(slot)}</span>` : ''}${esc(seva)}<small>${esc(shortCategory(category))} · ${list.length}</small></h3><ol>`;
      body += list.map(r => {
        const g = translateGotra(r.gotram, langs, cache);
        const n = translateNakshatra(r.nakshatram, langs, cache);
        return `<li><span class="box">${r.visited ? '✓' : ''}</span><div>
          <b>${esc(translateName(r.devotee, langs, cache))}</b>${r.online ? ` <i>[${getLabel('online', langs)}]</i>` : ''}${r.status === 'pending' ? ` <i>(${getLabel('paymentPending', langs)})</i>` : ''}
          ${g ? `<p>${getLabel('gotram', langs)}: ${esc(g)}</p>` : ''}
          ${n ? `<p>${getLabel('nakshatram', langs)}: ${esc(n)}</p>` : ''}
          ${r.family ? `<p>${getLabel('familyMembers', langs)}: ${esc(translateName(r.family, langs, cache))}</p>` : ''}
          <p class="ref">${esc(r.ref)}</p></div></li>`;
      }).join('');
      body += '</ol>';
    }
  }
  if (!body) body = `<p class="empty">${getLabel('noSevasBooked', langs)}</p>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Priest list · ${esc(period)}</title>
${PRINT_FONT_LINKS}
<style>
  @page { size: ${rollPageMm(width)}mm 200mm; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { width: ${rollPrintMm(width)}mm; margin: 0 auto; padding: 3mm 1mm 2mm; font-family: Inter, 'Noto Sans Telugu', 'Noto Sans Devanagari', sans-serif; color: #000; font-size: ${pt(10.5)}; line-height: 1.3; }
  header { text-align: center; padding-bottom: 2mm; border-bottom: 0.4mm dashed #000; }
  header h1 { font-size: ${pt(12)}; font-family: Georgia, serif; }
  header p { font-size: ${pt(9)}; }
  h2 { display: flex; justify-content: space-between; margin-top: 3mm; padding: 1mm 1.5mm; border: 0.4mm solid #000; font-size: ${pt(11)}; }
  h3 { margin-top: 2.5mm; font-size: ${pt(10.5)}; border-bottom: 0.3mm solid #000; padding-bottom: 0.8mm; }
  h3 small { display: block; font-weight: 400; font-size: ${pt(8.5)}; }
  .slot { display: inline-block; border: 0.3mm solid #000; padding: 0 1.2mm; margin-right: 1.5mm; font-size: 9pt; }
  ol { list-style: none; }
  li { display: flex; gap: 2mm; padding: 1.4mm 0; border-bottom: 0.3mm dashed #000; break-inside: avoid; }
  .box { flex: none; width: 4mm; height: 4mm; margin-top: 0.6mm; border: 0.35mm solid #000; font-size: 8pt; line-height: 3.6mm; text-align: center; }
  li p { font-size: ${pt(9)}; }
  li i { font-style: normal; font-size: ${pt(8.5)}; }
  .ref { font-family: ui-monospace, Consolas, monospace; font-size: 8pt; }
  .empty { padding: 6mm 0; text-align: center; }
  footer { text-align: center; font-size: 8pt; padding-top: 2mm; }
</style></head><body>
<header><h1>${esc(TEMPLE.fullName)}</h1><p>${getLabel('sevaListForPriests', langs)}</p><p><b>${esc(period)}</b> · ${rows.length} ${rows.length === 1 ? getLabel('sevaEntry', langs) : getLabel('sevaEntries', langs)}</p></header>
${body}
<footer>${getLabel('generated', langs)} ${esc(new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))}<br>${esc(TEMPLE.quote)}</footer>
</body></html>`;
}

/** Prints the priest list as an A4 sheet or on the thermal roll (print to paper or "Save as PDF"). */
export async function printPriestList(rows: PriestRow[], o: PriestListOptions, format: PriestFormat = 'a4') {
  // Pre-translate names using Google Translate API (falls back to local transliteration)
  const cache = await preTranslateRows(rows, o.languages ?? ['en']);
  const w = readPrintSettings().thermalWidth;
  if (format === 'thermal') await printHtml(priestListThermalHtml(rows, o, cache, w), { rollWidthMm: rollPageMm(w) });
  else await printHtml(priestListHtml(rows, o, cache));
}
