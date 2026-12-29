import { SEVA_CATEGORIES as LEGACY_SHRINES, type LalithaSeva, type SevaFrequency } from './data';

export const shortCategory = (c: string) => c.replace(/\s*\(.*\)\s*$/, '');
export const teluguOf = (c: string) => c.match(/\((.*)\)\s*$/)?.[1] ?? '';
export const titleCase = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b\w/g, m => m.toUpperCase()) : s);
export const sevaKey = (s: LalithaSeva) => `${s.category}::${s.name}`;

/** A seva (and plan) picked on the Sevas page, waiting for the booking form on the home page to pick it up. */
export const PENDING_SEVA_KEY = 'lp-pending-seva';
export type PendingSeva = { key: string; type?: SevaFrequency };
export const setPendingSeva = (p: PendingSeva) => { try { sessionStorage.setItem(PENDING_SEVA_KEY, JSON.stringify(p)); } catch { /* private mode */ } };
export const peekPendingSeva = (): PendingSeva | null => {
  try { const v = sessionStorage.getItem(PENDING_SEVA_KEY); return v ? JSON.parse(v) as PendingSeva : null; } catch { return null; }
};
export const clearPendingSeva = () => { try { sessionStorage.removeItem(PENDING_SEVA_KEY); } catch { /* ignore */ } };

/** What kind of offering a seva is, for the "browse by type" filter. */
export type SevaKind = 'abhishekam' | 'pooja' | 'archana' | 'homam' | 'kalyanam' | 'anna' | 'other';
export const KIND_META: { kind: SevaKind; label: string; te: string }[] = [
  { kind: 'abhishekam', label: 'Abhishekam', te: 'అభిషేకం' },
  { kind: 'pooja', label: 'Pooja & Vratam', te: 'పూజ' },
  { kind: 'archana', label: 'Archana', te: 'అర్చన' },
  { kind: 'homam', label: 'Homam', te: 'హోమం' },
  { kind: 'kalyanam', label: 'Kalyanam', te: 'కళ్యాణం' },
  { kind: 'anna', label: 'Anna Prasadam & Gowseva', te: 'అన్నప్రసాదం · గోసేవ' },
  { kind: 'other', label: 'Other Sevas', te: 'ఇతర సేవలు' },
];
export const sevaKind = (s: LalithaSeva): SevaKind => {
  const x = splitSeva(s);
  if (!x.god) return /anna prasada|goseva/i.test(s.category) ? 'anna' : 'other';
  if (x.seva === 'Abhishekam') return 'abhishekam';
  if (x.seva === 'Archana') return 'archana';
  if (x.seva === 'Homam' || x.seva === 'Homam Participation' || x.seva === 'Homam Individual') return 'homam';
  if (x.seva === 'Kalyanam') return 'kalyanam';
  return 'pooja'; // Pooja, Vastra Samarpana / Alankarana, Vratam, Maala, Shasti…
};

/** Kinds grouped under the plain "Sevas" card on the home page. */
export const OTHER_KINDS: SevaKind[] = ['archana', 'kalyanam', 'anna', 'other'];

// ── Category → God → Seva selection ─────────────────────────────────────────
// The catalog stores one row per offering ("Sri Shiva Abhishekam"). The booking form splits each
// name into the deity and the kind of seva, so devotees pick Category → God → Seva.
/** The standard seva choices, shown for every God (those not offered for a God are disabled). */
export const GOD_SEVAS = ['Archana', 'Pooja', 'Abhishekam', 'Vastra Samarpana', 'Abharana', 'Vastra Alankarana'] as const;

const KIND_RE = /\s*(Vastra Alankarana|Vastra Samarpana(?:\s+Seva)?|Abh?aa?rana(?:\s+Seva)?|Archana|Pooja|Abhishekam|Abhisekam|Kalyanam|Homam Participation|Homam Individual|Homam|Vratam|Parayanam|Vitarana Seva|Seva|Grasam|Appala Maala|Vada Maala|Maala)(\s+Total)?\s*$/i;

/** Seva types that are pooja-style offerings; everything else (Homam, Kalyanam, Vratam, Anna Prasadam, Go Seva…) is listed separately. */
export const POOJA_KINDS: readonly string[] = GOD_SEVAS;
export const isPoojaKind = (kind: string) => POOJA_KINDS.includes(kind);
export const KIND_GROUPS = [
  { label: 'Poojas & Abhishekam', test: (k: string) => isPoojaKind(k) },
  { label: 'Other sevas', test: (k: string) => !isPoojaKind(k) },
] as const;

// Rows whose name is a ritual rather than a deity (exact name → [God, seva]).
const GOD_OVERRIDE: Record<string, [string, string]> = {
  'Kumkuma Pooja': ['Sri Lalitha Kameswari', 'Pooja'],
  'Vastra Alankarana': ['Sri Lalitha Kameswari', 'Vastra Alankarana'],
  'వస్త్రాలంకరణ': ['Sri Lalitha Kameswari', 'Vastra Alankarana'],
  'Abhishekam': ['Sri Lalitha Kameswari', 'Abhishekam'],
  'Navavarana Archana': ['Sri Lalitha Kameswari', 'Archana'],
  'Sreechakra Navavarana Archana': ['Sri Lalitha Kameswari', 'Archana'],
  'Vastra Samarpana Seva': ['Sri Lalitha Kameswari', 'Vastra Samarpana'],
  'Vastra Samarpana Seva (Mani Dweepam)': ['Sri Lalitha Kameswari', 'Vastra Samarpana'],
  'Lalitha Kameswara Kalyanam': ['Sri Lalitha Kameswari', 'Kalyanam'],
  'Dhanurmasa Pooja': ['Dhanurmasam', 'Dhanurmasa Pooja'],
  'Anna Prasada Vitarana Seva': ['Anna Prasadam', 'Anna Prasada Vitarana'],
  'Anna Prasada Vitarana': ['Anna Prasadam', 'Anna Prasada Vitarana'],
  'అన్న ప్రసాద వితరణ': ['Anna Prasadam', 'Anna Prasada Vitarana'],
  'సాయంత్రం ప్రసాదం': ['Anna Prasadam', 'Evening Prasadam'],
  'Evening Prasadam': ['Anna Prasadam', 'Evening Prasadam'],
  'BALA BHOGAM': ['Anna Prasadam', 'Bala Bhogam'],
  'Bala Bhogam': ['Anna Prasadam', 'Bala Bhogam'],
  'Akshara Abhyasam': ['Sri Saraswathi Devi', 'Akshara Abhyasam'],
  'Subramanya Shasti': ['Sri Subramanya Swamy', 'Shasti'],
  'మేధా దక్షిణా మూర్తి అభిషేకం': ['Dakshinamurthy Swamy', 'Abhishekam'],
  'AKSHARABHYASAM': ['Sri Saraswathi Devi', 'Akshara Abhyasam'],
  'Subramnaya Shasti': ['Sri Subramanya Swamy', 'Shasti'],
  'Go Pooja': ['Go Mata', 'Pooja'],
  'Go Grasam': ['Go Mata', 'Grasam'],
  'Sahasra Deepalankarana Seva': ['Sahasra Deepam', 'Deepalankarana Seva'],
};

// Spelling variants → one display name. Keys are lower-case with any leading "Sri / Sree" removed.
const GOD_ALIAS: Record<string, string> = {
  'lalithambika': 'Sri Lalitha Kameswari', 'lalitha kameswari': 'Sri Lalitha Kameswari', 'lalitha kameswara': 'Sri Lalitha Kameswari', 'lalithambica': 'Sri Lalitha Kameswari', 'lalitha devi': 'Sri Lalitha Kameswari', 'sreechakra navavarana': 'Sri Lalitha Kameswari', 'chakra': 'Sri Lalitha Kameswari',
  'siva': 'Sri Shiva', 'shiva': 'Sri Shiva',
  'ganapathi': 'Sri Ganapathi',
  'anjaneya swamy': 'Sri Anjaneya Swamy',
  'lakshmi narasimha swamy': 'Sri Lakshmi Narasimha Swamy',
  'venkateswara swamy': 'Sri Venkateswara Swamy',
  'padmavathi ammavari': 'Sri Padmavathi Devi', 'padmavathi devi': 'Sri Padmavathi Devi',
  'alavelu manga ammavari': 'Sri Alavelu Manga Ammavari',
  'sita rama swamy': 'Sri Sita Rama Swamy', 'seetha rama swamy': 'Sri Sita Rama Swamy',
  'rama sameta satyanarayana swamy': 'Sri Rama Sameta Satyanarayana Swamy', 'rama satyanaryana swamy': 'Sri Rama Sameta Satyanarayana Swamy',
  'satyanarayana swamy': 'Sri Rama Sameta Satyanarayana Swamy', 'rama satyanarayana swamy': 'Sri Rama Sameta Satyanarayana Swamy',
  'sai baba': 'Shiridi Sai Baba', 'shiridi sai baba': 'Shiridi Sai Baba',
  'ayappa swamy': 'Ayyappa Swamy', 'ayyappa swamy': 'Ayyappa Swamy',
  'subramanya swamy': 'Sri Subramanya Swamy', 'subramanyeswara swamy': 'Sri Subramanya Swamy', 'subrahmanyeswara swamy': 'Sri Subramanya Swamy', 'subramnaya': 'Sri Subramanya Swamy',
  'katyayani devi': 'Katyayani Devi', 'katyayani ammavari': 'Katyayani Devi',
  'vaarahi devi': 'Vaarahi Devi', 'vaarahi ammavari': 'Vaarahi Devi',
  'pratyangira ammavari': 'Pratyangira Devi', 'pratyangira bhadra kali': 'Pratyangira Devi',
  'raja syamala devi': 'Raja Syamala Devi', 'raja syamala': 'Raja Syamala Devi', 'rajyshyamla': 'Raja Syamala Devi',
  'saraswathi': 'Sri Saraswathi Devi',
  'lakshmi devi': 'Sri Lakshmi Devi',
  'navagraha': 'Navagraha', 'nava grahalu': 'Navagraha',
  'veda dakshinamurthy swamy': 'Dakshinamurthy Swamy', 'dakshina murthy maharaj': 'Dakshinamurthy Swamy', 'medha dakshinamurthy': 'Dakshinamurthy Swamy',
  'kali - kaala bhairava': 'Kali Kaala Bhairava', 'kali kaala bhairava': 'Kali Kaala Bhairava', 'kali kala bhairava': 'Kali Kaala Bhairava',
  'naga devathalu': 'Naga Devathalu', 'nagadevathalu': 'Naga Devathalu',
  'sri chakram': 'Sri Chakram', 'srichakram': 'Sri Chakram', 'chakram': 'Sri Chakram',
  'goda ranganatha swamy': 'Sri Goda Ranganatha Swamy',
  'venkateswara swamy - padmavathi devi': 'Sri Venkateswara & Padmavathi Devi',
};

const titleCase_ = (t: string) => t.toLowerCase().replace(/(^|[\s(-])([a-z])/g, (_, a: string, c: string) => a + c.toUpperCase());
/** One display name for a God: fixes letter case and merges spelling variants. */
export const canonGod = (raw: string) => {
  const key = raw.replace(/^(sri|sree|shri)\.?\s+/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
  return GOD_ALIAS[key] ?? titleCase_(key);
};

export type SevaSplit = { god: string; seva: string };
/** Offerings that are not worship of a particular deity: they have no God. */
const NON_DEITY = new Set(['Anna Prasadam', 'Go Mata', 'Sahasra Deepam', 'Dhanurmasam']);
export function splitSeva(s: LalithaSeva): SevaSplit {
  const base = splitSevaByName(s);
  const god = s.god?.trim();
  if (god) return { god, seva: base.seva };
  return NON_DEITY.has(base.god) ? { god: '', seva: base.seva } : base;
}

/** Title-cases ALL-CAPS names for display ("BALA BHOGAM" → "Bala Bhogam"); mixed-case names are left alone. */
export const tidyName = (n: string) => (/[A-Z]/.test(n) && !/[a-z]/.test(n) ? titleCase_(n) : n);
export const tidyCategory = (c: string) => tidyName(shortCategory(c));

function splitSevaByName(s: LalithaSeva): SevaSplit {
  const o = GOD_OVERRIDE[s.name];
  if (o) return { god: o[0], seva: o[1] };
  const m = s.name.replace(/\s*\([^)]*\)\s*$/, '').match(KIND_RE);
  const seva = !m ? 'Seva'
    : /^abhisekam$/i.test(m[1]) ? 'Abhishekam'
      : /^abh?aa?rana/i.test(m[1]) ? 'Abharana'
        : /^vastra samarpana/i.test(m[1]) ? 'Vastra Samarpana'
          : titleCase_(m[1]);
  const raw = (m ? s.name.slice(0, m.index) : s.name).trim() || s.name;
  return { god: canonGod(raw), seva };
}

const kindRank = (k: string) => { const i = (GOD_SEVAS as readonly string[]).indexOf(k); return i >= 0 ? i : 100; };

// ── Categories ──────────────────────────────────────────────────────────────
/** Category → Seva → God / Goddess / Guru. The shrine level is gone; a seva's optional sub-category can name where it is held. */
export const SEVA_GROUPS = [
  'Poojas & Abhishekams', 'Gurus', 'Homams', 'Kalyanams & Vratams', 'Anna Prasadam', 'Go Seva', 'Special Sevas',
] as const;
export type SevaGroup = (typeof SEVA_GROUPS)[number];

/** Works a category out from the old shrine + seva name (used for catalog rows that still carry a shrine name). */
export function deriveCategory(s: LalithaSeva): SevaGroup {
  if (/^guruvulu/i.test(s.category) || s.category === 'Gurus') return 'Gurus';
  if (/goseva|^go seva/i.test(s.category)) return 'Go Seva';
  if (/anna prasada/i.test(s.category)) return 'Anna Prasadam';
  const k = splitSeva(s).seva;
  if (isPoojaKind(k)) return 'Poojas & Abhishekams';
  if (k === 'Homam' || k === 'Homam Participation' || k === 'Homam Individual') return 'Homams';
  if (k === 'Kalyanam' || k === 'Vratam') return 'Kalyanams & Vratams';
  return 'Special Sevas';
}
/** The seva's category: the stored category, or (for rows that still carry an old shrine name) worked out from the name. */
export const sevaGroup = (s: LalithaSeva): string => {
  if ((SEVA_GROUPS as readonly string[]).includes(s.category)) return s.category;
  if (!s.category.trim() || (LEGACY_SHRINES as readonly string[]).includes(s.category)) return deriveCategory(s);
  return s.category.trim(); // a category the admin created
};
/** Categories present in the catalog: the standard ones in order, then any the admin added. */
export const groupsIn = (sevas: LalithaSeva[]): string[] => {
  const present = new Set(sevas.map(sevaGroup));
  return [...SEVA_GROUPS.filter(g => present.has(g)), ...[...present].filter(g => !(SEVA_GROUPS as readonly string[]).includes(g)).sort()];
};
/** Categories with no deity to choose (nothing under God / Goddess / Guru). */
export const NO_GOD_GROUPS: readonly string[] = ['Anna Prasadam', 'Go Seva'];
/** What the third dropdown is called for a category. */
export const godLabel = (group: string) => (group === 'Gurus' ? 'Guru' : 'God / Goddess');

const inGroup = (s: LalithaSeva, group: string) => group === 'all' || group === '' || sevaGroup(s) === group;

/** Seva types offered in a category: the standard ones first, then the rest A–Z. */
export function kindsIn(sevas: LalithaSeva[], group: string): string[] {
  const out = new Set<string>();
  sevas.forEach(s => { if (inGroup(s, group)) out.add(splitSeva(s).seva); });
  return [...out].sort((a, b) => kindRank(a) - kindRank(b) || a.localeCompare(b));
}

/** God / Goddess / Guru list for a seva type in a category (A–Z). */
export function godsFor(sevas: LalithaSeva[], group: string, kind: string): string[] {
  const out = new Set<string>();
  sevas.forEach(s => {
    if (!inGroup(s, group)) return;
    const x = splitSeva(s);
    if ((kind === '' || kind === 'all' || x.seva === kind) && x.god) out.add(x.god);
  });
  return [...out].sort((a, b) => a.localeCompare(b));
}

/** The catalog rows for a seva type (and God, when it has one) in a category. */
export function itemsFor(sevas: LalithaSeva[], group: string, kind: string, god: string): LalithaSeva[] {
  return sevas.filter(s => {
    if (!inGroup(s, group)) return false;
    const x = splitSeva(s);
    return x.seva === kind && x.god === god;
  });
}

// ── Renaming a God or a seva type across the catalog ───────────────────────────
const TAIL_NOTE = /\s*\([^)]*\)\s*$/;

/** Rewrites the God part of a seva name ("Durgha Devi Archana" → "Durga Devi Archana"). */
export function renameGodInName(name: string, from: string, to: string): string {
  const i = name.toLowerCase().indexOf(from.toLowerCase());
  if (i >= 0) return name.slice(0, i) + to + name.slice(i + from.length);
  // The name may spell the God differently from its display form (aliases, "Sri", letter case).
  const core = name.replace(TAIL_NOTE, '');
  const m = core.match(KIND_RE);
  const raw = (m ? core.slice(0, m.index) : core).trim();
  if (raw && canonGod(raw) === from) return name.replace(raw, to);
  return name;
}

/** Rewrites the seva-type ending of a name ("Durga Devi Pooja" → "Durga Devi Archana"); null if the name has none. */
export function renameKindInName(name: string, to: string): string | null {
  const tail = name.match(TAIL_NOTE)?.[0] ?? '';
  const core = name.slice(0, name.length - tail.length);
  const m = core.match(KIND_RE);
  if (!m || m.index === undefined) return null;
  const lead = core.slice(0, m.index).trimEnd();
  return [lead, `${to}${m[2] ?? ''}`].filter(Boolean).join(' ') + tail;
}
