import { useState, useMemo, useCallback } from 'react';

// ══════════════════════════════════════════════════
//  TRANSLATIONS
// ══════════════════════════════════════════════════
interface Translatable {
  bodyClass: string;
  headerTitle: string;
  headerSubtitle: string;
  headerBadge: string;
  infoPills: [string, string][];
  dayNames: string[];
  amantaLabel: string;
  secPancha: string;
  secRashi: string;
  secMuhurat: string;
  muhuratHead: string[];
  legend: [string, string, string][];
  tithis: string[];
  nakshatras: string[];
  monthNames: string[];
  panchangMonths: string[];
  rashis: [string, string, string, string, string][];
  muhurats: [string, string, string, string][];
  tatva: [string, string, string][];
  footer: string;
  festivals: Record<string, string>;
}

const T: Record<string, Translatable> = {
  en: {
    bodyClass: 'lang-en',
    headerTitle: 'Panchang <span>2026–27</span>',
    headerSubtitle: 'Vikram Samvat 2082–83 · Shaka Samvat 1948–49',
    headerBadge: '2026–27 CE · Krodhana Nama Samvatsara',
    infoPills: [
      ['Samvatsara', 'Krodhana (क्रोधन)'],
      ['Ayana', 'Uttarayan / Dakshinayan'],
      ['System', 'Amanta (Moon-based)'],
      ['Calculation', 'Surya Siddhanta'],
      ['Dasha', 'Vimshottari'],
    ],
    dayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    amantaLabel: 'Amanta System · Surya Siddhanta',
    secPancha: 'Five Limbs of Panchang · पञ्चाङ्ग',
    secRashi: 'Rashi Chakra · Zodiac Signs 2026–27',
    secMuhurat: 'Auspicious Muhurats · शुभ मुहूर्त 2026–27',
    muhuratHead: ['Muhurta', 'Purpose', 'Best Dates 2026–27', 'Avoid'],
    legend: [
      ['#fff9ec', 'Today', 'outline:2px solid var(--saffron)'],
      ['#fff5d6', 'Festival', ''],
      ['#f0ecfa', 'Amavasya', ''],
      ['#e8f4ff', 'Purnima', ''],
      ['#fff8f3', 'Sunday', 'border-left:2px solid var(--saffron)'],
    ],
    tithis: [
      'Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami',
      'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
      'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
      'Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami',
      'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
      'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
    ],
    nakshatras: [
      'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
      'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
      'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
      'Uttara Ashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha', 'Purva Bhadrapada',
      'Uttara Bhadrapada', 'Revati',
    ],
    monthNames: [
      'January 2026', 'February 2026', 'March 2026', 'April 2026', 'May 2026', 'June 2026',
      'July 2026', 'August 2026', 'September 2026', 'October 2026', 'November 2026', 'December 2026',
      'January 2027', 'February 2027', 'March 2027',
    ],
    panchangMonths: [
      'Pausha/Magha', 'Magha/Phalguna', 'Phalguna/Chaitra', 'Chaitra/Vaishakha',
      'Vaishakha/Jyeshtha', 'Jyeshtha/Ashadha', 'Ashadha/Shravana', 'Shravana/Bhadrapada',
      'Bhadrapada/Ashwin', 'Ashwin/Kartika', 'Kartika/Margashirsha', 'Margashirsha/Pausha',
      'Pausha/Magha', 'Magha/Phalguna', 'Phalguna/Chaitra',
    ],
    rashis: [
      ['♈', 'Mesha', 'Aries', 'Mars', 'Mar 21–Apr 19'],
      ['♉', 'Vrishabha', 'Taurus', 'Venus', 'Apr 20–May 20'],
      ['♊', 'Mithuna', 'Gemini', 'Mercury', 'May 21–Jun 20'],
      ['♋', 'Karka', 'Cancer', 'Moon', 'Jun 21–Jul 22'],
      ['♌', 'Simha', 'Leo', 'Sun', 'Jul 23–Aug 22'],
      ['♍', 'Kanya', 'Virgo', 'Mercury', 'Aug 23–Sep 22'],
      ['♎', 'Tula', 'Libra', 'Venus', 'Sep 23–Oct 22'],
      ['♏', 'Vrishchika', 'Scorpio', 'Mars', 'Oct 23–Nov 21'],
      ['♐', 'Dhanu', 'Sagittarius', 'Jupiter', 'Nov 22–Dec 21'],
      ['♑', 'Makara', 'Capricorn', 'Saturn', 'Dec 22–Jan 19'],
      ['♒', 'Kumbha', 'Aquarius', 'Saturn', 'Jan 20–Feb 18'],
      ['♓', 'Meena', 'Pisces', 'Jupiter', 'Feb 19–Mar 20'],
    ],
    muhurats: [
      ['Vivah Muhurta', 'Marriages & Weddings', 'Jan 20–Feb 10, Apr 20–Jun 14, Nov 10–Dec 10 2026; Jan 15–Feb 14 2027', 'Adhik Maas, Shraadh Paksha, Eclipses'],
      ['Griha Pravesh', 'New House Entry', 'Mar 13–Apr 10, Oct 24–Nov 15 2026', 'Monsoon months, Bhadra'],
      ['Naamkaran', 'Naming Ceremony', 'Shukla Paksha, Auspicious Tithi, any month', 'Ashtami, Chaturdashi, Amavasya'],
      ['Mundan', 'Head Shaving', 'Chaitra, Vaishakha, Jyeshtha; Shukla Trayodashi', 'Sawan, Bhadra, Paush'],
      ['Upanayana', 'Sacred Thread Ceremony', 'Feb–Mar, Jun–Jul 2026 on auspicious weekdays', 'Shraadh, Adhik Maas'],
      ['Annaprashana', 'First Solid Food', 'Even month after birth, Shukla Paksha', 'Panchak, Rikta Tithi'],
      ['Vyapar Aarambh', 'Business Launch', 'Akshaya Tritiya Apr 20 2026, Dhan Trayodashi Oct 20 2026', 'Amavasya, Shraadh period'],
      ['Vahan Puja', 'Vehicle Purchase', 'Dhan Trayodashi, Akshaya Tritiya, Vijaya Dashami', 'Bhadra, Panchak'],
      ['Yatra Muhurta', 'Auspicious Travel', 'Mon,Wed,Thu,Fri; Rohini Nakshatra', 'Chaturdashi, Amavasya'],
    ],
    tatva: [
      ['☀️', 'Vara / వార', 'Day of the Week · 7 Varas'],
      ['🌙', 'Tithi / తిథి', 'Lunar Day · 30 Tithis'],
      ['⭐', 'Nakshatra / నక్షత్రం', 'Lunar Mansion · 27'],
      ['🔄', 'Yoga / యోగ', 'Luni-Solar Day · 27 Yogas'],
      ['⏱️', 'Karana / కరణ', 'Half Tithi · 11 Karanas'],
    ],
    footer: '॥ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥<br>May all be happy · May all be free from disease<br><br>Panchang data is indicative. For precise muhurat & Kundali, consult a learned Jyotishi.<br>Prepared for <strong>Krodhana Nama Samvatsara</strong> · Vikram Samvat 2082–83',
    festivals: {
      '2026-01-14': 'Makar Sankranti 🪁', '2026-01-26': 'Republic Day 🇮🇳',
      '2026-02-02': 'Basant Panchami 🌼', '2026-02-11': 'Magha Purnima 🌕',
      '2026-02-17': 'Mahashivaratri 🔱', '2026-03-03': 'Holika Dahan 🔥',
      '2026-03-04': 'Holi 🎨', '2026-03-13': 'Chaitra Navratri 🌺',
      '2026-03-22': 'Ram Navami 🙏', '2026-03-23': 'Hanuman Jayanti',
      '2026-04-14': 'Baisakhi / Tamil New Year 🌾', '2026-04-20': 'Akshaya Tritiya ✨',
      '2026-05-04': 'Buddha Purnima 🪔', '2026-06-02': 'Ganga Dussehra',
      '2026-07-01': 'Guru Purnima 🌕', '2026-07-26': 'Nag Panchami 🐍',
      '2026-08-09': 'Raksha Bandhan 🎀', '2026-08-16': 'Janmashtami 🦚',
      '2026-08-23': 'Ganesh Chaturthi 🐘', '2026-09-02': 'Ganesh Visarjan',
      '2026-09-22': 'Sharad Navratri 🌺', '2026-09-30': 'Dussehra 🏹',
      '2026-10-20': 'Dhanteras 💰', '2026-10-21': 'Narak Chaturdashi',
      '2026-10-22': 'Diwali 🪔🎆', '2026-10-23': 'Govardhan Puja',
      '2026-10-24': 'Bhai Dooj', '2026-11-05': 'Chhath Puja 🌅',
      '2026-11-20': 'Kartika Purnima', '2026-12-25': 'Christmas 🎄',
      '2027-01-14': 'Makar Sankranti 🪁', '2027-02-05': 'Basant Panchami',
      '2027-02-21': 'Mahashivaratri 🔱', '2027-03-02': 'Holika Dahan 🔥',
      '2027-03-03': 'Holi 🎨',
    },
  },

  hi: {
    bodyClass: 'lang-hi',
    headerTitle: 'पंचांग <span>२०२६–२७</span>',
    headerSubtitle: 'विक्रम संवत २०८२–८३ · शक संवत १९४८–४९',
    headerBadge: '२०२६–२७ ई. · क्रोधन नाम संवत्सर',
    infoPills: [
      ['संवत्सर', 'क्रोधन'],
      ['अयन', 'उत्तरायण / दक्षिणायन'],
      ['पद्धति', 'अमान्त (चंद्र आधारित)'],
      ['गणना', 'सूर्य सिद्धान्त'],
      ['दशा', 'विंशोत्तरी'],
    ],
    dayNames: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    amantaLabel: 'अमान्त पद्धति · सूर्य सिद्धान्त',
    secPancha: 'पञ्चाङ्ग के पाँच अंग',
    secRashi: 'राशि चक्र २०२६–२७',
    secMuhurat: 'शुभ मुहूर्त २०२६–२७',
    muhuratHead: ['मुहूर्त', 'प्रयोजन', 'शुभ तिथियाँ', 'वर्जित काल'],
    legend: [
      ['#fff9ec', 'आज', 'outline:2px solid var(--saffron)'],
      ['#fff5d6', 'पर्व / त्योहार', ''],
      ['#f0ecfa', 'अमावस्या', ''],
      ['#e8f4ff', 'पूर्णिमा', ''],
      ['#fff8f3', 'रविवार', 'border-left:2px solid var(--saffron)'],
    ],
    tithis: [
      'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी',
      'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
      'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
      'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी',
      'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
      'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या',
    ],
    nakshatras: [
      'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु',
      'पुष्य', 'आश्लेषा', 'मघा', 'पूर्व फाल्गुनी', 'उत्तर फाल्गुनी', 'हस्त',
      'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा',
      'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्व भाद्रपद',
      'उत्तर भाद्रपद', 'रेवती',
    ],
    monthNames: [
      'जनवरी २०२६', 'फरवरी २०२६', 'मार्च २०२६', 'अप्रैल २०२६', 'मई २०२६', 'जून २०२६',
      'जुलाई २०२६', 'अगस्त २०२६', 'सितंबर २०२६', 'अक्टूबर २०२६', 'नवंबर २०२६', 'दिसंबर २०२६',
      'जनवरी २०२७', 'फरवरी २०२७', 'मार्च २०२७',
    ],
    panchangMonths: [
      'पौष/माघ', 'माघ/फाल्गुन', 'फाल्गुन/चैत्र', 'चैत्र/वैशाख',
      'वैशाख/ज्येष्ठ', 'ज्येष्ठ/आषाढ़', 'आषाढ़/श्रावण', 'श्रावण/भाद्रपद',
      'भाद्रपद/आश्विन', 'आश्विन/कार्तिक', 'कार्तिक/मार्गशीर्ष', 'मार्गशीर्ष/पौष',
      'पौष/माघ', 'माघ/फाल्गुन', 'फाल्गुन/चैत्र',
    ],
    rashis: [
      ['♈', 'मेष', 'Aries', 'मंगल', '२१ मार्च–१९ अप्रैल'],
      ['♉', 'वृषभ', 'Taurus', 'शुक्र', '२० अप्रैल–२० मई'],
      ['♊', 'मिथुन', 'Gemini', 'बुध', '२१ मई–२० जून'],
      ['♋', 'कर्क', 'Cancer', 'चंद्र', '२१ जून–२२ जुलाई'],
      ['♌', 'सिंह', 'Leo', 'सूर्य', '२३ जुलाई–२२ अगस्त'],
      ['♍', 'कन्या', 'Virgo', 'बुध', '२३ अगस्त–२२ सितंबर'],
      ['♎', 'तुला', 'Libra', 'शुक्र', '२३ सितंबर–२२ अक्टूबर'],
      ['♏', 'वृश्चिक', 'Scorpio', 'मंगल', '२३ अक्टूबर–२१ नवंबर'],
      ['♐', 'धनु', 'Sagittarius', 'गुरु', '२२ नवंबर–२१ दिसंबर'],
      ['♑', 'मकर', 'Capricorn', 'शनि', '२२ दिसंबर–१९ जनवरी'],
      ['♒', 'कुम्भ', 'Aquarius', 'शनि', '२० जनवरी–१८ फरवरी'],
      ['♓', 'मीन', 'Pisces', 'गुरु', '१९ फरवरी–२० मार्च'],
    ],
    muhurats: [
      ['विवाह मुहूर्त', 'विवाह संस्कार', '२० जन–१० फर, २० अप्रैल–१४ जून, १०नवं–१०दिसं २०२६', 'अधिक मास, श्राद्ध पक्ष, ग्रहण'],
      ['गृह प्रवेश', 'नवीन गृह प्रवेश', '१३ मार्च–१० अप्रैल, २४ अक्टू–१५ नवंबर २०२६', 'वर्षाऋतु, भद्रा'],
      ['नामकरण', 'नामकरण संस्कार', 'शुक्ल पक्ष, शुभ तिथि, कोई भी माह', 'अष्टमी, चतुर्दशी, अमावस्या'],
      ['मुंडन', 'मुंडन संस्कार', 'चैत्र, वैशाख, ज्येष्ठ; शुक्ल त्रयोदशी', 'सावन, भाद्र, पौष'],
      ['उपनयन', 'यज्ञोपवीत संस्कार', 'फर–मार्च, जून–जुलाई २०२६', 'श्राद्ध, अधिक मास'],
      ['अन्नप्राशन', 'पहला अन्न', 'जन्म के बाद सम माह, शुक्ल पक्ष', 'पंचक, रिक्ता तिथि'],
      ['व्यापार आरंभ', 'व्यवसाय प्रारंभ', 'अक्षय तृतीया २० अप्रैल, धन त्रयोदशी २० अक्टूबर', 'अमावस्या, श्राद्ध काल'],
      ['वाहन पूजा', 'वाहन क्रय', 'धन त्रयोदशी, अक्षय तृतीया, विजयादशमी', 'भद्रा, पंचक'],
      ['यात्रा मुहूर्त', 'शुभ यात्रा', 'सोम, बुध, गुरु, शुक्र; रोहिणी नक्षत्र', 'चतुर्दशी, अमावस्या'],
    ],
    tatva: [
      ['☀️', 'वार', 'सप्ताह का दिन · ७ वार'],
      ['🌙', 'तिथि', 'चंद्र दिन · ३० तिथियाँ'],
      ['⭐', 'नक्षत्र', 'चंद्र मण्डल · २७ नक्षत्र'],
      ['🔄', 'योग', 'लूनी-सौर दिन · २७ योग'],
      ['⏱️', 'करण', 'अर्ध तिथि · ११ करण'],
    ],
    footer: '॥ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥<br>सभी सुखी हों · सभी रोगमुक्त हों<br><br>पंचांग डेटा सांकेतिक है। सटीक मुहूर्त व कुंडली के लिए विद्वान ज्योतिषी से परामर्श करें।<br><strong>क्रोधन नाम संवत्सर</strong> · विक्रम संवत २०८२–८३',
    festivals: {
      '2026-01-14': 'मकर संक्रांति 🪁', '2026-01-26': 'गणतंत्र दिवस 🇮🇳',
      '2026-02-02': 'बसंत पंचमी 🌼', '2026-02-11': 'माघ पूर्णिमा 🌕',
      '2026-02-17': 'महाशिवरात्रि 🔱', '2026-03-03': 'होलिका दहन 🔥',
      '2026-03-04': 'होली 🎨', '2026-03-13': 'चैत्र नवरात्रि 🌺',
      '2026-03-22': 'राम नवमी 🙏', '2026-03-23': 'हनुमान जयंती',
      '2026-04-14': 'बैसाखी 🌾', '2026-04-20': 'अक्षय तृतीया ✨',
      '2026-05-04': 'बुद्ध पूर्णिमा 🪔', '2026-06-02': 'गंगा दशहरा',
      '2026-07-01': 'गुरु पूर्णिमा 🌕', '2026-07-26': 'नाग पंचमी 🐍',
      '2026-08-09': 'रक्षाबंधन 🎀', '2026-08-16': 'जन्माष्टमी 🦚',
      '2026-08-23': 'गणेश चतुर्थी 🐘', '2026-09-22': 'शारद नवरात्रि 🌺',
      '2026-09-30': 'दशहरा 🏹', '2026-10-20': 'धनतेरस 💰',
      '2026-10-22': 'दीपावली 🪔🎆', '2026-10-23': 'गोवर्धन पूजा',
      '2026-10-24': 'भाई दूज', '2026-11-05': 'छठ पूजा 🌅',
      '2026-12-25': 'क्रिसमस 🎄', '2027-01-14': 'मकर संक्रांति 🪁',
      '2027-02-21': 'महाशिवरात्रि 🔱', '2027-03-03': 'होली 🎨',
    },
  },

  te: {
    bodyClass: 'lang-te',
    headerTitle: 'పంచాంగం <span>2026–27</span>',
    headerSubtitle: 'విక్రమ సంవత్సరం 2082–83 · శాలివాహన శకం 1948–49',
    headerBadge: '2026–27 · క్రోధన నామ సంవత్సరం',
    infoPills: [
      ['సంవత్సరం', 'క్రోధన'],
      ['అయనం', 'ఉత్తరాయణం / దక్షిణాయనం'],
      ['పద్ధతి', 'అమాంత (చంద్ర ఆధారిత)'],
      ['గణన', 'సూర్య సిద్ధాంతం'],
      ['దశ', 'వింశోత్తరి'],
    ],
    dayNames: ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'],
    amantaLabel: 'అమాంత పద్ధతి · సూర్య సిద్ధాంతం',
    secPancha: 'పంచాంగం యొక్క అయిదు అంగాలు',
    secRashi: 'రాశి చక్రం 2026–27',
    secMuhurat: 'శుభ ముహూర్తాలు 2026–27',
    muhuratHead: ['ముహూర్తం', 'ప్రయోజనం', 'శుభ తేదీలు', 'నివారించాల్సినవి'],
    legend: [
      ['#fff9ec', 'నేడు', 'outline:2px solid var(--saffron)'],
      ['#fff5d6', 'పండుగ', ''],
      ['#f0ecfa', 'అమావాస్య', ''],
      ['#e8f4ff', 'పౌర్ణమి', ''],
      ['#fff8f3', 'ఆదివారం', 'border-left:2px solid var(--saffron)'],
    ],
    tithis: [
      'పాడ్యమి', 'విదియ', 'తదియ', 'చవితి', 'పంచమి',
      'షష్టి', 'సప్తమి', 'అష్టమి', 'నవమి', 'దశమి',
      'ఏకాదశి', 'ద్వాదశి', 'త్రయోదశి', 'చతుర్దశి', 'పౌర్ణమి',
      'పాడ్యమి', 'విదియ', 'తదియ', 'చవితి', 'పంచమి',
      'షష్టి', 'సప్తమి', 'అష్టమి', 'నవమి', 'దశమి',
      'ఏకాదశి', 'ద్వాదశి', 'త్రయోదశి', 'చతుర్దశి', 'అమావాస్య',
    ],
    nakshatras: [
      'అశ్విని', 'భరణి', 'కృత్తిక', 'రోహిణి', 'మృగశిర', 'ఆర్ద్ర', 'పునర్వసు',
      'పుష్యమి', 'ఆశ్లేష', 'మఘ', 'పూర్వ ఫల్గుణి', 'ఉత్తర ఫల్గుణి', 'హస్త',
      'చిత్త', 'స్వాతి', 'విశాఖ', 'అనూరాధ', 'జ్యేష్ఠ', 'మూల', 'పూర్వాషాఢ',
      'ఉత్తరాషాఢ', 'శ్రావణం', 'ధనిష్ఠ', 'శతభిష', 'పూర్వ భాద్రపద',
      'ఉత్తర భాద్రపద', 'రేవతి',
    ],
    monthNames: [
      'జనవరి 2026', 'ఫిబ్రవరి 2026', 'మార్చి 2026', 'ఏప్రిల్ 2026', 'మే 2026', 'జూన్ 2026',
      'జులై 2026', 'ఆగస్టు 2026', 'సెప్టెంబర్ 2026', 'అక్టోబర్ 2026', 'నవంబర్ 2026', 'డిసెంబర్ 2026',
      'జనవరి 2027', 'ఫిబ్రవరి 2027', 'మార్చి 2027',
    ],
    panchangMonths: [
      'పుష్య/మాఘ', 'మాఘ/ఫాల్గుణ', 'ఫాల్గుణ/చైత్ర', 'చైత్ర/వైశాఖ',
      'వైశాఖ/జ్యేష్ఠ', 'జ్యేష్ఠ/ఆషాఢ', 'ఆషాఢ/శ్రావణ', 'శ్రావణ/భాద్రపద',
      'భాద్రపద/ఆశ్వయుజ', 'ఆశ్వయుజ/కార్తీక', 'కార్తీక/మార్గశిర', 'మార్గశిర/పుష్య',
      'పుష్య/మాఘ', 'మాఘ/ఫాల్గుణ', 'ఫాల్గుణ/చైత్ర',
    ],
    rashis: [
      ['♈', 'మేషం', 'Aries', 'కుజుడు', 'మార్చి 21–ఏప్రిల్ 19'],
      ['♉', 'వృషభం', 'Taurus', 'శుక్రుడు', 'ఏప్రిల్ 20–మే 20'],
      ['♊', 'మిథునం', 'Gemini', 'బుధుడు', 'మే 21–జూన్ 20'],
      ['♋', 'కర్కాటకం', 'Cancer', 'చంద్రుడు', 'జూన్ 21–జులై 22'],
      ['♌', 'సింహం', 'Leo', 'సూర్యుడు', 'జులై 23–ఆగస్టు 22'],
      ['♍', 'కన్య', 'Virgo', 'బుధుడు', 'ఆగస్టు 23–సెప్టెంబర్ 22'],
      ['♎', 'తుల', 'Libra', 'శుక్రుడు', 'సెప్టెంబర్ 23–అక్టోబర్ 22'],
      ['♏', 'వృశ్చికం', 'Scorpio', 'కుజుడు', 'అక్టోబర్ 23–నవంబర్ 21'],
      ['♐', 'ధనుస్సు', 'Sagittarius', 'గురుడు', 'నవంబర్ 22–డిసెంబర్ 21'],
      ['♑', 'మకరం', 'Capricorn', 'శని', 'డిసెంబర్ 22–జనవరి 19'],
      ['♒', 'కుంభం', 'Aquarius', 'శని', 'జనవరి 20–ఫిబ్రవరి 18'],
      ['♓', 'మీనం', 'Pisces', 'గురుడు', 'ఫిబ్రవరి 19–మార్చి 20'],
    ],
    muhurats: [
      ['వివాహ ముహూర్తం', 'వివాహ సంస్కారం', 'జన్ 20–ఫిబ్ 10, ఏప్రి 20–జూన్ 14, నవ్ 10–డిసె 10 2026', 'అధిక మాసం, శ్రాద్ధ పక్షం, గ్రహణాలు'],
      ['గృహ ప్రవేశం', 'నూతన గృహ ప్రవేశం', 'మార్చి 13–ఏప్రి 10, అక్టో 24–నవ్ 15 2026', 'వర్షాకాలం, భద్ర'],
      ['నామకరణం', 'నామకరణ సంస్కారం', 'శుక్ల పక్షం, శుభ తిథి, ఏ మాసమైనా', 'అష్టమి, చతుర్దశి, అమావాస్య'],
      ['మొండెం కత్తిరింపు', 'చౌలం / మునీ', 'చైత్ర, వైశాఖ, జ్యేష్ఠ; శుక్ల త్రయోదశి', 'శ్రావణం, భాద్రపదం'],
      ['ఉపనయనం', 'జంధ్యాల సంస్కారం', 'ఫిబ్ర–మార్చి, జూన్–జులై 2026', 'శ్రాద్ధం, అధిక మాసం'],
      ['అన్నప్రాశన', 'మొదటి అన్నం', 'పుట్టిన తర్వాత సమ నెల, శుక్ల పక్షం', 'పంచకం, రిక్త తిథి'],
      ['వ్యాపార ప్రారంభం', 'వ్యాపార ప్రారంభం', 'అక్షయ తృతీయ ఏప్రి 20, ధన త్రయోదశి అక్టో 20', 'అమావాస్య, శ్రాద్ధ కాలం'],
      ['వాహన పూజ', 'వాహన కొనుగోలు', 'ధన త్రయోదశి, అక్షయ తృతీయ, విజయ దశమి', 'భద్ర, పంచకం'],
      ['యాత్ర ముహూర్తం', 'శుభ యాత్ర', 'సోమ, బుధ, గురు, శుక్ర; రోహిణి నక్షత్రం', 'చతుర్దశి, అమావాస్య'],
    ],
    tatva: [
      ['☀️', 'వారం', 'వారంలోని దినం · 7 వారాలు'],
      ['🌙', 'తిథి', 'చంద్ర దినం · 30 తిథులు'],
      ['⭐', 'నక్షత్రం', 'చంద్ర మండలం · 27 నక్షత్రాలు'],
      ['🔄', 'యోగం', 'లూని-సౌర దినం · 27 యోగాలు'],
      ['⏱️', 'కరణం', 'అర్థ తిథి · 11 కరణాలు'],
    ],
    footer: '॥ సర్వే భవంతు సుఖినః సర్వే సంతు నిరామయాః ॥<br>అందరూ సుఖంగా ఉండాలి · అందరూ ఆరోగ్యంగా ఉండాలి<br><br>పంచాంగం డేటా సూచనాత్మకం. ఖచ్చితమైన ముహూర్తం కోసం విద్వాంసుడైన జ్యోతిష్యుని సంప్రదించండి.<br><strong>క్రోధన నామ సంవత్సరం</strong> · విక్రమ సంవత్సరం 2082–83',
    festivals: {
      '2026-01-14': 'మకర సంక్రాంతి 🪁', '2026-01-26': 'గణతంత్ర దినోత్సవం 🇮🇳',
      '2026-02-02': 'వసంత పంచమి 🌼', '2026-02-11': 'మాఘ పూర్ణిమ 🌕',
      '2026-02-17': 'మహాశివరాత్రి 🔱', '2026-03-03': 'హోళికా దహనం 🔥',
      '2026-03-04': 'హోళి 🎨', '2026-03-13': 'చైత్ర నవరాత్రులు 🌺',
      '2026-03-22': 'రామ నవమి 🙏', '2026-03-23': 'హనుమాన్ జయంతి',
      '2026-04-14': 'ఉగాది / తమిళ నూతన సంవత్సరం 🌾', '2026-04-20': 'అక్షయ తృతీయ ✨',
      '2026-05-04': 'బుద్ధ పూర్ణిమ 🪔', '2026-06-02': 'గంగా దశహర',
      '2026-07-01': 'గురు పూర్ణిమ 🌕', '2026-07-26': 'నాగ పంచమి 🐍',
      '2026-08-09': 'రక్షా బంధన్ 🎀', '2026-08-16': 'జన్మాష్టమి 🦚',
      '2026-08-23': 'వినాయక చవితి 🐘', '2026-09-22': 'శారద నవరాత్రులు 🌺',
      '2026-09-30': 'దసరా 🏹', '2026-10-20': 'ధన త్రయోదశి 💰',
      '2026-10-22': 'దీపావళి 🪔🎆', '2026-10-23': 'గోవర్ధన పూజ',
      '2026-10-24': 'భాయి దూజ్', '2026-11-05': 'ఛట్ పూజ 🌅',
      '2026-11-20': 'కార్తీక పూర్ణిమ', '2026-12-25': 'క్రిస్మస్ 🎄',
      '2027-01-14': 'మకర సంక్రాంతి 🪁', '2027-02-21': 'మహాశివరాత్రి 🔱',
      '2027-03-03': 'హోళి 🎨',
    },
  },

  ta: {
    bodyClass: 'lang-ta',
    headerTitle: 'பஞ்சாங்கம் <span>2026–27</span>',
    headerSubtitle: 'விக்ரம சம்வத் 2082–83 · சாலிவாகன சகம் 1948–49',
    headerBadge: '2026–27 · க்ரோதன நாம வருஷம்',
    infoPills: [
      ['வருஷம்', 'க்ரோதன'],
      ['அயனம்', 'உத்தராயணம் / தக்ஷிணாயனம்'],
      ['முறை', 'அமாந்த (சந்திர அடிப்படை)'],
      ['கணக்கீடு', 'சூர்ய சித்தாந்தம்'],
      ['தசை', 'விம்சோத்தரி'],
    ],
    dayNames: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
    amantaLabel: 'அமாந்த முறை · சூர்ய சித்தாந்தம்',
    secPancha: 'பஞ்சாங்கத்தின் ஐந்து அங்கங்கள்',
    secRashi: 'ராசி சக்கரம் 2026–27',
    secMuhurat: 'சுப முகூர்த்தங்கள் 2026–27',
    muhuratHead: ['முகூர்த்தம்', 'நோக்கம்', 'சுப தேதிகள்', 'தவிர்க்க வேண்டியவை'],
    legend: [
      ['#fff9ec', 'இன்று', 'outline:2px solid var(--saffron)'],
      ['#fff5d6', 'விழா', ''],
      ['#f0ecfa', 'அமாவாசை', ''],
      ['#e8f4ff', 'பௌர்ணமி', ''],
      ['#fff8f3', 'ஞாயிறு', 'border-left:2px solid var(--saffron)'],
    ],
    tithis: [
      'பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி',
      'ஷஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி',
      'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்தசி', 'பௌர்ணமி',
      'பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி',
      'ஷஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி',
      'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்தசி', 'அமாவாசை',
    ],
    nakshatras: [
      'அசுவினி', 'பரணி', 'கார்த்திகை', 'ரோகிணி', 'மிருகசீரிஷம்', 'திருவாதிரை', 'புனர்பூசம்',
      'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்', 'அஸ்தம்',
      'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை', 'மூலம்', 'பூராடம்',
      'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்', 'பூரட்டாதி',
      'உத்திரட்டாதி', 'ரேவதி',
    ],
    monthNames: [
      'ஜனவரி 2026', 'பிப்ரவரி 2026', 'மார்ச் 2026', 'ஏப்ரல் 2026', 'மே 2026', 'ஜூன் 2026',
      'ஜூலை 2026', 'ஆகஸ்ட் 2026', 'செப்டம்பர் 2026', 'அக்டோபர் 2026', 'நவம்பர் 2026', 'டிசம்பர் 2026',
      'ஜனவரி 2027', 'பிப்ரவரி 2027', 'மார்ச் 2027',
    ],
    panchangMonths: [
      'புஷ்ய/மாகம்', 'மாகம்/பல்குனி', 'பல்குனி/சித்திரை', 'சித்திரை/வைகாசி',
      'வைகாசி/ஆனி', 'ஆனி/ஆடி', 'ஆடி/ஆவணி', 'ஆவணி/புரட்டாசி',
      'புரட்டாசி/ஐப்பசி', 'ஐப்பசி/கார்த்திகை', 'கார்த்திகை/மார்கழி', 'மார்கழி/தை',
      'தை/மாசி', 'மாசி/பங்குனி', 'பங்குனி/சித்திரை',
    ],
    rashis: [
      ['♈', 'மேஷம்', 'Aries', 'செவ்வாய்', 'மார். 21–ஏப். 19'],
      ['♉', 'ரிஷபம்', 'Taurus', 'சுக்ரன்', 'ஏப். 20–மே 20'],
      ['♊', 'மிதுனம்', 'Gemini', 'புதன்', 'மே 21–ஜூன் 20'],
      ['♋', 'கடகம்', 'Cancer', 'சந்திரன்', 'ஜூன் 21–ஜூலை 22'],
      ['♌', 'சிம்மம்', 'Leo', 'சூரியன்', 'ஜூலை 23–ஆக. 22'],
      ['♍', 'கன்னி', 'Virgo', 'புதன்', 'ஆக. 23–செப். 22'],
      ['♎', 'துலாம்', 'Libra', 'சுக்ரன்', 'செப். 23–அக். 22'],
      ['♏', 'விருச்சிகம்', 'Scorpio', 'செவ்வாய்', 'அக். 23–நவ். 21'],
      ['♐', 'தனுசு', 'Sagittarius', 'குரு', 'நவ். 22–டிச. 21'],
      ['♑', 'மகரம்', 'Capricorn', 'சனி', 'டிச. 22–ஜன. 19'],
      ['♒', 'கும்பம்', 'Aquarius', 'சனி', 'ஜன. 20–பிப். 18'],
      ['♓', 'மீனம்', 'Pisces', 'குரு', 'பிப். 19–மார். 20'],
    ],
    muhurats: [
      ['விவாக முகூர்த்தம்', 'திருமண சுப முகூர்த்தம்', 'ஜன. 20–பிப். 10, ஏப். 20–ஜூன் 14, நவ. 10–டிச. 10 2026', 'அதிக மாசம், சிரார்த்த பட்சம், கிரகணம்'],
      ['கிரஹ பிரவேசம்', 'புதிய வீட்டில் நுழைவு', 'மார்ச் 13–ஏப். 10, அக். 24–நவ். 15 2026', 'மழைக்காலம், பத்ரா'],
      ['நாமகரணம்', 'பெயர் வைக்கும் சடங்கு', 'சுக்ல பட்சம், சுப திதி, எந்த மாதமும்', 'அஷ்டமி, சதுர்தசி, அமாவாசை'],
      ['சவுர முகூர்த்தம்', 'முடி திருத்தும் சடங்கு', 'சித்திரை, வைகாசி, ஆனி; சுக்ல திரயோதசி', 'ஆவணி, புரட்டாசி'],
      ['உபநயனம்', 'பூணூல் சடங்கு', 'பிப்–மார்ச், ஜூன்–ஜூலை 2026', 'சிரார்த்தம், அதிக மாசம்'],
      ['அன்னப்ராஷணம்', 'முதல் சாப்பாடு', 'பிறந்த பின் இரட்டை மாதம், சுக்ல பட்சம்', 'பஞ்சகம், ரிக்த திதி'],
      ['வியாபார ஆரம்பம்', 'தொழில் தொடக்கம்', 'அக்ஷய திருதியை ஏப். 20, தன திரயோதசி அக். 20', 'அமாவாசை, சிரார்த்த காலம்'],
      ['வாகன பூஜை', 'வாகன வாங்குதல்', 'தன திரயோதசி, அக்ஷய திருதியை, விஜய தசமி', 'பத்ரா, பஞ்சகம்'],
      ['யாத்திரை முகூர்த்தம்', 'சுப பயணம்', 'திங்கள், புதன், வியாழன், வெள்ளி; ரோகிணி நட்சத்திரம்', 'சதுர்தசி, அமாவாசை'],
    ],
    tatva: [
      ['☀️', 'வாரம்', 'வாரத்தில் நாள் · 7 வாரங்கள்'],
      ['🌙', 'திதி', 'சந்திர நாள் · 30 திதிகள்'],
      ['⭐', 'நட்சத்திரம்', 'சந்திர மண்டலம் · 27 நட்சத்திரங்கள்'],
      ['🔄', 'யோகம்', 'லூனி-சோலார் நாள் · 27 யோகங்கள்'],
      ['⏱️', 'கரணம்', 'அரை திதி · 11 கரணங்கள்'],
    ],
    footer: '॥ சர்வே பவந்து சுகினஹ சர்வே சந்து நிராமயாஹ ॥<br>அனைவரும் சுகமாக இருப்பாராக · அனைவரும் ஆரோக்கியமாக இருப்பாராக<br><br>பஞ்சாங்கம் தரவு சுட்டுவது மட்டுமே. துல்லியமான முகூர்த்தத்திற்கு அறிந்த ஜோதிடரை கலந்தாலோசிக்கவும்.<br><strong>க்ரோதன நாம வருஷம்</strong> · விக்ரம சம்வத் 2082–83',
    festivals: {
      '2026-01-14': 'பொங்கல் / மகர சங்கராந்தி 🪁', '2026-01-26': 'குடியரசு நாள் 🇮🇳',
      '2026-02-02': 'வசந்த பஞ்சமி 🌼', '2026-02-11': 'மாக பௌர்ணமி 🌕',
      '2026-02-17': 'மகா சிவராத்திரி 🔱', '2026-03-03': 'ஓலிகா தகனம் 🔥',
      '2026-03-04': 'ஓலி 🎨', '2026-03-13': 'சைத்ர நவராத்திரி 🌺',
      '2026-03-22': 'ராம நவமி 🙏', '2026-03-23': 'ஆஞ்சநேயர் ஜயந்தி',
      '2026-04-14': 'தமிழ் புத்தாண்டு / பைசாகி 🌾', '2026-04-20': 'அக்ஷய திருதியை ✨',
      '2026-05-04': 'புத்த பௌர்ணமி 🪔', '2026-06-02': 'கங்கா தசரா',
      '2026-07-01': 'குரு பௌர்ணமி 🌕', '2026-07-26': 'நாக பஞ்சமி 🐍',
      '2026-08-09': 'ராக்ஷா பந்தன் 🎀', '2026-08-16': 'ஜன்மாஷ்டமி 🦚',
      '2026-08-23': 'விநாயகர் சதுர்த்தி 🐘', '2026-09-22': 'சாரத நவராத்திரி 🌺',
      '2026-09-30': 'விஜய தசமி 🏹', '2026-10-20': 'தன திரயோதசி 💰',
      '2026-10-22': 'தீபாவளி 🪔🎆', '2026-10-23': 'கோவர்தன பூஜை',
      '2026-11-05': 'சட் பூஜை 🌅', '2026-11-20': 'கார்த்திகை பௌர்ணமி',
      '2026-12-25': 'கிறிஸ்துமஸ் 🎄', '2027-01-14': 'பொங்கல் 🪁',
      '2027-02-21': 'மகா சிவராத்திரி 🔱', '2027-03-03': 'ஓலி 🎨',
    },
  },
};

// ══════════════════════════════════════════════════
//  MONTHS CONFIG
// ══════════════════════════════════════════════════
const MONTH_DATA = [
  { year: 2026, month: 0 }, { year: 2026, month: 1 }, { year: 2026, month: 2 },
  { year: 2026, month: 3 }, { year: 2026, month: 4 }, { year: 2026, month: 5 },
  { year: 2026, month: 6 }, { year: 2026, month: 7 }, { year: 2026, month: 8 },
  { year: 2026, month: 9 }, { year: 2026, month: 10 }, { year: 2026, month: 11 },
  { year: 2027, month: 0 }, { year: 2027, month: 1 }, { year: 2027, month: 2 },
];

// ══════════════════════════════════════════════════
//  STYLES
// ══════════════════════════════════════════════════
const S = {
  wrap: {
    background: '#FDF6E3',
    color: '#1A0A00',
    fontFamily: "'EB Garamond', serif",
    fontSize: '15px',
    backgroundImage: `radial-gradient(ellipse at 10% 10%, rgba(232,103,26,0.07) 0%, transparent 50%), radial-gradient(ellipse at 90% 90%, rgba(139,26,26,0.06) 0%, transparent 50%)`,
  },
  inner: { maxWidth: '1100px', margin: '0 auto', padding: '20px 16px 60px' },
  langBar: { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' as const },
  langBtn: (active: boolean) => ({
    background: active ? '#8B1A1A' : '#F2E8C9',
    border: `1.5px solid ${active ? '#8B1A1A' : '#C8960C'}`,
    color: active ? '#F5C842' : '#4A2800',
    padding: '6px 16px',
    cursor: 'pointer',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.2s',
  }),
  langBtnHover: 'background:#f5d97a; border-color:#E8671A;',
  header: {
    textAlign: 'center' as const,
    padding: '36px 20px 28px',
    borderBottom: '3px double #C8960C',
    marginBottom: '28px',
    position: 'relative' as const,
  },
  omSymbol: {
    fontSize: '52px', lineHeight: 1, color: '#E8671A',
    textShadow: '0 2px 8px rgba(200,150,12,0.25)', marginBottom: '4px', display: 'block',
    fontFamily: "'Tiro Devanagari Sanskrit', serif",
  },
  h1: {
    fontFamily: "'Yatra One', cursive",
    fontSize: 'clamp(22px, 5vw, 44px)',
    color: '#8B1A1A',
    letterSpacing: '2px',
    lineHeight: 1.15,
  },
  subtitle: {
    fontFamily: "'EB Garamond', serif", fontStyle: 'italic' as const,
    fontSize: '17px', color: '#C8960C', marginTop: '4px', letterSpacing: '1px',
  },
  yearBadge: {
    display: 'inline-block', marginTop: '10px',
    background: '#8B1A1A', color: '#F5C842',
    fontFamily: "'Yatra One', cursive", fontSize: '15px',
    padding: '4px 20px', borderRadius: '2px', letterSpacing: '2px',
  },
  infoBar: { display: 'flex', flexWrap: 'wrap' as const, gap: '12px', justifyContent: 'center', marginBottom: '28px' },
  infoPill: {
    background: 'linear-gradient(135deg,#6B0F1A,#8B1A1A)',
    color: '#F5C842', padding: '7px 18px', borderRadius: '3px',
    fontSize: '13.5px', fontFamily: "'EB Garamond', serif", border: '1px solid #C8960C', textAlign: 'center' as const,
  },
  monthNav: { display: 'flex', flexWrap: 'wrap' as const, gap: '8px', justifyContent: 'center', marginBottom: '24px' },
  mnavBtn: (active: boolean) => ({
    background: active ? '#E8671A' : 'none',
    border: `1.5px solid ${active ? '#E8671A' : '#C8960C'}`,
    color: active ? 'white' : '#4A2800',
    fontFamily: "'EB Garamond', serif", fontSize: '13px', padding: '5px 11px',
    cursor: 'pointer', borderRadius: '2px', transition: 'all 0.2s',
  }),
  calHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: 'linear-gradient(135deg,#8B1A1A 0%,#6B0F1A 100%)',
    color: '#F5C842', padding: '14px 20px', borderTop: '3px solid #C8960C',
  },
  monthTitle: { fontFamily: "'Yatra One', cursive", fontSize: '22px', letterSpacing: '1px' },
  monthTitleSpan: {
    display: 'block', fontFamily: "'EB Garamond', serif", fontStyle: 'italic' as const,
    fontSize: '13px', color: '#F2E8C9', opacity: 0.85, fontWeight: 400,
  },
  amanta: { fontSize: '13px', textAlign: 'right' as const, color: '#F2E8C9', opacity: 0.8 },
  dayLabels: {
    display: 'grid', gridTemplateColumns: 'repeat(7,1fr)',
    background: '#F2E8C9', borderBottom: '1.5px solid #C8960C',
  },
  dayLabel: {
    textAlign: 'center' as const, padding: '6px 2px', fontSize: '12px', fontWeight: 600,
    color: '#8B1A1A', fontFamily: "'EB Garamond', serif",
  },
  daysGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(7,1fr)',
    borderLeft: '1px solid #d9c89a', borderTop: '1px solid #d9c89a',
  },
  dayCell: (extra: string) => ({
    borderRight: '1px solid #d9c89a', borderBottom: '1px solid #d9c89a',
    padding: '5px 6px 6px', minHeight: '82px', background: '#FDF6E3',
    position: 'relative' as const, transition: 'background 0.15s',
    ...(extra ? parseStyleString(extra) : {}),
  }),
  festivalLabel: {
    fontSize: '9.5px', color: '#6B0F1A', fontWeight: 600, marginTop: '2px',
    lineHeight: 1.25, background: 'rgba(232,103,26,0.12)', borderRadius: '2px', padding: '1px 3px',
  },
  lunarIcon: { position: 'absolute' as const, top: '4px', right: '5px', fontSize: '11px' },
  sectionTitle: {
    fontFamily: "'Yatra One', cursive", fontSize: '22px', color: '#8B1A1A',
    textAlign: 'center' as const, margin: '36px 0 16px',
  },
  rashiGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(185px,1fr))', gap: '14px', marginBottom: '36px' },
  rashiCard: {
    background: '#F2E8C9', border: '1.5px solid #d9c07a',
    borderTop: '3px solid #E8671A', padding: '12px 14px', borderRadius: '3px',
  },
  muhuratTable: { width: '100%', borderCollapse: 'collapse' as const, marginBottom: '36px', fontSize: '13.5px' },
  muhuratTh: {
    background: '#8B1A1A', color: '#F5C842',
    fontFamily: "'Yatra One', cursive", fontSize: '14px', padding: '9px 12px', textAlign: 'left' as const, fontWeight: 400,
  },
  muhuratTd: { padding: '8px 12px', borderBottom: '1px solid #e0cfa0', verticalAlign: 'top' as const },
  tatvaRow: { display: 'flex', flexWrap: 'wrap' as const, gap: '12px', justifyContent: 'center', marginBottom: '36px' },
  tatvaCard: {
    flex: '1 1 140px', maxWidth: '170px', textAlign: 'center' as const,
    padding: '14px 10px', border: '1.5px solid #d9c07a', borderRadius: '4px', background: '#F2E8C9',
  },
  footer: {
    textAlign: 'center' as const, padding: '20px', borderTop: '2px double #C8960C',
    marginTop: '20px', fontStyle: 'italic' as const, color: '#9a7a3a', fontSize: '13px',
  },
};

function parseStyleString(str: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!str) return result;
  str.split(';').forEach(pair => {
    const [k, ...v] = pair.split(':');
    if (k && v.length) {
      const key = k.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      result[key] = v.join(':').trim();
    }
  });
  return result;
}

function getTithiIdx(date: Date) {
  const ref = new Date(2026, 0, 1);
  const diff = Math.floor((date.getTime() - ref.getTime()) / 86400000);
  return ((diff + 5) % 30 + 30) % 30;
}

function getNakshatraIdx(date: Date) {
  const ref = new Date(2026, 0, 1);
  const diff = Math.floor((date.getTime() - ref.getTime()) / 86400000);
  return ((diff + 3) % 27 + 27) % 27;
}

function dateKey(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function isToday(y: number, m: number, d: number) {
  const today = new Date();
  return today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;
}

function getFontFamily(lang: string) {
  switch (lang) {
    case 'te': return "'Noto Sans Telugu','EB Garamond',serif";
    case 'ta': return "'Noto Sans Tamil','EB Garamond',serif";
    case 'hi': return "'Noto Sans Devanagari','EB Garamond',serif";
    default: return "'EB Garamond', serif";
  }
}

const PanchangViewer: React.FC = () => {
  const [currentLang, setCurrentLang] = useState('en');
  const [activeMonth, setActiveMonth] = useState(() => {
    const today = new Date();
    const nowIdx = MONTH_DATA.findIndex(m => m.year === today.getFullYear() && m.month === today.getMonth());
    return nowIdx >= 0 ? nowIdx : 0;
  });

  const L = T[currentLang];

  const handleSetLang = useCallback((lang: string) => {
    setCurrentLang(lang);
  }, []);

  // ── Calendar data ──
  const today = useMemo(() => new Date(), []);

  const calendarData = useMemo(() => {
    const { year, month } = MONTH_DATA[activeMonth];
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: Array<{
      day: number;
      dow: number;
      tithiIdx: number;
      nakshatraIdx: number;
      festival: string | undefined;
      isToday: boolean;
      isPurnima: boolean;
      isAmavasya: boolean;
    }> = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dow = date.getDay();
      const tIdx = getTithiIdx(date);
      const nIdx = getNakshatraIdx(date);
      const key = dateKey(year, month, d);
      const fest = L.festivals[key];
      days.push({
        day: d,
        dow,
        tithiIdx: tIdx,
        nakshatraIdx: nIdx,
        festival: fest,
        isToday: isToday(year, month, d),
        isPurnima: tIdx === 14,
        isAmavasya: tIdx === 29,
      });
    }

    return { firstDay, daysInMonth, days, year, month };
  }, [activeMonth, L]);

  const monthLabel = L.monthNames[activeMonth];
  const panchangLabel = L.panchangMonths[activeMonth];

  return (
    <div style={{ ...S.wrap, fontFamily: getFontFamily(currentLang) }}>
      <div style={S.inner}>
        {/* Language Switcher */}
        <div style={S.langBar}>
          {[
            { key: 'en', flag: '🇬🇧', label: 'English' },
            { key: 'hi', flag: '🇮🇳', label: 'हिंदी' },
            { key: 'te', flag: '🌺', label: 'తెలుగు' },
            { key: 'ta', flag: '🌸', label: 'தமிழ்' },
          ].map(lang => (
            <button
              key={lang.key}
              style={S.langBtn(currentLang === lang.key)}
              onClick={() => handleSetLang(lang.key)}
            >
              <span>{lang.flag}</span> {lang.label}
            </button>
          ))}
        </div>

        {/* Header */}
        <header style={S.header}>
          <div style={S.omSymbol}>ॐ</div>
          <h1
            style={S.h1}
            dangerouslySetInnerHTML={{ __html: L.headerTitle }}
          />
          <div style={S.subtitle}>{L.headerSubtitle}</div>
          <div style={S.yearBadge}>{L.headerBadge}</div>
        </header>

        {/* Info Bar */}
        <div style={S.infoBar}>            {L.infoPills.map(([k, v]) => (
              <div key={k} style={S.infoPill}>
                <strong style={{ display: 'block', fontSize: '11px', color: '#F2E8C9', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>{k}</strong>
                {v}
              </div>
            ))}
        </div>

        {/* Month Nav */}
        <div style={S.monthNav}>
          {MONTH_DATA.map((_, i) => (
            <button
              key={i}
              style={S.mnavBtn(i === activeMonth)}
              onClick={() => setActiveMonth(i)}
            >
              {L.monthNames[i]}
            </button>
          ))}
        </div>

        {/* Calendar */}
        <div style={{ marginBottom: '36px' }}>
          <div style={S.calHeader}>
            <div style={S.monthTitle}>
              {monthLabel}
              <span style={S.monthTitleSpan}>{panchangLabel}</span>
            </div>
            <div style={S.amanta}>{L.amantaLabel}</div>
          </div>

          {/* Day labels */}
          <div style={S.dayLabels}>
            {L.dayNames.map((d, i) => (
              <div key={i} style={{ ...S.dayLabel, ...(i === 0 ? { color: '#E8671A' } : {}) }}>{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div style={S.daysGrid}>
            {Array.from({ length: calendarData.firstDay }).map((_, i) => (
              <div key={`empty-${i}`} style={{ ...S.dayCell(''), background: '#f7eed8', opacity: 0.5 }} />
            ))}
            {calendarData.days.map((day) => {
              let extra = '';
              if (day.isToday) extra += 'outline:2px solid #E8671A; outline-offset:-2px; background:#fff9ec;';
              else if (day.festival) extra += 'background:linear-gradient(135deg,#fffbea,#fff5d6);';
              else if (day.isAmavasya) extra += 'background:#f0ecfa;';
              else if (day.isPurnima) extra += 'background:linear-gradient(135deg,#f0faff,#e8f4ff);';
              else if (day.dow === 0) extra += 'background:#fff8f3;';
              return (
                <div key={day.day} style={S.dayCell(extra)}>
                  {day.isPurnima && <span style={S.lunarIcon}>🌕</span>}
                  {day.isAmavasya && <span style={S.lunarIcon}>🌑</span>}
                  <div style={{ fontSize: '17px', fontWeight: 600, color: day.dow === 0 ? '#E8671A' : '#1A0A00', fontFamily: "'EB Garamond', serif", lineHeight: 1 }}>
                    {day.day}
                  </div>
                  <div style={{ fontSize: '10px', color: '#8B1A1A', fontStyle: 'italic', marginTop: '2px', lineHeight: 1.2 }}>
                    {L.tithis[day.tithiIdx]}
                  </div>
                  <div style={{ fontSize: '9.5px', color: '#1B4F72', marginTop: '1px', lineHeight: 1.2 }}>
                    {L.nakshatras[day.nakshatraIdx]}
                  </div>
                  {day.festival && (
                    <div style={S.festivalLabel}>{day.festival}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '28px', justifyContent: 'center' }}>
          {L.legend.map(([bg, label], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#4A2800' }}>
              <div style={{
                width: '16px', height: '16px', borderRadius: '2px',
                border: '1px solid #c8a44a', background: bg,
                ...(label === 'Today' ? { outline: '2px solid #E8671A' } : {}),
              }} />
              {' '}{label}
            </div>
          ))}
        </div>

        {/* Pancha Anga */}
        <h2 style={S.sectionTitle}>{L.secPancha}</h2>
        <div style={S.tatvaRow}>
          {L.tatva.map(([icon, name, desc], i) => (
            <div key={i} style={S.tatvaCard}>
              <div style={{ fontSize: '30px', marginBottom: '6px' }}>{icon}</div>
              <h4 style={{ fontFamily: "'Tiro Devanagari Sanskrit', serif", fontSize: '16px', color: '#8B1A1A' }}>{name}</h4>
              <p style={{ fontSize: '12px', color: '#666', marginTop: '3px' }}>{desc}</p>
            </div>
          ))}
        </div>

        {/* Rashi */}
        <h2 style={S.sectionTitle}>{L.secRashi}</h2>
        <div style={S.rashiGrid}>
          {L.rashis.map(([sym, name, en, lord, dates], i) => (
            <div key={i} style={S.rashiCard}>
              <h3 style={{ fontFamily: "'Yatra One', cursive", fontSize: '15px', color: '#8B1A1A', marginBottom: '2px' }}>
                {sym} {name}
              </h3>
              <div style={{ fontSize: '11.5px', color: '#888', fontStyle: 'italic' }}>{en}</div>
              <div style={{ fontSize: '12px', color: '#1B4F72', marginTop: '4px' }}>🪐 {lord}</div>
              <div style={{ fontSize: '11.5px', color: '#555', marginTop: '2px' }}>📅 {dates}</div>
            </div>
          ))}
        </div>

        {/* Muhurat */}
        <h2 style={S.sectionTitle}>{L.secMuhurat}</h2>
        <table style={S.muhuratTable}>
          <thead>
            <tr>
              {L.muhuratHead.map((h, i) => (
                <th key={i} style={S.muhuratTh}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {L.muhurats.map((row, i) => (
              <tr key={i} style={i % 2 === 1 ? { background: '#F2E8C9' } : {}}>
                <td style={{ ...S.muhuratTd, fontWeight: 600, color: '#6B0F1A' }}>{row[0]}</td>
                <td style={S.muhuratTd}>{row[1]}</td>
                <td style={S.muhuratTd}>{row[2]}</td>
                <td style={{ ...S.muhuratTd, color: '#a00', fontSize: '12px' }}>{row[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        <footer
          style={S.footer}
          dangerouslySetInnerHTML={{ __html: L.footer }}
        />
      </div>
    </div>
  );
};

export default PanchangViewer;
