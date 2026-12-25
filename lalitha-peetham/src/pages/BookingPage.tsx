import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Helmet,
} from 'react-helmet-async';
import {
  motion,
  AnimatePresence,
} from 'motion/react';
import {
  Ticket,
  CalendarDays,
  Flower2,
  Landmark,
  CheckCircle2,
  FileDown,
  Loader2,
  AlertCircle,
  X,
  Plus,
  Phone,
  IndianRupee,
  Download,
  QrCode,
  Smartphone,
  Globe,
  ArrowRight,
  ArrowLeft,
  User,
  HeartHandshake,
  Check,
  Pencil,
  View,
  Trash2,
} from 'lucide-react';
import QRCode from 'qrcode';
import {
  api,
  ApiError,
} from '../api';
import {
  NAKSHATRAS,
  DEFAULT_SEVAS,
  FREQUENCIES,
  priceFor,
  ratePerDate,
  isPerDayPlan,
  formatINR,
  daysLabel,
  KYC_THRESHOLD,
  amountFor,
  dayPriceNote,
  isHomam,
  isParticipation,
  isKalyanam,
  participantRate,
  participantsText,
  type Participant,
  type SevaMode,
  type LalithaSeva,
  type SevaFrequency,
} from '../data';
import ammavaruImg from '../assets/lalitha-ammavaru.jpg';
import {
  downloadBookingSlip,
  type SlipData,
} from '../slip';
import SlipPrintButton from '../components/SlipPrintButton';
import CounterSevaPicker from '../components/CounterSevaPicker';
import TitlePicker from '../components/TitlePicker';
import ParticipantsEditor from '../components/ParticipantsEditor';
import SavedDevoteeEditor from '../components/SavedDevoteeEditor';
import QrExpand from '../components/QrExpand';
import {
  splitTitle,
  withTitle,
  type NameTitle,
} from '../data';
import Phrase from '../components/Phrase';
import {
  smoothScrollTo,
} from '../smoothScroll';
import {
  usePaymentSettings,
  upiPayLink,
} from '../paymentSettings';
import MultiDateCalendar from '../components/MultiDateCalendar';
import PeriodPicker from '../components/PeriodPicker';
import SlotPicker from '../components/SlotPicker';
import {
  isPeriodType,
  periodLabel,
  periodDates,
  planDates,
  planDayOptions,
  type PeriodType,
} from '../periods';


import SiteHeaderV2 from '../components/SiteHeaderV2';
import {
  SiteFooter,
} from './HomePage';
import {
  sevaKey,
  shortCategory,
  titleCase,
  peekPendingSeva,
  clearPendingSeva,
  splitSeva,
  tidyCategory,
  tidyName,
} from '../sevaUtils';
import {
  navigateTo,
} from '../nav';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fades + lifts its children in the first time they scroll into view. */
function Reveal({ children, delay = 0, className = '', y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

const scrollToId = (id: string) => smoothScrollTo(id);

const inputCls = 'w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-ink text-sm shadow-sm focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10 transition placeholder-stone-400 disabled:bg-stone-50 disabled:text-stone-400';
const labelCls = 'block font-ui text-[10px] tracking-[0.15em] uppercase text-stone-600 mb-1.5 font-semibold';
const selectCls = `${inputCls} lp-select appearance-none cursor-pointer pr-9`;
const cardCls = 'rounded-3xl bg-white border border-stone-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(120,53,15,0.12)]';

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });


const SectionHeading = ({ eyebrow, title, icon, sub, center }: { eyebrow: React.ReactNode; title: React.ReactNode; icon: React.ReactNode; sub?: string; center?: boolean }) => (
  <Reveal className={`mb-10 ${center ? 'text-center mx-auto max-w-2xl' : ''}`}>
    <div className={`inline-flex items-center gap-2 rounded-full bg-sacred-red/8 text-sacred-red px-3.5 py-1.5 mb-4 ${center ? '' : ''}`}>
      {icon}
      <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase">{eyebrow}</p>
    </div>
    <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-ink">{title}</h2>
    {sub && <p className="mt-3 text-stone-600 leading-relaxed">{sub}</p>}
  </Reveal>
);

const IconBadge = ({ children, tone = 'red' }: { children: React.ReactNode; tone?: 'red' | 'gold' }) => (
  <span className={`w-11 h-11 shrink-0 grid place-items-center rounded-2xl ${tone === 'red' ? 'bg-sacred-red/10 text-sacred-red' : 'bg-spiritual-gold/15 text-[#8a6d12]'}`}>
    {children}
  </span>
);

type FormState = {
  /** Sri / Smt / Kumari, saved in front of the name. */
  title: NameTitle;
  devotee_name: string;
  mobile: string;
  gotram: string;
  nakshatram: string;
  family_members: string;
  category: string;
  sevaKey: string;
  seva_type: SevaFrequency | '';
  dates: string[];
  upi_reference: string;
  /** KYC fields for payments > ₹2,000 */
  aadhaar_number: string;
  pan_number: string;
  address: string;
};

const EMPTY_FORM: FormState = {
  title: '', devotee_name: '', mobile: '', gotram: '', nakshatram: '', family_members: '',
  category: '', sevaKey: '', seva_type: '', dates: [], upi_reference: '',
  aadhaar_number: '', pan_number: '', address: '',
};


const BOOKING_STEPS = [
  { label: 'Mobile', hint: 'Your phone number', icon: Phone },
  { label: 'Devotee', hint: 'Who the seva is for', icon: User },
  { label: 'Seva', hint: 'Seva, type & dates', icon: HeartHandshake },
  { label: 'Review & Pay', hint: 'Pay by UPI & confirm', icon: IndianRupee },
] as const;

interface SavedDevotee {
  devotee_name: string;
  gotram: string | null;
  nakshatram: string | null;
  family_members: string | null;
}

/** Progress bar for the booking wizard. Completed steps are clickable to go back. */
function Stepper({ step, onJump }: { step: number; onJump: (i: number) => void }) {
  return (
    <ol className="flex items-start mb-8">
      {BOOKING_STEPS.map((s, i) => {
        const done = i < step;
        const active = i === step;
        const Icon = s.icon;
        return (
          <li key={s.label} className="flex-1 flex items-start last:flex-none">
            <button
              type="button"
              disabled={!done}
              onClick={() => onJump(i)}
              aria-current={active ? 'step' : undefined}
              className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left disabled:cursor-default group"
            >
              <span className={`w-11 h-11 shrink-0 grid place-items-center rounded-full border-2 transition-colors ${
                active ? 'bg-sacred-red border-sacred-red text-white shadow-lg shadow-sacred-red/25'
                  : done ? 'bg-emerald-600 border-emerald-600 text-white group-hover:bg-emerald-700'
                    : 'bg-white border-stone-300 text-stone-400'
              }`}>
                {done ? <Check size={18} strokeWidth={3} /> : <Icon size={18} />}
              </span>
              <span>
                <span className="block font-ui text-[9px] font-semibold tracking-[0.2em] uppercase text-stone-400">Step {i + 1}</span>
                <span className={`block text-sm font-semibold ${active ? 'text-sacred-red' : done ? 'text-ink' : 'text-stone-400'}`}>{s.label}</span>
                <span className="hidden md:block text-xs text-stone-500">{s.hint}</span>
              </span>
            </button>
            {i < BOOKING_STEPS.length - 1 && (
              <span className="flex-1 h-0.5 mt-[21px] mx-2 sm:mx-4 rounded-full bg-stone-200 overflow-hidden" aria-hidden>
                <span className={`block h-full bg-emerald-600 transition-all duration-500 ${done ? 'w-full' : 'w-0'}`} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function BookingPage() {
  const [sevas, setSevas] = useState<LalithaSeva[]>(DEFAULT_SEVAS);
  const [fromDb, setFromDb] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{ ref: string; total: number; seva: string; slip: SlipData } | null>(null);
  const [slipBusy, setSlipBusy] = useState(false);

  // Saved devotees for quick selection
  const [savedDevotees, setSavedDevotees] = useState<SavedDevotee[]>([]);
  const [loadingDevotees, setLoadingDevotees] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [showNewDevoteeForm, setShowNewDevoteeForm] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.get<{ sevas: LalithaSeva[] }>('/api/sevas')
      .then(({ sevas: list }) => {
        if (cancelled || list.length === 0) return;
        setSevas(list);
        setFromDb(true);
      })
      .catch(() => { /* keep built-in catalog for display */ });
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => {
    const seen: string[] = [];
    sevas.forEach(s => { if (!seen.includes(s.category)) seen.push(s.category); });
    return seen;
  }, [sevas]);

  const selectedSeva = useMemo(() => sevas.find(s => sevaKey(s) === form.sevaKey) ?? null, [sevas, form.sevaKey]);
  const availableTypes = useMemo(
    () => (selectedSeva ? FREQUENCIES.filter(f => priceFor(selectedSeva, f.key) != null) : []),
    [selectedSeva],
  );
  // Per date: the daily price for monthly / yearly per-day plans, else the period price.
  const unitPrice = selectedSeva && form.seva_type ? ratePerDate(selectedSeva, form.seva_type) ?? 0 : 0;
  const perDay = !!selectedSeva && isPerDayPlan(selectedSeva, form.seva_type);
  // Seva amount (weekday prices, e.g. Fridays, included) + homam participation members.
  const baseAmount = selectedSeva && form.seva_type ? amountFor(selectedSeva, form.seva_type, form.dates) : 0;
  const [membersOn, setMembersOn] = useState(false);
  const [members, setMembers] = useState<Participant[]>([]);
  const memberRate = selectedSeva && form.seva_type ? participantRate(sevas, selectedSeva, form.seva_type) : null;
  const namedMembers = membersOn && memberRate != null
    ? members.filter(m => m.name.trim()).map(m => ({ name: m.name.trim(), gotram: m.gotram?.trim() || null }))
    : [];
  const membersAmount = (memberRate ?? 0) * namedMembers.length * form.dates.length;
  const total = Math.round((baseAmount + membersAmount) * 100) / 100;
  const kalyanam = !!selectedSeva && isKalyanam(selectedSeva);

  // UPI deep link with the exact amount; encoded into the QR code below.
  // The UPI ID comes from Admin → Account → Payment QR.
  const payment = usePaymentSettings();
  const upiLink = useMemo(
    () => (total > 0 ? upiPayLink(payment, total, `Seva ${selectedSeva?.name ?? ''}`) : ''),
    [total, selectedSeva, payment],
  );

  const [qrDataUrl, setQrDataUrl] = useState('');
  useEffect(() => {
    if (!upiLink) { setQrDataUrl(''); return; }
    let cancelled = false;
    QRCode.toDataURL(upiLink, { margin: 1, width: 352, errorCorrectionLevel: 'M' })
      .then(url => { if (!cancelled) setQrDataUrl(url); })
      .catch(() => { if (!cancelled) setQrDataUrl(''); });
    return () => { cancelled = true; };
  }, [upiLink]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm(f => ({ ...f, [key]: value }));

  // Seva type drives the date picker: daily → calendar, weekly/monthly/yearly → count + start date.
  const [period, setPeriod] = useState({ start: '', count: 1 });
  // Weekdays of a monthly / yearly per-day plan (0 = Sun); all the seva's days by default.
  const [planDays, setPlanDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  /** Dates paid for: period starts, or every chosen weekday for a per-day plan. */
  const datesFor = (s: LalithaSeva | null, t: PeriodType, p: { start: string; count: number }, days: number[]) =>
    s && isPerDayPlan(s, t) ? planDates(p.start, p.count, t, days) : periodDates(p.start, p.count, t);
  const [slot, setSlot] = useState<{ id: number; label: string } | null>(null);
  // Main choice: visit the temple in person, or have the priests perform it online (no visit, no slot).
  const [mode, setMode] = useState<SevaMode>('offline');
  const sevaHasSlots = mode === 'offline' && !!selectedSeva?.slot_ids?.length;
  const chooseType = (t: SevaFrequency, seva: LalithaSeva | null = selectedSeva) => {
    const p = { start: todayISO(), count: 1 };
    const days = planDayOptions(seva?.available_days);
    setPeriod(p);
    setPlanDays(days);
    setSlot(null);
    setForm(f => ({ ...f, seva_type: t, dates: isPeriodType(t) ? datesFor(seva ?? null, t, p, days) : [] }));
  };
  const changePeriod = (p: { start: string; count: number }) => {
    setPeriod(p);
    setForm(f => ({ ...f, dates: isPeriodType(f.seva_type) ? datesFor(selectedSeva, f.seva_type, p, planDays) : f.dates }));
  };
  const changePlanDays = (days: number[]) => {
    setPlanDays(days);
    setForm(f => ({ ...f, dates: isPeriodType(f.seva_type) ? datesFor(selectedSeva, f.seva_type, period, days) : f.dates }));
  };
  /** Picks a seva; its type is chosen automatically only when the seva has a single type. */
  const pickSeva = (s: LalithaSeva | undefined, key: string, category?: string) => {
    setSlot(null);
    setMembersOn(false);
    setMembers([]);
    setForm(f => ({ ...f, ...(category ? { category } : {}), sevaKey: key, seva_type: '', dates: [] }));
    const types = s ? FREQUENCIES.filter(f => priceFor(s, f.key) != null) : [];
    if (types.length === 1) chooseType(types[0].key, s ?? null);
  };

  // A seva chosen on the Sevas page: fill it into the form, then bring the form into view.
  const pendingDone = useRef(false);
  useEffect(() => {
    if (pendingDone.current) return;
    const pending = peekPendingSeva();
    if (!pending) { pendingDone.current = true; return; }
    const seva = sevas.find(x => sevaKey(x) === pending.key);
    if (!seva) return;
    pendingDone.current = true;
    clearPendingSeva();
    pickSeva(seva, pending.key, seva.category);
    if (pending.type && priceFor(seva, pending.type) != null) chooseType(pending.type, seva);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sevas]);

  const removeDate = (d: string) => setForm(f => ({ ...f, dates: f.dates.filter(x => x !== d) }));

  // Look up saved devotees by mobile number
  const lookupDevotees = async () => {
    const mobile = form.mobile.replace(/\D/g, '').slice(-10);
    if (mobile.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoadingDevotees(true);
    setError('');
    try {
      const res = await api.get<{ devotees: SavedDevotee[] }>(`/api/devotees?mobile=${mobile}`);
      setSavedDevotees(res.devotees || []);
      setMobileVerified(true);
      if (res.devotees && res.devotees.length > 0) {
        setShowNewDevoteeForm(false);
      } else {
        setShowNewDevoteeForm(true);
      }
      setStep(1); // Move to devotee selection step
    } catch {
      // No saved devotees, proceed with new form
      setSavedDevotees([]);
      setMobileVerified(true);
      setShowNewDevoteeForm(true);
      setStep(1);
    } finally {
      setLoadingDevotees(false);
    }
  };

  const selectDevotee = (d: SavedDevotee) => {
    const { title, name } = splitTitle(d.devotee_name);
    setForm(f => ({
      ...f,
      title,
      devotee_name: name,
      gotram: d.gotram || '',
      nakshatram: d.nakshatram || '',
      family_members: d.family_members || '',
    }));
    setShowNewDevoteeForm(false);
    setStep(2); // Move to seva step
  };

  // Devotee removes a saved profile from the quick list (bookings stay; it returns if booked again).
  const [confirmRemove, setConfirmRemove] = useState('');
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');
  // Devotee edits / renames a saved profile in place.
  const [editingName, setEditingName] = useState('');
  const replaceSaved = (list: SavedDevotee[], u: SavedDevotee, oldName: string) => {
    const at = list.findIndex(x => x.devotee_name === oldName);
    const rest = list.filter(x => x.devotee_name !== oldName && x.devotee_name.toLowerCase() !== u.devotee_name.toLowerCase());
    rest.splice(Math.max(0, Math.min(at, rest.length)), 0, u);
    return rest;
  };
  const removeDevotee = async (d: SavedDevotee) => {
    setRemoving(true);
    setRemoveError('');
    try {
      await api.post('/api/devotees/hide', { mobile: form.mobile.replace(/\D/g, '').slice(-10), devotee_name: d.devotee_name });
      const rest = savedDevotees.filter(x => x.devotee_name !== d.devotee_name);
      setSavedDevotees(rest);
      setConfirmRemove('');
      if (rest.length === 0) setShowNewDevoteeForm(true);
    } catch (e) {
      setRemoveError(e instanceof ApiError ? e.message : 'Could not remove. Please try again.');
    } finally {
      setRemoving(false);
    }
  };

  const startNewDevotee = () => {
    setForm(f => ({ ...f, title: '', devotee_name: '', gotram: '', nakshatram: '', family_members: '' }));
    setShowNewDevoteeForm(true);
  };

  // ── Wizard ──
  const [step, setStep] = useState(0);
  const lastStep = BOOKING_STEPS.length - 1;

  /** Returns the first problem with the given step's fields, or '' when it is complete. */
  // Number of active slots the API reported for this seva (0 = no slot choice needed).
  const [slotCount, setSlotCount] = useState(0);
  const stepError = (i: number, dates = form.dates): string => {
    if (i === 0) {
      const mobile = form.mobile.replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(mobile.slice(-10)) || mobile.length < 10) return 'Please enter a valid 10-digit mobile number.';
    }
    if (i === 1) {
      if (!form.devotee_name.trim()) return 'Please enter the devotee name.';
    }
    if (i === 2) {
      if (!selectedSeva) return 'Please choose a seva.';
      if (!form.seva_type || unitPrice <= 0) return 'Please choose a seva type.';
      if (dates.length === 0) return 'Please add at least one seva date.';
      if (sevaHasSlots && slotCount > 0 && !slot) return 'Please choose a time slot.';
      if (kalyanam && !form.gotram.trim()) return "Please enter the participant's gotram. The gotra namam is chanted during the Kalyanam.";
      if (membersOn && memberRate != null && namedMembers.length === 0) return 'Enter the name of each participation member, or untick "Add homam participation members".';
    }
    if (i === 3) {
      if (form.upi_reference.trim().length < 6) return 'Please enter the UPI transaction / UTR number after paying.';
      // KYC validation for payments > ₹2,000
      if (total > KYC_THRESHOLD) {
        const hasAadhaar = form.aadhaar_number.replace(/\s/g, '').length === 12;
        const hasPan = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(form.pan_number);
        if (!hasAadhaar && !hasPan) return 'Please enter your Aadhaar or PAN number (required for payments above ₹2,000).';
        if (form.address.trim().length < 10) return 'Please enter your residential address (required for payments above ₹2,000).';
      }
    }
    return '';
  };

  const goToStep = (i: number) => {
    setError('');
    setStep(i);
    scrollToId('book-seva');
  };

  const nextStep = () => {
    const dates = form.dates;
    // Step 0: Mobile verification - use lookupDevotees instead
    if (step === 0) {
      lookupDevotees();
      return;
    }
    const err = stepError(step, dates);
    if (err) return setError(err);
    goToStep(Math.min(step + 1, lastStep));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < lastStep) return nextStep();
    setError('');
    const mobile = form.mobile.replace(/\D/g, '');
    for (let i = 0; i <= lastStep; i++) {
      const err = stepError(i);
      if (err) { setStep(i); return setError(err); }
    }
    if (!selectedSeva) return;

    if (!fromDb) return setError('Online booking is temporarily unavailable. Please refresh the page or call the temple office.');

    setSubmitting(true);
    try {
      // KYC fields for payments > ₹2,000
      const needsKyc = total > KYC_THRESHOLD;
      const res = await api.post<{ booking_ref: string; total_amount: number; seva_name: string }>('/api/bookings', {
        devotee_name: withTitle(form.title, form.devotee_name),
        mobile: mobile.slice(-10),
        gotram: form.gotram.trim() || null,
        nakshatram: form.nakshatram || null,
        family_members: form.family_members.trim() || null,
        seva_id: selectedSeva.id,
        seva_type: form.seva_type,
        seva_dates: form.dates,
        upi_reference: form.upi_reference.trim(),
        slot_id: mode === 'offline' ? slot?.id ?? null : null,
        seva_mode: mode,
        participants: namedMembers,
        // KYC fields (government compliance)
        aadhaar_number: needsKyc ? form.aadhaar_number.replace(/\s/g, '') : null,
        pan_number: needsKyc ? form.pan_number : null,
        address: needsKyc ? form.address.trim() : null,
      });
      setConfirmed({
        ref: res.booking_ref,
        total: res.total_amount,
        seva: res.seva_name,
        slip: {
          booking_ref: res.booking_ref,
          status: 'pending',
          devotee_name: withTitle(form.title, form.devotee_name),
          mobile: mobile.slice(-10),
          gotram: form.gotram.trim() || null,
          nakshatram: form.nakshatram || null,
          family_members: form.family_members.trim() || null,
          seva_name: res.seva_name,
          category: selectedSeva.category,
          seva_type: form.seva_type,
          seva_dates: form.dates,
          slot_label: mode === 'offline' ? slot?.label ?? null : null,
          seva_mode: mode,
          participants: namedMembers,
          unit_price: unitPrice,
          total_amount: res.total_amount,
          created_at: new Date().toISOString(),
        },
      });
      setForm(EMPTY_FORM);
      setSlot(null);
      setMembersOn(false);
      setMembers([]);
      setMode('offline');
      setStep(0);
    } catch (e) {
      setError(e instanceof ApiError && e.status < 500
        ? e.message
        : 'We could not save your booking right now. Please try again, or call the temple office.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="top" className="relative bg-cream text-ink min-h-screen">
      <SiteHeaderV2 />
      <Helmet>
        <title>Book a Seva — Sri Lalitha Peetam</title>
        <meta name="description" content="Book a seva online at Sri Lalitha Peetam: enter your mobile number, choose the seva and dates, pay by UPI and confirm." />
      </Helmet>

      {/* ── Booking ─────────────────────────────────────────────────────── */}
      <section id="book-seva" className="scroll-mt-16 bg-gradient-to-b from-white to-cream border-t border-stone-200/70">
        <div className="max-w-5xl mx-auto px-4 pt-36 md:pt-40 pb-20 md:pb-24">
          <SectionHeading
            center
            eyebrow={<Phrase k="onlineSevaBooking" />}
            title={<Phrase k="bookASeva" />}
            icon={<Flower2 size={14} />}
            sub="Three short steps: tell us who the seva is for, choose the seva and dates, then pay by UPI and confirm."
          />

          {selectedSeva && !confirmed && (
            <div className="-mt-4 mb-8 mx-auto max-w-xl flex items-center gap-3 rounded-2xl border border-spiritual-gold/60 bg-gradient-to-r from-[#fff8e1] to-white px-4 py-3 shadow-sm">
              <span className="grid place-items-center w-9 h-9 shrink-0 rounded-xl bg-sacred-red text-white"><Check size={17} /></span>
              <p className="min-w-0 text-sm text-stone-700"><span className="block font-ui text-[9.5px] font-semibold tracking-[0.18em] uppercase text-[#8a6d12]">Selected seva</span><span className="block font-serif text-lg font-bold text-ink truncate">{selectedSeva.name}{form.seva_type && <span className="text-sacred-red"> · {FREQUENCIES.find(f => f.key === form.seva_type)?.label}</span>}</span></p>
            </div>
          )}

          <AnimatePresence mode="wait">
            {confirmed ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`${cardCls} rounded-[32px] p-8 sm:p-12 text-center`}
              >
                <span className="mx-auto mb-5 w-16 h-16 grid place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></span>
                <h3 className="font-serif text-3xl font-bold text-ink"><Phrase k="bookingReceived" /></h3>
                <p className="mt-3 text-stone-600 max-w-lg mx-auto">
                  Your booking for <span className="font-semibold text-ink">{confirmed.seva}</span> ({formatINR(confirmed.total)}) has been recorded.
                  The temple office will verify your UPI payment and confirm the seva.
                  {confirmed.slip.seva_mode === 'online'
                    ? ' The priests will perform it on your behalf on the chosen dates; you do not need to visit the temple.'
                    : ' Please bring the slip when you visit the temple.'}
                </p>
                <div className="mt-7 inline-block rounded-2xl bg-cream border border-spiritual-gold/40 px-6 py-4">
                  <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase text-stone-500">Booking reference</p>
                  <p className="font-mono text-2xl font-semibold text-sacred-red mt-1 select-all">{confirmed.ref}</p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => navigateTo(`/my-bookings?mobile=${encodeURIComponent(confirmed.slip.mobile)}&ref=${encodeURIComponent(confirmed.ref)}`)}
                    className="relative inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-white font-ui text-xs font-semibold tracking-[0.16em] uppercase bg-gradient-to-b from-[#b8342a] to-[#8a1f17] border border-spiritual-gold/70 shadow-[0_8px_20px_-8px_rgba(160,45,35,0.75),inset_0_1px_0_rgba(255,255,255,0.25)] hover:brightness-110 active:scale-[0.98] transition"
                  >
                    <Ticket size={16} className="text-[#f6dd8a]" /> View my booking <ArrowRight size={15} />
                  </button>
                </div>
                <p className="mt-3 text-xs text-stone-500">Download your slip and show its QR code at the temple counter.</p>
                <div className="mt-6 flex flex-wrap justify-center items-start gap-3">
                  <button
                    type="button"
                    disabled={slipBusy}
                    onClick={async () => {
                      setSlipBusy(true);
                      try { await downloadBookingSlip(confirmed.slip); } finally { setSlipBusy(false); }
                    }}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white font-ui text-xs font-semibold tracking-widest uppercase shadow-lg shadow-sacred-red/25"
                  >
                    {slipBusy ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />} Download booking slip (PDF)
                  </button>
                  <SlipPrintButton slip={confirmed.slip} label="Print slip"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-stone-300 bg-white hover:border-sacred-red/40 hover:text-sacred-red disabled:opacity-60 font-ui text-xs font-semibold tracking-widest uppercase" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(null);
                    setSavedDevotees([]);
                    setMobileVerified(false);
                    setShowNewDevoteeForm(false);
                  }}
                  className="mt-4 px-6 py-3 rounded-full border border-stone-300 bg-white hover:border-sacred-red/40 hover:text-sacred-red font-ui text-xs font-semibold tracking-widest uppercase"
                >
                  <Phrase k="bookAnotherSeva" />
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`${cardCls} rounded-[32px] p-5 sm:p-8`}
                noValidate
              >
                <Stepper step={step} onJump={goToStep} />
                <AnimatePresence mode="wait" initial={false}>
                {/* Step 0: Mobile Number */}
                {step === 0 && (
                <motion.fieldset key="step-0" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="border-t border-stone-100 pt-6">
                  <legend className="sr-only">Mobile number</legend>
                  <div className="flex items-center gap-3 mb-6">
                    <IconBadge><Phone size={19} /></IconBadge>
                    <div>
                      <p className="font-serif text-xl font-semibold text-ink">Enter your mobile number</p>
                      <p className="text-sm text-stone-500 mt-0.5">We'll check if you have previous bookings</p>
                    </div>
                  </div>
                  <div className="max-w-sm">
                    <label className={labelCls} htmlFor="lp-mobile">Mobile number *</label>
                    <input
                      id="lp-mobile"
                      type="tel"
                      inputMode="numeric"
                      className={inputCls}
                      value={form.mobile}
                      onChange={e => update('mobile', e.target.value)}
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                    />
                    <p className="mt-2 text-xs text-stone-400">Enter the same number you use for all seva bookings</p>
                  </div>
                </motion.fieldset>
                )}

                {/* Step 1: Devotee Selection / Details */}
                {step === 1 && (
                <motion.fieldset key="step-1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="border-t border-stone-100 pt-6">
                  <legend className="sr-only">Devotee details</legend>
                  <div className="flex items-center gap-3 mb-6">
                    <IconBadge><User size={19} /></IconBadge>
                    <div>
                      <p className="font-serif text-xl font-semibold text-ink">
                        {savedDevotees.length > 0 && !showNewDevoteeForm ? 'Select devotee' : 'Devotee details'}
                      </p>
                      <p className="text-sm text-stone-500 mt-0.5">
                        {savedDevotees.length > 0 && !showNewDevoteeForm
                          ? 'Choose from saved profiles or add new'
                          : 'Fill in the devotee information'}
                      </p>
                    </div>
                  </div>

                  {/* Saved devotees list */}
                  {savedDevotees.length > 0 && !showNewDevoteeForm && (
                    <div className="space-y-3 mb-5">
                      {savedDevotees.map(d => (
                        editingName === d.devotee_name ? (
                          <SavedDevoteeEditor key={d.devotee_name} devotee={d} mobile={form.mobile.replace(/\D/g, '').slice(-10)}
                            endpoint="/api/devotees/update" onCancel={() => setEditingName('')}
                            onSaved={(u, oldName) => { setSavedDevotees(list => replaceSaved(list, u, oldName)); setEditingName(''); }} />
                        ) : confirmRemove === d.devotee_name ? (
                          <div key={d.devotee_name} role="alertdialog" aria-label={`Remove ${d.devotee_name}?`}
                            className="p-4 rounded-2xl border border-red-200 bg-red-50/60 flex flex-wrap items-center gap-3">
                            <div className="flex-1 min-w-[12rem]">
                              <p className="font-semibold text-ink">Remove {d.devotee_name}?</p>
                              <p className="text-xs text-stone-500">Only removes it from this quick list. Your bookings are not affected.</p>
                            </div>
                            <button type="button" onClick={() => setConfirmRemove('')} disabled={removing}
                              className="px-4 py-2 rounded-full border border-stone-300 bg-white text-xs font-semibold text-stone-600">Cancel</button>
                            <button type="button" onClick={() => removeDevotee(d)} disabled={removing}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60">
                              {removing ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Remove
                            </button>
                          </div>
                        ) : (
                          <div key={d.devotee_name} className="relative group">
                            <button
                              type="button"
                              onClick={() => selectDevotee(d)}
                              className="w-full text-left p-4 pr-32 rounded-2xl border border-stone-200 bg-white hover:border-sacred-red/40 hover:bg-sacred-red/5 transition-all"
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-10 h-10 shrink-0 rounded-full bg-spiritual-gold/15 grid place-items-center text-[#8a6d12] font-serif text-lg font-bold">
                                  {splitTitle(d.devotee_name).name.charAt(0).toUpperCase()}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-ink group-hover:text-sacred-red transition-colors">{d.devotee_name}</p>
                                  <p className="text-xs text-stone-500 truncate">
                                    {[d.gotram, d.nakshatram].filter(Boolean).join(' · ') || 'No gotra/nakshatra saved'}
                                  </p>
                                </div>
                              </div>
                            </button>
                            <ArrowRight size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-300 group-hover:text-sacred-red transition-colors" />
                            <button type="button" onClick={() => { setConfirmRemove(''); setEditingName(d.devotee_name); }}
                              aria-label={`Edit saved devotee ${d.devotee_name}`} title="Edit details"
                              className="absolute right-20 top-1/2 -translate-y-1/2 p-2 rounded-full text-stone-400 hover:text-sacred-red hover:bg-sacred-red/10 transition-colors">
                              <Pencil size={16} />
                            </button>
                            <button type="button" onClick={() => { setRemoveError(''); setEditingName(''); setConfirmRemove(d.devotee_name); }}
                              aria-label={`Remove saved devotee ${d.devotee_name}`} title="Remove this saved devotee"
                              className="absolute right-11 top-1/2 -translate-y-1/2 p-2 rounded-full text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )
                      ))}
                      {removeError && <p role="alert" className="text-xs text-red-600 px-1">{removeError}</p>}
                      <button
                        type="button"
                        onClick={startNewDevotee}
                        className="w-full p-4 rounded-2xl border-2 border-dashed border-stone-200 hover:border-sacred-red/40 text-stone-500 hover:text-sacred-red transition-all flex items-center justify-center gap-2"
                      >
                        <Plus size={18} /> Add new devotee
                      </button>
                    </div>
                  )}

                  {/* New devotee form */}
                  {(showNewDevoteeForm || savedDevotees.length === 0) && (
                    <>
                      {savedDevotees.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowNewDevoteeForm(false)}
                          className="mb-4 text-sm text-sacred-red hover:underline flex items-center gap-1"
                        >
                          <ArrowLeft size={14} /> Back to saved devotees
                        </button>
                      )}
                      <div className="mb-4">
                        <p className={labelCls}>Title</p>
                        <TitlePicker value={form.title} onChange={t => update('title', t)} />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls} htmlFor="lp-name">Devotee name *</label>
                          <input id="lp-name" className={inputCls} value={form.devotee_name} onChange={e => update('devotee_name', e.target.value)} placeholder="Full name" autoComplete="name" />
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="lp-gotram">Gotram</label>
                          <input id="lp-gotram" className={inputCls} value={form.gotram} onChange={e => update('gotram', e.target.value)} placeholder="Gotram" />
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="lp-nak">Nakshatram</label>
                          <select id="lp-nak" className={selectCls} value={form.nakshatram} onChange={e => update('nakshatram', e.target.value)}>
                            <option value="">Select</option>
                            {NAKSHATRAS.map(n => <option key={n} value={n}>{n}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="lp-family">Family members</label>
                          <input id="lp-family" className={inputCls} value={form.family_members} onChange={e => update('family_members', e.target.value)} placeholder="Names, separated by commas" />
                        </div>
                      </div>
                    </>
                  )}
                </motion.fieldset>
                )}

                {/* Step 2: Seva */}
                {step === 2 && (
                <motion.fieldset key="step-2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="border-t border-stone-100 pt-6">
                  <legend className="sr-only">Seva details</legend>
                  <div className="flex items-center gap-3 mb-6">
                    <IconBadge tone="gold"><HeartHandshake size={19} /></IconBadge>
                    <div>
                      <p className="font-serif text-xl font-semibold text-ink">Seva details</p>
                    </div>
                  </div>
                  <div className="mb-6">
                    <span className={labelCls}>How will you take part? *</span>
                    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Seva mode">
                      {([
                        { key: 'offline' as const, title: 'Visit the temple', desc: 'Attend in person on your chosen dates. Pick a time slot if the seva has one.', Icon: Landmark },
                        { key: 'online' as const, title: 'Online seva', desc: 'Priests perform the seva and sankalpam in your name. No visit needed.', Icon: Globe },
                      ]).map(({ key, title, desc, Icon }) => {
                        const on = mode === key;
                        return (
                          <button key={key} type="button" role="radio" aria-checked={on}
                            onClick={() => { setMode(key); setSlot(null); }}
                            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${on ? 'border-sacred-red bg-sacred-red/5 ring-4 ring-sacred-red/10' : 'border-stone-200 bg-white hover:border-stone-300'}`}>
                            <span className={`w-10 h-10 shrink-0 grid place-items-center rounded-xl ${on ? 'bg-sacred-red text-white' : 'bg-cream text-stone-500'}`}><Icon size={18} /></span>
                            <span>
                              <span className={`block text-sm font-semibold ${on ? 'text-sacred-red' : 'text-ink'}`}>{title}</span>
                              <span className="block text-xs text-stone-500 mt-0.5 leading-relaxed">{desc}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <CounterSevaPicker variant="site" sevas={sevas} selected={selectedSeva}
                        onSelect={sv => pickSeva(sv ?? undefined, sv ? sevaKey(sv) : '')} />
                      {selectedSeva && <p className="mt-3 font-serif text-lg font-bold text-ink">{tidyName(selectedSeva.name)}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <span className={labelCls}>Seva type *</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(selectedSeva ? availableTypes : FREQUENCIES).map(f => {
                          const p = selectedSeva ? priceFor(selectedSeva, f.key) : null;
                          const active = form.seva_type === f.key;
                          return (
                            <button
                              key={f.key}
                              type="button"
                              disabled={!selectedSeva}
                              onClick={() => { if (form.seva_type !== f.key) chooseType(f.key); }}
                              aria-pressed={active}
                              className={`rounded-xl border px-4 py-3 text-left transition disabled:opacity-45 ${
                                active ? 'border-sacred-red bg-sacred-red/5 ring-4 ring-sacred-red/10' : 'border-stone-200 bg-white hover:border-stone-300'
                              }`}
                            >
                              <span className={`block text-sm font-medium ${active ? 'text-sacred-red' : 'text-ink'}`}>{f.label}</span>
                              <span className="block text-xs text-stone-500 tabular-nums mt-0.5">{p != null ? formatINR(p) : '—'}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {selectedSeva && form.seva_type ? (
                      <motion.div key={form.seva_type} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="sm:col-span-2">
                        {isPeriodType(form.seva_type) ? (
                          <>
                            <span className={labelCls}>
                              {periodLabel(form.seva_type)} seva period *{' '}
                              <span className="normal-case tracking-normal font-normal text-stone-400">(choose how long, and when it starts)</span>
                            </span>
                            <PeriodPicker type={form.seva_type} start={period.start || todayISO()} count={period.count}
                              min={todayISO()} unitPrice={unitPrice} amount={baseAmount} allowedDays={selectedSeva.available_days} onChange={changePeriod}
                              {...(perDay ? { days: planDays, onDaysChange: changePlanDays } : {})} />
                            {(selectedSeva.available_days?.length ?? 7) < 7 && (
                              <p className="mt-2 text-xs text-sacred-red">This seva is performed on {daysLabel(selectedSeva.available_days)}.</p>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="flex items-baseline justify-between gap-3 mb-1.5">
                              <span className={labelCls}>Seva dates * <span className="normal-case tracking-normal font-normal text-stone-400">(select every day the seva should be performed)</span></span>
                              {form.dates.length > 0 && (
                                <span className="shrink-0 rounded-full bg-sacred-red/10 text-sacred-red px-2.5 py-0.5 text-xs font-semibold tabular-nums">
                                  {form.dates.length} date{form.dates.length === 1 ? '' : 's'}{unitPrice > 0 ? ` · ${formatINR(baseAmount)}` : ''}
                                </span>
                              )}
                            </div>
                            <MultiDateCalendar value={form.dates} onChange={dates => setForm(f => ({ ...f, dates }))} min={todayISO()} allowedDays={selectedSeva.available_days} />
                            {form.dates.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {form.dates.map(d => (
                                  <span key={d} className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-spiritual-gold/15 border border-spiritual-gold/40 text-xs font-medium text-[#6b5410]">
                                    <CalendarDays size={12} /> {fmtDate(d)}
                                    <button type="button" onClick={() => removeDate(d)} aria-label={`Remove ${fmtDate(d)}`} className="p-0.5 rounded-full hover:bg-black/10">
                                      <X size={12} />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                        {sevaHasSlots && form.dates.length > 0 && (
                          <div className="mt-5">
                            <span className={labelCls}>Time slot * <span className="normal-case tracking-normal font-normal text-stone-400">(places left update live)</span></span>
                            <SlotPicker sevaId={selectedSeva.id} dates={form.dates} value={slot?.id ?? null} onChange={setSlot} onCount={setSlotCount} />
                          </div>
                        )}
                        {dayPriceNote(selectedSeva) && (form.seva_type === 'daily' || perDay) && (
                          <p className="mt-3 text-xs text-sacred-red">Price per day {formatINR(unitPrice)}; {dayPriceNote(selectedSeva)}.</p>
                        )}
                        {kalyanam && (
                          <div className="mt-5 rounded-2xl border border-spiritual-gold/50 bg-[#fffaf0] p-4">
                            <p className="text-sm font-semibold text-ink">Participant for the Kalyanam</p>
                            <p className="text-xs text-stone-500 mt-0.5 mb-3">The participant's name and gotra namam are chanted during the Kalyanam.</p>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <div>
                                <label className={labelCls} htmlFor="lp-k-name">Participant's name *</label>
                                <input id="lp-k-name" className={inputCls} value={form.devotee_name} onChange={e => update('devotee_name', e.target.value)} placeholder="Full name" />
                              </div>
                              <div>
                                <label className={labelCls} htmlFor="lp-k-gotram">Gotram *</label>
                                <input id="lp-k-gotram" className={inputCls} value={form.gotram} onChange={e => update('gotram', e.target.value)} placeholder="Gotram" />
                              </div>
                            </div>
                          </div>
                        )}
                        {isHomam(selectedSeva) && (
                          <div className="mt-5">
                            <ParticipantsEditor enabled={membersOn} onEnabledChange={setMembersOn} value={members} onChange={setMembers}
                              rate={memberRate} dates={form.dates.length} participation={isParticipation(selectedSeva)} />
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <div className="sm:col-span-2 rounded-2xl border border-dashed border-stone-300 bg-cream/60 px-4 py-6 text-center text-sm text-stone-500">
                        <CalendarDays size={22} className="mx-auto mb-2 text-stone-400" />
                        {selectedSeva ? 'Choose a seva type above to pick your dates.' : 'Choose a seva and seva type to pick your dates.'}
                      </div>
                    )}
                  </div>
                </motion.fieldset>
                )}

                {/* Step 3: Payment */}
                {step === 3 && (
                <motion.fieldset key="step-3" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="border-t border-stone-100 pt-6">
                  <legend className="sr-only">Payment</legend>
                  <div className="flex items-center gap-3 mb-6">
                    <IconBadge><IndianRupee size={19} /></IconBadge>
                    <div>
                      <p className="font-serif text-xl font-semibold text-ink">Review & pay</p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 mb-5">
                    {[
                      { title: 'Devotee', to: 1, lines: [withTitle(form.title, form.devotee_name), form.mobile, [form.gotram, form.nakshatram].filter(Boolean).join(' · '), form.family_members] },
                      { title: 'Seva', to: 2, lines: [selectedSeva?.name ?? '', `${FREQUENCIES.find(f => f.key === form.seva_type)?.label ?? ''} · ${selectedSeva ? tidyCategory(selectedSeva.category) : ''}`, form.dates.map(fmtDate).join(', '), mode === 'online' ? 'Online seva · no temple visit needed' : slot ? `Temple visit · ${slot.label}` : 'Temple visit', namedMembers.length ? `Participation members: ${participantsText(namedMembers)}` : ''] },
                    ].map(card => (
                      <div key={card.title} className="rounded-2xl border border-stone-200 bg-cream/60 p-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-stone-500">{card.title}</p>
                          <button type="button" onClick={() => goToStep(card.to)} className="inline-flex items-center gap-1 text-xs font-medium text-sacred-red hover:underline"><Pencil size={12} /> Edit</button>
                        </div>
                        {card.lines.filter(Boolean).map((l, i) => (
                          <p key={i} className={i === 0 ? 'font-semibold text-ink' : 'text-sm text-stone-600'}>{l}</p>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* KYC fields for payments > ₹2,000 (government compliance) */}
                  {total > KYC_THRESHOLD && (
                    <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-5">
                      <div className="flex items-start gap-3 mb-4">
                        <AlertCircle size={18} className="mt-0.5 text-amber-600 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-amber-800">Government compliance</p>
                          <p className="text-sm text-amber-700">For payments above ₹{KYC_THRESHOLD.toLocaleString('en-IN')}, Aadhaar or PAN and your address are required.</p>
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls} htmlFor="lp-aadhaar">Aadhaar Number</label>
                          <input id="lp-aadhaar" inputMode="numeric" className={inputCls} maxLength={14}
                            value={form.aadhaar_number} onChange={e => update('aadhaar_number', e.target.value.replace(/[^\d\s]/g, ''))}
                            placeholder="0000 0000 0000" />
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="lp-pan">PAN Number</label>
                          <input id="lp-pan" className={`${inputCls} uppercase font-mono`} maxLength={10}
                            value={form.pan_number} onChange={e => update('pan_number', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                            placeholder="ABCDE1234F" />
                        </div>
                      </div>
                      <p className="mt-2 mb-3 text-xs text-amber-600">Either Aadhaar or PAN is required.</p>
                      <div>
                        <label className={labelCls} htmlFor="lp-address">Residential Address *</label>
                        <textarea id="lp-address" rows={2} className={inputCls} maxLength={500}
                          value={form.address} onChange={e => update('address', e.target.value)}
                          placeholder="Full residential address" />
                      </div>
                    </div>
                  )}

                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="rounded-2xl bg-gradient-to-br from-sacred-red to-[#7a1f18] text-white p-6 flex flex-col">
                      <div className="flex items-baseline justify-between text-white/75">
                        <span className="text-sm">{perDay ? 'Price per day' : 'Unit price'}</span>
                        <span className="tabular-nums text-white">{formatINR(unitPrice)}</span>
                      </div>
                      <div className="flex items-baseline justify-between mt-2 text-white/75">
                        <span className="text-sm">Dates</span>
                        <span className="tabular-nums text-white">× {form.dates.length}</span>
                      </div>
                      {baseAmount !== unitPrice * form.dates.length && (
                        <div className="flex items-baseline justify-between mt-2 text-white/75">
                          <span className="text-sm">Seva amount (weekday prices)</span>
                          <span className="tabular-nums text-white">{formatINR(baseAmount)}</span>
                        </div>
                      )}
                      {namedMembers.length > 0 && (
                        <div className="flex items-baseline justify-between gap-3 mt-2 text-white/75">
                          <span className="text-sm">Participation · {namedMembers.length} × {formatINR(memberRate ?? 0)}{form.dates.length > 1 ? ` × ${form.dates.length}` : ''}</span>
                          <span className="tabular-nums text-white">{formatINR(membersAmount)}</span>
                        </div>
                      )}
                      {selectedSeva && <p className="mt-3 text-xs text-white/60">{selectedSeva.name}</p>}
                      <div className="h-px bg-white/20 my-4" />
                      <div className="mt-auto flex items-baseline justify-between">
                        <span className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase text-spiritual-gold">Total</span>
                        <span className="font-serif text-4xl font-bold tabular-nums">{formatINR(total)}</span>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-stone-200 bg-cream p-5">
                      <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red mb-3">Pay via UPI</p>
                      {total > 0 && qrDataUrl ? (
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                          <div className="rounded-xl bg-white p-2 flex-shrink-0 shadow-sm border border-stone-200">
                            <QrExpand src={qrDataUrl} alt={`UPI QR code to pay ${formatINR(total)} to ${payment.upi_id}`} amount={formatINR(total)} payee={payment.upi_payee_name} upiId={payment.upi_id} className="w-40 h-40" />
                          </div>
                          <div className="text-center sm:text-left">
                            <p className="text-sm text-stone-600 leading-relaxed">
                              Scan with any UPI app. The amount <span className="font-semibold text-ink">{formatINR(total)}</span> is filled in automatically.
                            </p>
                            {/* Payee name + UPI ID, both set in Admin → Account → Payment QR */}
                            <p className="mt-3 text-base font-bold tracking-wide text-ink">{payment.upi_payee_name}</p>
                            <p className="mt-0.5 font-mono text-sm font-medium text-sacred-red break-all">{payment.upi_id}</p>
                            <a
                              href={upiLink}
                              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sacred-red text-white text-sm sm:hidden"
                            >
                              <Smartphone size={15} /> Pay {formatINR(total)} in UPI app
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 rounded-xl border border-dashed border-stone-300 bg-white p-4">
                          <QrCode size={28} className="text-stone-300 flex-shrink-0" />
                          <p className="text-sm text-stone-500">Choose a seva, type and date. A UPI QR code with the exact amount will appear here.</p>
                        </div>
                      )}
                      <div className="mt-4">
                        <label className={labelCls} htmlFor="lp-utr">UPI transaction / UTR no. *</label>
                        <div className="relative">
                          <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                          <input id="lp-utr" className={`${inputCls} pl-8`} value={form.upi_reference} onChange={e => update('upi_reference', e.target.value)} placeholder="e.g. 412345678901" />
                        </div>
                        <p className="mt-2 text-xs text-stone-500">After paying, enter the transaction (UTR) number shown in your payment app.</p>
                      </div>
                    </div>
                  </div>
                </motion.fieldset>
                )}

                </AnimatePresence>

                {error && (
                  <div role="alert" className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle size={16} className="mt-0.5 flex-shrink-0" /> {error}
                  </div>
                )}

                <div className="mt-8 flex items-center gap-3">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => goToStep(step - 1)}
                      className="inline-flex items-center gap-2 px-5 py-4 rounded-full border border-stone-300 bg-white text-ink hover:border-stone-400 font-ui text-xs font-semibold tracking-[0.2em] uppercase"
                    >
                      <ArrowLeft size={15} /> Back
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitting || loadingDevotees}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white font-ui text-xs font-semibold tracking-[0.25em] uppercase shadow-lg shadow-sacred-red/25 transition-colors"
                  >
                    {step === 0 ? (
                      loadingDevotees ? (
                        <><Loader2 size={16} className="animate-spin" /> Looking up...</>
                      ) : (
                        <>Continue <ArrowRight size={15} /></>
                      )
                    ) : step < lastStep ? (
                      <>Continue <ArrowRight size={15} /></>
                    ) : (
                      <>
                        {submitting ? <Loader2 size={16} className="animate-spin" /> : <Flower2 size={16} />}
                        {submitting ? 'Submitting…' : <><Phrase k="confirmBooking" />{total > 0 ? ` · ${formatINR(total)}` : ''}</>}
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-3 text-center text-xs text-stone-400">Step {step + 1} of {BOOKING_STEPS.length}</p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
