// Sri Lalitha Peetam (Kurthalam Sri Lalitha Peetam) — content, seva catalog and API types.
// DEFAULT_SEVAS mirrors the temple's seva list and is seeded into D1 by
// migrations/0002_seed_sevas.sql. The site reads live prices from /api/sevas and only
// falls back to this list if the API is unreachable.

export type SevaFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export const FREQUENCIES: { key: SevaFrequency; label: string }[] = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

export interface LalithaSeva {
  id: number;
  category: string;
  name: string;
  daily_price: number | null;
  weekly_price: number | null;
  monthly_price: number | null;
  yearly_price: number | null;
  is_active?: boolean;
  sort_order?: number;
  /** Weekdays the seva is performed, 0 = Sunday … 6 = Saturday. Missing = every day. */
  available_days?: number[];
  /** Time slots this seva can be booked in. Empty = no slot choice. */
  slot_ids?: number[];
  /** Explicit God / Goddess mapping set by the admin; missing = worked out from the name. */
  god?: string | null;
  /** Optional sub-category within the category (admin-defined). */
  subcategory?: string | null;
  /** Weekday (0 = Sun) → price overriding the daily price on that day, e.g. { "5": 6000 } on Fridays. */
  day_prices?: Record<string, number> | null;
}

/** A Homam participation member: their gotra namam is chanted during the homam. */
export interface Participant { name: string; gotram: string | null }

export interface SevaSlot {
  id: number;
  time: string;          // 'HH:MM' 24h
  name: string;
  capacity: number;      // max bookings per date
  available_days: number[];
  is_active: boolean;
  sort_order?: number;
  seva_count?: number;   // admin list only
  seva_ids?: number[];   // admin list only: sevas offering this slot
}

export type SevaMode = 'offline' | 'online';
export const SEVA_MODE_LABEL: Record<SevaMode, string> = { offline: 'Temple visit', online: 'Online seva' };

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** "Every day", "Tuesday", "Mon, Wed, Fri" … */
export const daysLabel = (days?: number[]) => {
  const d = days?.length ? days : ALL_DAYS;
  if (d.length === 7) return 'Every day';
  if (d.length === 1) return WEEKDAY_LONG[d[0]];
  return d.map(x => WEEKDAY_SHORT[x]).join(', ');
};

/** '18:30' → '6:30 PM' */
export const fmtSlotTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export interface LalithaBooking {
  id: string;
  booking_ref: string;
  devotee_name: string;
  mobile: string;
  email: string | null;
  gotram: string | null;
  nakshatram: string | null;
  family_members: string | null;
  seva_id: number | null;
  seva_category: string;
  seva_name: string;
  seva_type: SevaFrequency;
  seva_dates: string[];
  unit_price: number;
  total_amount: number;
  payment_mode: string;
  upi_reference: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  admin_notes: string | null;
  created_at: string;
  updated_at?: string;
  /** Temple check-ins recorded by QR scan (admin API only). */
  slot_id?: number | null;
  slot_label?: string | null;
  /** offline = temple visit (footfall); online = performed on the devotee's behalf. */
  seva_mode?: SevaMode;
  visit_count?: number;
  last_visit_at?: string | null;
  /** Comma-separated YYYY-MM-DD days with a recorded visit (admin list). */
  visit_dates?: string | null;
  visits?: { visit_date: string; checked_in_by: string; checked_in_at: string }[];
  /** online = booked on the website; counter = issued at the temple counter. */
  source?: 'online' | 'counter';
  /** credit = admin issued the ticket and the payment is still due. */
  payment_status?: 'paid' | 'credit';
  /** Card slip / approval number for counter card payments. */
  payment_reference?: string | null;
  /** Running serial of a counter ticket (per seva, per day). Printed instead of a QR code. */
  ticket_no?: number | null;
  /** Prefix in force when the ticket was issued (Admin → Account → Ticket numbering). */
  ticket_prefix?: string | null;
  /** Staff username that issued a counter ticket. */
  created_by?: string | null;
  /** Aadhaar number (for payments > ₹2,000 as per government norms). */
  aadhaar_number?: string | null;
  /** PAN number (for payments > ₹2,000 as per government norms). */
  pan_number?: string | null;
  /** Residential address (for payments > ₹2,000 as per government norms). */
  address?: string | null;
  /** Homam participation members added at the participation price (per member, per date). */
  participants?: Participant[];
  participant_rate?: number | null;
  /** true = the total was set by an admin at the counter. */
  custom_amount?: boolean;
}

export type DonationPurpose = 'general' | 'anna_prasada' | 'goseva';
export const DONATION_PURPOSES: { key: DonationPurpose; label: string; te: string; note: string }[] = [
  { key: 'general', label: 'General Donation', te: 'సాధారణ విరాళం', note: 'For the upkeep of the Peetam, festivals and daily worship.' },
  { key: 'anna_prasada', label: 'Anna Prasada Seva', te: 'అన్న ప్రసాద సేవ', note: 'Feeds the devotees who come for darshan.' },
  { key: 'goseva', label: 'Goseva', te: 'గోసేవ', note: 'Care and fodder for the cows of the Goshala.' },
];
export const donationPurposeLabel = (k: string) => DONATION_PURPOSES.find(p => p.key === k)?.label ?? k;

export interface Donation {
  id: string;
  receipt_ref: string;
  receipt_no: number | null;
  purpose: DonationPurpose;
  donor_name: string;
  mobile: string | null;
  email: string | null;
  gotram: string | null;
  nakshatram: string | null;
  family_members: string | null;
  address: string | null;
  pan_number: string | null;
  aadhaar_number: string | null;
  amount: number;
  payment_mode: string;
  upi_reference: string | null;
  payment_reference: string | null;
  status: 'pending' | 'approved' | 'rejected';
  source: 'online' | 'counter';
  /** Anna Prasada: names announced during the prasadam on announce_date (priest slip printed). */
  announce: boolean;
  announce_date: string | null;
  notes: string | null;
  created_by: string | null;
  approved_by: string | null;
  created_at: string;
}

/** Monthly and yearly plans of a seva that has a daily price are charged per seva day:
 *  the devotee picks weekdays (all 7, or e.g. only Fridays) and pays the daily price for each date. */
export const isPerDayPlan = (seva: LalithaSeva, f: SevaFrequency | ''): boolean =>
  (f === 'monthly' || f === 'yearly') && seva.daily_price != null && Number(seva.daily_price) > 0
  // The plan itself must be offered (e.g. Bala Bhogam is daily only).
  && seva[`${f}_price` as const] != null;

/** Days in a full plan when the seva is done every day (used for the price shown on the plan card). */
export const PLAN_FULL_DAYS: Record<'monthly' | 'yearly', number> = { monthly: 30, yearly: 365 };

/** Price shown for a seva type: per-day plans show the every-day price (daily × 30 / × 365). */
export const priceFor = (seva: LalithaSeva, f: SevaFrequency): number | null => {
  if (isPerDayPlan(seva, f)) return Number(seva.daily_price) * PLAN_FULL_DAYS[f as 'monthly' | 'yearly'];
  const v = seva[`${f}_price` as const];
  return v == null ? null : Number(v);
};

/** Amount charged for each seva date: the daily price for per-day plans, else the period price. */
export const ratePerDate = (seva: LalithaSeva, f: SevaFrequency): number | null =>
  isPerDayPlan(seva, f) ? Number(seva.daily_price) : priceFor(seva, f);

const weekdayOfISO = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
/** Price for one seva date, with weekday prices (e.g. Fridays) for daily and per-day plans. */
export const rateOn = (seva: LalithaSeva, f: SevaFrequency, date: string): number => {
  const base = ratePerDate(seva, f) ?? 0;
  if (f !== 'daily' && !isPerDayPlan(seva, f)) return base;
  return Number(seva.day_prices?.[String(weekdayOfISO(date))] ?? base);
};
/** Total for the chosen dates (matches the server). */
export const amountFor = (seva: LalithaSeva, f: SevaFrequency, dates: string[]) =>
  Math.round(dates.reduce((sum, d) => sum + rateOn(seva, f, d), 0) * 100) / 100;
/** "Fri ₹6,000" notes for the weekday prices of a seva. */
export const dayPriceNote = (seva: LalithaSeva) =>
  Object.entries(seva.day_prices ?? {}).map(([d, p]) => `${WEEKDAY_LONG[Number(d)]}s ${formatINR(p)}`).join(', ');

// ── Homams and Kalyanams ─────────────────────────────────────────────────────
export const isHomam = (s: Pick<LalithaSeva, 'name'>) => /homam(\s+participation)?\s*$/i.test(s.name.trim());
export const isParticipation = (s: Pick<LalithaSeva, 'name'>) => /homam\s+participation\s*$/i.test(s.name.trim());
export const isKalyanam = (s: Pick<LalithaSeva, 'name'>) => /kalyan/i.test(s.name);
/** The seva whose price each participation member pays: the participation seva itself, or "<Homam> Participation". */
export const participationSevaFor = (sevas: LalithaSeva[], s: LalithaSeva) =>
  isParticipation(s) ? s : sevas.find(x => x.is_active !== false && x.name.trim().toLowerCase() === `${s.name.trim()} participation`.toLowerCase()) ?? null;
/** Price per participation member per seva date (same rule as the server). */
export const participantRate = (sevas: LalithaSeva[], s: LalithaSeva, f: SevaFrequency): number | null => {
  if (!isHomam(s)) return null;
  const p = participationSevaFor(sevas, s);
  if (!p) return null;
  const r = p.daily_price ?? p[`${f}_price` as const] ?? p.monthly_price ?? p.yearly_price ?? p.weekly_price;
  return r != null && Number(r) > 0 ? Number(r) : null;
};
export const participantsText = (list?: Participant[] | null) =>
  (list ?? []).map(p => (p.gotram ? `${p.name} (${p.gotram})` : p.name)).join(', ');

export const TEMPLE = {
  name: 'Sri Lalitha Peetam',
  teluguName: 'శ్రీ లలితా పీఠము',
  // Receipt header, as on the temple's printed receipt book.
  fullName: 'Courtallam Sri Siddheswari Peeta Mahasamsthan',
  teluguFullName: 'కుర్తాళం శ్రీ సిద్ధేశ్వరీ పీఠమహాసంస్థాన్',
  branchName: 'Sri Lalitha Peetam, Visakhapatnam-16',
  branchTeluguName: 'శ్రీ లలితాపీఠము, విశాఖపట్నం-16',
  presidingDeity: 'Sri Lalitha Tripura Sundari',
  state: 'Andhra Pradesh',
  // Location (homepage map + footer). The plus code pins the exact spot on Google Maps.
  addressLines: ['Lalitha Nagar', 'Visakhapatnam, Andhra Pradesh 530016'],
  plusCode: 'P8J2+8R5',
  mapsUrl: 'https://maps.app.goo.gl/wiVSbNtcLRA6XxYW9',
  timings: [
    { label: 'Morning', value: '6:00 AM – 12:00 PM' },
    { label: 'Evening', value: '4:00 PM – 8:00 PM' },
  ],
  phonePe: '9866134343',
  phone: '0891-2751100',
  // HDFC SmartHub Vyapar merchant UPI (TID 68257606). The booking form and Admin → Counter
  // build their QR codes from this, with the exact amount filled in.
  upiId: 'Vyapar.170059507409@hdfcbank',
  quote: 'శ్రీ మాతా శరణం మమ',
  calendarUrl: 'https://srilalithapeetam.gt.tc/Sri_Lalitha-Peetham-Calendar-2026-v4.pdf',
  tourUrl: 'https://azbsasreelalithapeetham.z7.web.core.windows.net/lalitha_peetham/offline.html?m=2083787190427193344#/',
};

export const TEMPLE_NEWS = [
  'Special Homam every Friday',
  'Lalitha Sahasranama Parayanam daily',
  'Pournami Special Puja',
];

export const UPCOMING_EVENTS = ['Chandi Homam', 'Navaratri Mahotsavam', 'Guru Purnima Utsavam'];

/** Deities (దేవతలు) worshipped at the Peetam. */
export const DEITIES: { name: string; telugu: string; note: string }[] = [
  { name: 'Sri Lalitha Devi', telugu: 'శ్రీ లలితా దేవి', note: 'Presiding deity — Sri Lalitha Tripura Sundari, worshipped with Sri Chakra Navavarana Archana and Kumkuma Pooja.' },
  { name: 'Lord Shiva', telugu: 'శివుడు', note: 'Sri Kameswara — daily Abhishekam and the annual Lalitha Kameswara Kalyanam.' },
  { name: 'Lord Venkateswara', telugu: 'శ్రీ వేంకటేశ్వర స్వామి', note: 'Worshipped in the Vaikuntam shrine with Sri Padmavathi Devi; Abhishekam and Kalyanam.' },
  { name: 'Sri Lakshmi Narasimha', telugu: 'శ్రీ లక్ష్మీ నరసింహ', note: 'Weekly Abhishekam and annual Kalyanam in the Vaikuntam shrine.' },
  { name: 'Sri Anjaneya Swamy', telugu: 'శ్రీ ఆంజనేయ స్వామి', note: 'Tuesday Vada Maala and Appala Maala offerings.' },
  { name: 'Sri Durga Devi', telugu: 'శ్రీ దుర్గా దేవి', note: 'Archana in the Mani Dweepam shrine; Durga & Chandi Homam.' },
  { name: 'Sri Lakshmi Devi', telugu: 'శ్రీ లక్ష్మీ దేవి', note: 'Archana in the Mani Dweepam shrine.' },
  { name: 'Sri Saraswathi Devi', telugu: 'శ్రీ సరస్వతి దేవి', note: 'Nitya Pooja; Aksharabhyasam for children.' },
  { name: 'Sri Parvathi Devi', telugu: 'శ్రీ పార్వతి దేవి', note: 'Gowri Puja and Kunkumarchana.' },
  { name: 'Sri Ayyappa Swamy', telugu: 'శ్రీ అయ్యప్ప స్వామి', note: 'Weekly Abhishekam in the Guruvulu shrine.' },
  { name: 'Sri Saibaba', telugu: 'శ్రీ సాయిబాబా', note: 'Nitya Abhishekam and Shiridi Sai Baba Pooja.' },
];

/** Shrines inside the Peetam, as named in the seva categories. */
export const SHRINES = [
  { name: 'Mani Dweepam', telugu: 'మణిద్వీపం', note: 'The abode of the Divine Mother — Durga, Lakshmi, Gayatri, Bala Tripura Sundari, Raja Syamala, Vaarahi, Katyayani and Annapurna Devi.' },
  { name: 'Vaikuntam', telugu: 'వైకుంఠం', note: 'Sri Venkateswara Swamy with Sri Padmavathi Devi, Sri Lakshmi Narasimha Swamy and Sri Satyanarayana Swamy.' },
  { name: 'Guruvulu', telugu: 'గురువులు', note: 'The Guru lineage — Mouna Swamy, Sri Sivachidananda Bharathi Swamy, Dattatreya, Dakshinamurthy, Adi Sankaracharya and Agastya Maha Muni.' },
  { name: 'Samsthanam', telugu: 'సంస్థానం', note: 'Sri Seetha Rama Swamy and Sri Sai Baba.' },
];

export const POOJA_LIST = [
  'Abhishekam (అభిషేకం)', 'Aksharabhyasam (అక్షరాభ్యాసం)', 'Archana (అర్చన)', 'Annaprasana (అన్నప్రాసన)',
  'Kalyanotsavam', 'Kunkumarchana', 'Navagraha Puja', 'Sahasranamarchana', 'Satyanarayana Puja',
  'Srichakra Puja', 'Astha Lakshmi Puja', 'Gowri Puja', 'Sri Venkateswara Abhishekam',
];

export const HOMAM_LIST = [
  'Ayush Homam', 'Durga & Chandi Homam', 'Navagraha Homam', 'Mrutyunjaya Homam', 'Pancha Suktha Homam',
  'Pasupatastra Rudra Homam', 'Pratyangira Homam', 'Sri Durga Suktha Homam', 'Sri Suktha Homam',
  'Tri Suktha Homam', 'Sudarsana Homam', 'Medha Suktha Homam',
  'Ashtamukha Gandabherunda Lakshmi Narasimha Homam',
];

export const PUJA_ITEMS = [
  'Turmeric (Pasupu)', 'Kumkum', 'Coconut', 'Betel Leaves', 'Flowers / Garland', 'Fruits', 'Camphor',
  'Incense Sticks', 'Ghee / Oil Lamp', 'Rice / Akshatalu', 'Dry Fruits', 'New Cloth / Vastram',
];

export const NAKSHATRAS = [
  'Aswini (అశ్విని)', 'Bharani (భరణి)', 'Krittika (కృత్తిక)', 'Rohini (రోహిణి)', 'Mrigashira (మృగశిర)',
  'Ardra (ఆర్ద్ర)', 'Punarvasu (పునర్వసు)', 'Pushya (పుష్యమి)', 'Ashlesha (ఆశ్లేష)', 'Magha (మఖ)',
  'Purva Phalguni (పూర్వ ఫల్గుని)', 'Uttara Phalguni (ఉత్తర ఫల్గుని)', 'Hasta (హస్త)', 'Chitra (చిత్త)',
  'Swati (స్వాతి)', 'Vishakha (విశాఖ)', 'Anuradha (అనూరాధ)', 'Jyeshta (జ్యేష్ఠ)', 'Moola (మూల)',
  'Purva Ashadha (పూర్వాషాఢ)', 'Uttara Ashadha (ఉత్తరాషాఢ)', 'Shravana (శ్రవణం)', 'Dhanishta (ధనిష్ఠ)',
  'Shatabhisha (శతభిషం)', 'Purva Bhadrapada (పూర్వ భాద్రపద)', 'Uttara Bhadrapada (ఉత్తర భాద్రపద)', 'Revati (రేవతి)',
];

export const SEVA_CATEGORIES = [
  'SRI LALITHAMBICA (శ్రీ లలితాంబికా)',
  'Mani Dweepam (మణిద్వీపం)',
  'NITYA ABHISHEKAMULU (నిత్య అభిషేకములు)',
  'Nitya Poojalu (నిత్యపూజలు)',
  'GURUVULU (గురువులు)',
  'VYKUNTAM (వైకుంఠం)',
  'Samsthanam (సంస్థానం)',
  'Homams (హోమాలు)',
  'TUESDAY POOJALU (మంగళవారం పూజలు)',
  'THURSDAY POOJALU (గురువారం పూజలు)',
  'Sahasra & Special (సహస్ర & స్పెషల్)',
  'Anna Prasada (అన్న ప్రసాద)',
  'Goseva (గోసేవ)',
];

const [LAL, MANI, NAB, NP, GURU, VYK, SAM, HOM, TUE, THU, SAH, ANNA, GO] = SEVA_CATEGORIES;

// [category, name, daily, weekly, monthly, yearly]
type Row = [string, string, number | null, number | null, number | null, number | null];
const ROWS: Row[] = [
  [LAL, 'Kumkuma Pooja', 30, null, 150, 1250],
  [LAL, 'Abhishekam', 30, null, 150, 1250],
  [LAL, 'Navavarana Archana', 30, null, 150, 1250],
  [LAL, 'Siva Abhishekam', 50, null, null, null],
  [LAL, 'Lalitha Kameswara Kalyanam', null, null, null, 1500],
  [LAL, 'Vastra Samarpana Seva', 20, null, null, null],
  [MANI, 'Sreechakra Navavarana Archana', null, null, 600, null],
  [MANI, 'Siva Abhishekam', 50, null, null, null],
  [MANI, 'Durga Devi Archana', 50, null, null, null],
  [MANI, 'Ganapathi Pooja', 50, null, null, null],
  [MANI, 'Ganapathi Abhishekam', 150, null, null, null],
  [MANI, 'Raja Syamala Devi Archana', 150, null, null, null],
  [MANI, 'Gayatri Devi Archana', 50, null, null, null],
  [MANI, 'Vaarahi Devi Archana', null, 100, null, null],
  [MANI, 'Bala Tripura Sundari Devi Archana', 50, null, null, null],
  [MANI, 'Katyayani Devi Archana', null, 50, null, null],
  [MANI, 'Katyayani Devi Vratam', null, 700, null, null],
  [MANI, 'Lakshmi Devi Archana', 50, null, null, null],
  [MANI, 'Annapurna Devi Archana', 50, null, null, null],
  [MANI, 'Vastra Samarpana Seva (Mani Dweepam)', 20, null, null, null],
  [NAB, 'Sri Ganapathi Abhishekam', 50, null, null, null],
  [NAB, 'Sri Lakshmi Narasimha Swamy Abhishekam', 50, null, null, null],
  [NAB, 'Sri Lalitha Kameswari Abhishekam', 50, null, null, null],
  [NAB, 'Sri Navagraha Abhishekam', 50, null, null, null],
  [NAB, 'Sri Padmavathi Ammavari Abhishekam', 50, null, null, null],
  [NAB, 'Sri Shiva Abhishekam', 50, null, null, null],
  [NAB, 'Sri Venkateswara Swamy Abhishekam', 50, null, null, null],
  [NAB, 'Sri Sita Rama Swamy Abhishekam', 50, null, null, null],
  [NAB, 'Sai Baba Abhishekam', 50, null, null, null],
  [NP, 'Sri Lalitha Kameswari Pooja', 30, 210, 900, 10950],
  [NP, 'Sri Ganapathi Pooja', 30, 210, 900, 10950],
  [NP, 'Sri Anjaneya Swamy Pooja', 30, null, null, null],
  [NP, 'Sri Lakshmi Narasimha Swamy Pooja', 30, null, null, null],
  [NP, 'Sri Saraswathi Pooja', 30, null, null, null],
  [NP, 'Sri Satyanarayana Swamy Pooja', 30, null, null, null],
  [NP, 'Sri Shiridi Sai Baba Pooja', 30, null, null, null],
  [NP, 'Sri Shiva Pooja', 30, null, null, null],
  [GURU, 'Dakshina Murthy Maharaj Abhishekam', null, 50, null, null],
  [GURU, 'Anjaneya Swamy Abhishekam', null, null, 150, null],
  [GURU, 'Subramanyeswara Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Radha Krishna Abhishekam', null, 50, null, null],
  [GURU, 'Mouna Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Sree Sivachidananda Bharathi Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Dattatreya Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Hayagriva Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Jagannadha Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Ayyappa Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Agastya Maha Muni Abhishekam', null, 50, null, null],
  [GURU, 'Avyaktananda Maharaj Abhishekam', null, 50, null, null],
  [GURU, 'Adi Sankaracharya Swamy Abhishekam', null, 50, null, null],
  [GURU, 'Nava Grahalu Abhishekam', null, 50, null, null],
  [GURU, 'Sri Seetha Rama Swamy Kalyanam', null, null, null, 1500],
  [GURU, 'Subrahmanyeswara Swamy Kalyanam', null, null, null, 1500],
  [VYK, 'Sri Venkateswara Swamy Abhishekam', null, 50, null, null],
  [VYK, 'Sri Padmavathi Devi Abhishekam', null, 50, null, null],
  [VYK, 'Sri Lakshmi Narasimha Swamy Abhishekam', null, 50, null, null],
  [VYK, 'Sri Rama sameta Satyanarayana Swamy Abhishekam', null, 50, null, null],
  [VYK, 'Sri Venkateswara Swamy - Padmavathi Devi Kalyanam', null, null, null, 1500],
  [VYK, 'Sri Lakshmi Narasimha Swamy Kalyanam', null, null, null, 1500],
  [VYK, 'Sri Satyanarayana Swamy Vratam', null, null, null, 500],
  [SAM, 'Sai Baba Abhishekam', 50, null, null, null],
  [SAM, 'Seetha Rama Swamy Abhishekam', 50, null, null, null],
  [HOM, 'Lalitha Devi Homam', null, null, 6000, null],
  [HOM, 'Pratyangira Bhadra Kali Homam', null, null, 6000, null],
  [HOM, 'Kali - Kaala Bhairava Homam', null, null, 6000, null],
  [HOM, 'Raja Syamala Homam', null, null, 7500, null],
  [HOM, 'Vaarahi Devi Homam', null, null, 7500, null],
  [HOM, 'Ganapathi Homam', null, null, 6000, null],
  [HOM, 'Rudra Homam', null, null, 1000, null],
  [HOM, 'Chandi Homam', null, null, 7000, null],
  [HOM, 'Sudarshana Homam', null, null, 6000, null],
  [HOM, 'Purascharana Homam', null, null, 1000, null],
  [TUE, 'Sri Anjaneya Swamy Appala Maala', null, 500, null, null],
  [TUE, 'Sri Anjaneya Swamy Vada Maala', null, 500, null, null],
  [TUE, 'Sri Katyayani Ammavari Pooja', null, 50, null, null],
  [TUE, 'Sri Pratyangira Ammavari Abhishekam', null, 50, null, null],
  [TUE, 'Sri Subramanya Swamy Abhishekam', null, 50, null, null],
  [TUE, 'Sri Vaarahi Ammavari Pooja', null, 50, null, null],
  [THU, 'Sri Veda Dakshinamurthy Swamy Abhishekam', null, 50, 250, 2600],
  [SAH, 'Sahasra Deepalankarana Seva', null, null, null, 1500],
  [ANNA, 'Anna Prasada Vitarana Seva', 100, null, null, null],
  [GO, 'Go Pooja', 300, null, null, null],
  [GO, 'Go Grasam', 100, null, null, null],
  // Added later: kept at the end because ids follow the row order.
  // Homam participation (gotra namam chanted), per member per day
  [HOM, 'Lalitha Devi Homam Participation', 1000, null, null, null],
  [HOM, 'Pratyangira Bhadra Kali Homam Participation', 1000, null, null, null],
  [HOM, 'Kali - Kaala Bhairava Homam Participation', 1000, null, null, null],
  [HOM, 'Raja Syamala Homam Participation', 1500, null, null, null],
  [HOM, 'Vaarahi Devi Homam Participation', 1250, null, null, null],
  [HOM, 'Ganapathi Homam Participation', 600, null, null, null],
  [HOM, 'Chandi Homam Participation', 1000, null, null, null],
  [HOM, 'Sudarshana Homam Participation', 1000, null, null, null],
  // Homam performed for one family alone
  [HOM, 'Lalitha Devi Homam Individual', null, null, 7000, null],
  [HOM, 'Pratyangira Bhadra Kali Homam Individual', null, null, 7000, null],
  [HOM, 'Kali - Kaala Bhairava Homam Individual', null, null, 7000, null],
  [HOM, 'Raja Syamala Homam Individual', null, null, 30000, null],
  [HOM, 'Vaarahi Devi Homam Individual', null, null, 32000, null],
  [HOM, 'Chandi Homam Individual', null, null, 25000, null],
  [HOM, 'Ashtamukha Gandabherunda Lakshmi Narasimha Homam', null, null, 7000, null],
  [HOM, 'Ashtamukha Gandabherunda Lakshmi Narasimha Homam Participation', 1000, null, null, null],
  [SAH, 'Chandi Parayanam', 100, null, null, null],
];

export const DEFAULT_SEVAS: LalithaSeva[] = ROWS.map(([category, name, d, w, m, y], i) => ({
  id: i + 1,
  category,
  name,
  daily_price: d,
  weekly_price: w,
  // Monthly / yearly plans of a daily seva are priced from the daily amount (see isPerDayPlan).
  monthly_price: d != null ? d * 30 : m,
  yearly_price: d != null ? d * 365 : y,
  is_active: true,
  sort_order: i + 1,
}));

export const formatINR = (n: number) =>
  `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/** UPI payments above this need Aadhaar/PAN and address (cash, card and credit do not). */
export const KYC_THRESHOLD = 2000;

// ── Devotee titles ───────────────────────────────────────────────────────────
// Saved as part of devotee_name ("Smt Lakshmi"), so slips, the priest list and saved-devotee
// lookups carry it without a database change. splitTitle() reads it back for the forms.
export const NAME_TITLES = [
  { key: 'Sri', te: 'శ్రీ' },
  { key: 'Smt', te: 'శ్రీమతి' },
  { key: 'Kumari', te: 'కుమారి' },
] as const;
export type NameTitle = (typeof NAME_TITLES)[number]['key'] | '';

const TITLE_RE = /^(sri|shri|smt|srimathi|srimati|kumari|kum)\.?\s+/i;

export function splitTitle(full: string): { title: NameTitle; name: string } {
  const s = full.trim();
  const m = s.match(TITLE_RE);
  if (!m) return { title: '', name: s };
  const t = m[1].toLowerCase();
  const title: NameTitle = t === 'smt' || t.startsWith('srimat') ? 'Smt' : t.startsWith('kum') ? 'Kumari' : 'Sri';
  return { title, name: s.slice(m[0].length).trim() };
}

export const withTitle = (title: NameTitle, name: string) => [title, name.trim()].filter(Boolean).join(' ');

/** Full one-line address, e.g. for the map query and the footer. */
export const TEMPLE_ADDRESS = `${TEMPLE.addressLines.join(', ')}`;
const MAP_QUERY = encodeURIComponent(`${TEMPLE.plusCode}, ${TEMPLE_ADDRESS}`);
/** Keyless Google Maps embed and a directions link to the same pin. */
export const MAP_EMBED_URL = `https://www.google.com/maps?q=${MAP_QUERY}&z=17&output=embed`;
export const MAP_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`;
