// Admin → Counter tickets: temple staff issue a seva ticket for a devotee at the counter.
// The ticket is generated only after the payment is verified:
//   Cash → staff confirms the cash was received
//   Card → staff enters the card slip / approval number
//   UPI  → devotee scans the QR (amount filled in), staff enters the UTR number
//   Credit (admins only) → ticket now, payment recorded later
// The server repeats every check (POST /api/admin/counter-bookings), so this form cannot bypass them.
import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Banknote, CreditCard, Smartphone, HandCoins, Loader2, CheckCircle2, Download, Plus, X, Ticket, AlertCircle, Maximize2, Monitor, UserRound, UserPlus, Printer, Trash2, Pencil, CalendarDays } from 'lucide-react';
import { api, ApiError } from '../api';
import {
  FREQUENCIES, NAKSHATRAS, formatINR, priceFor, ratePerDate, isPerDayPlan, daysLabel, KYC_THRESHOLD,
  type LalithaBooking, type LalithaSeva, type SevaFrequency, type SevaMode, type SevaSlot,
  splitTitle, withTitle, type NameTitle,
} from '../data';
import TitlePicker from '../components/TitlePicker';
import SavedDevoteeEditor from '../components/SavedDevoteeEditor';
import { isPeriodType, periodDates, periodLabel, planDates, planDayOptions } from '../periods';
import { downloadBookingSlip } from '../slip';
import { bookingToSlip, printSlip, slipHtml } from '../slipPrint';
import ThermalPreview from '../components/ThermalPreview';
import MultiDateCalendar from '../components/MultiDateCalendar';
import PeriodPicker from '../components/PeriodPicker';
import { usePrintSettings } from '../printSettings';
import SlipPrintButton from '../components/SlipPrintButton';
import CounterSevaPicker from '../components/CounterSevaPicker';
import { tidyName } from '../sevaUtils';
import { usePaymentSettings, upiPayLink } from '../paymentSettings';
import { useDevoteeScreenSender, openDevoteeScreen, type DisplayState } from '../counterDisplay';

type PayMethod = 'cash' | 'card' | 'UPI' | 'credit';
type AvailSlot = SevaSlot & { remaining: number; full_dates: string[]; closed_dates: string[] };

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50 placeholder-warm-cream/25';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const labelCls = 'block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1';
const cardCls = 'rounded-2xl border p-5';
const cardStyle = { borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' } as const;

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const fmtDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const shortCategory = (c: string) => c.replace(/\s*\(.*\)\s*$/, '');

/** title = Sri / Smt / Kumari, sent in front of the name ("Smt Lakshmi"). */
const EMPTY_DEVOTEE = { title: '' as NameTitle, devotee_name: '', mobile: '', gotram: '', nakshatram: '', family_members: '', aadhaar_number: '', pan_number: '', address: '' };

/** Devotee profile from earlier bookings on the same mobile (GET /api/devotees). */
type SavedDevotee = { devotee_name: string; gotram: string | null; nakshatram: string | null; family_members: string | null };
const mobile10 = (m: string) => {
  const d = m.replace(/\D/g, '');
  return d.length >= 10 && /^[6-9]\d{9}$/.test(d.slice(-10)) ? d.slice(-10) : '';
};

export default function AdminCounterPanel({ canIssueCredit, canDeleteDevotees, onCreated }: {
  /** Credit tickets (pay later) are for admins and super admins only. */
  canIssueCredit: boolean;
  /** Removing saved devotee profiles is for admins and super admins only. */
  canDeleteDevotees: boolean;
  onCreated: (b: LalithaBooking) => void;
}) {
  const [sevas, setSevas] = useState<LalithaSeva[]>([]);
  const [loadError, setLoadError] = useState('');
  const [category, setCategory] = useState('');
  const [sevaId, setSevaId] = useState<number | ''>('');
  const [sevaType, setSevaType] = useState<SevaFrequency | ''>('');
  const [mode, setMode] = useState<SevaMode>('offline');
  const [dates, setDates] = useState<string[]>([todayISO()]);
  const [period, setPeriod] = useState({ start: todayISO(), count: 1 });
  // Weekdays of a monthly / yearly per-day plan (0 = Sun).
  const [planDays, setPlanDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [slots, setSlots] = useState<AvailSlot[]>([]);
  const [slotId, setSlotId] = useState<number | null>(null);
  const [devotee, setDevotee] = useState(EMPTY_DEVOTEE);
  const [method, setMethod] = useState<PayMethod | null>(null);
  const [cashReceived, setCashReceived] = useState(false);
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [issued, setIssued] = useState<LalithaBooking | null>(null);
  // Step flow: 1 Seva → 2 Devotee → 3 Payment
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const payment = usePaymentSettings();
  const printSettings = usePrintSettings();
  const [printMsg, setPrintMsg] = useState('');
  // Thermal default: show the issued ticket as it will come out of the roll printer (desktop).
  const [ticketPreview, setTicketPreview] = useState('');
  useEffect(() => {
    if (!issued || printSettings.slipFormat !== 'thermal') { setTicketPreview(''); return; }
    let cancelled = false;
    slipHtml(bookingToSlip(issued), 'thermal', printSettings.thermalWidth)
      .then(h => { if (!cancelled) setTicketPreview(h); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [issued, printSettings.slipFormat, printSettings.thermalWidth]);

  // ── Saved devotees: typing a 10-digit mobile loads the profiles booked on it before.
  // One profile → filled in straight away; several → staff pick one from the list.
  const [saved, setSaved] = useState<SavedDevotee[]>([]);
  const [lookup, setLookup] = useState<'loading' | 'done' | 'error' | null>(null);
  const [pickedName, setPickedName] = useState('');
  const lookupMobile = mobile10(devotee.mobile);

  const applyDevotee = (d: SavedDevotee) => {
    const { title, name } = splitTitle(d.devotee_name);
    setDevotee(x => ({ ...x, title, devotee_name: name, gotram: d.gotram ?? '', nakshatram: d.nakshatram ?? '', family_members: d.family_members ?? '' }));
    setPickedName(d.devotee_name);
  };

  // Counter staff can correct or rename a saved profile (quick list only; tickets are kept as issued).
  const [editingSaved, setEditingSaved] = useState<string | null>(null);
  const replaceSaved = (list: SavedDevotee[], u: SavedDevotee, oldName: string) => {
    const at = list.findIndex(x => x.devotee_name === oldName);
    const rest = list.filter(x => x.devotee_name !== oldName && x.devotee_name.toLowerCase() !== u.devotee_name.toLowerCase());
    rest.splice(Math.max(0, Math.min(at, rest.length)), 0, u);
    return rest;
  };

  // Admins can remove a saved profile from the lookup (bookings themselves are kept).
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [delError, setDelError] = useState('');
  const removeSaved = async (d: SavedDevotee) => {
    setDeleting(true); setDelError('');
    try {
      await api.post('/api/admin/devotees/hide', { mobile: lookupMobile, devotee_name: d.devotee_name });
      setSaved(list => list.filter(x => x.devotee_name !== d.devotee_name));
      if (pickedName === d.devotee_name) {
        setPickedName('');
        setDevotee(x => ({ ...EMPTY_DEVOTEE, mobile: x.mobile }));
      }
      setConfirmDel(null);
    } catch (e) {
      setDelError(e instanceof ApiError ? e.message : 'Could not remove the devotee. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    setConfirmDel(null); setDelError('');
    if (!lookupMobile) { setSaved([]); setLookup(null); setPickedName(''); return; }
    let cancelled = false;
    const t = window.setTimeout(() => {
      setLookup('loading');
      api.get<{ devotees: SavedDevotee[] }>(`/api/devotees?mobile=${lookupMobile}`)
        .then(r => {
          if (cancelled) return;
          const list = r.devotees ?? [];
          setSaved(list);
          setLookup('done');
          // Exactly one profile: fill it in, unless staff already typed a different name.
          if (list.length === 1) {
            const only = list[0];
            setDevotee(d => {
              const typed = d.devotee_name.trim().toLowerCase();
              const split = splitTitle(only.devotee_name);
              if (typed && typed !== split.name.toLowerCase() && withTitle(d.title, d.devotee_name).toLowerCase() !== only.devotee_name.toLowerCase()) return d;
              return { ...d, title: split.title, devotee_name: split.name, gotram: only.gotram ?? '', nakshatram: only.nakshatram ?? '', family_members: only.family_members ?? '' };
            });
            setPickedName(only.devotee_name);
          }
        })
        .catch(() => { if (!cancelled) { setSaved([]); setLookup('error'); } });
    }, 250);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [lookupMobile]);

  // Active seva catalogue (same list devotees see on the website).
  useEffect(() => {
    api.get<{ sevas: LalithaSeva[] }>('/api/sevas')
      .then(r => setSevas(r.sevas))
      .catch(() => setLoadError('Could not load the seva list. Please refresh.'));
  }, []);

  const categories = useMemo(() => [...new Set(sevas.map(s => s.category))], [sevas]);
  const sevasInCategory = useMemo(() => sevas.filter(s => s.category === category), [sevas, category]);
  const seva = sevas.find(s => s.id === sevaId);
  const types = seva ? FREQUENCIES.filter(f => priceFor(seva, f.key) != null) : [];
  // Per date: the daily price for monthly / yearly per-day plans, else the period price.
  const unitPrice = seva && sevaType ? ratePerDate(seva, sevaType) ?? 0 : 0;
  const perDay = !!seva && isPerDayPlan(seva, sevaType);
  // A new seva starts its per-day plan on all of its seva days.
  const sevaDaysKey = seva ? `${seva.id}:${seva.available_days?.join(',') ?? ''}` : '';
  useEffect(() => { setPlanDays(planDayOptions(seva?.available_days)); }, [sevaDaysKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Dates actually being paid for: picked days, or N weeks/months/years from a start date.
  const finalDates = useMemo(
    () => (sevaType && isPeriodType(sevaType)
      ? (perDay ? planDates(period.start, period.count, sevaType, planDays) : periodDates(period.start, period.count, sevaType))
      : [...dates].sort()),
    [sevaType, period, dates, perDay, planDays],
  );
  const total = Math.round(unitPrice * finalDates.length * 100) / 100;
  const needsSlot = mode === 'offline' && !!seva?.slot_ids?.length;

  // Slot availability for the chosen seva and dates.
  useEffect(() => {
    setSlotId(null);
    if (!needsSlot || !seva || finalDates.length === 0) { setSlots([]); return; }
    let cancelled = false;
    api.get<{ slots: AvailSlot[] }>(`/api/slots/availability?seva_id=${seva.id}&dates=${finalDates.join(',')}`)
      .then(r => { if (!cancelled) setSlots(r.slots); })
      .catch(() => { if (!cancelled) setSlots([]); });
    return () => { cancelled = true; };
  }, [needsSlot, seva, finalDates]);

  // UPI QR with the exact amount filled in.
  useEffect(() => {
    if (method !== 'UPI' || total <= 0) { setQrUrl(''); return; }
    const link = upiPayLink(payment, total, `Seva ${seva?.name ?? ''}`);
    QRCode.toDataURL(link, { margin: 1, width: 720, errorCorrectionLevel: 'M' }).then(setQrUrl).catch(() => setQrUrl(''));
  }, [method, total, seva?.name, payment]);

  // ── Devotee screen (second monitor facing the devotee) ─────────────────────
  // Shows the temple slides until staff start a ticket, then the details, amount and UPI QR.
  const slot = slots.find(x => x.id === slotId);
  const displayState = useMemo<DisplayState>(() => {
    if (issued) {
      return {
        phase: 'issued', ref: issued.booking_ref, name: issued.devotee_name, seva: issued.seva_name, dates: issued.seva_dates,
        total: issued.total_amount, credit: issued.payment_status === 'credit', method: issued.payment_mode,
      };
    }
    if (!seva && !devotee.devotee_name.trim()) return { phase: 'idle' };
    return {
      phase: 'ticket',
      devotee: { name: withTitle(devotee.title, devotee.devotee_name), gotram: devotee.gotram.trim(), nakshatram: devotee.nakshatram, family: devotee.family_members.trim() },
      seva: seva ? { name: seva.name, category: seva.category, type: sevaType, mode, slot: needsSlot && slot ? `${slot.time} · ${slot.name}` : '' } : null,
      dates: sevaType ? finalDates : [],
      unitPrice, total: sevaType ? total : 0, method,
      qr: method === 'UPI' ? qrUrl : '', upiId: payment.upi_id, payee: payment.upi_payee_name,
    };
  }, [issued, seva, devotee, sevaType, mode, needsSlot, slot, finalDates, unitPrice, total, method, qrUrl, payment]);
  const screenConnected = useDevoteeScreenSender(displayState);
  const [qrExpanded, setQrExpanded] = useState(false);
  const [screenPrompt, setScreenPrompt] = useState(false);
  const [screenMsg, setScreenMsg] = useState('');

  // When the Counter page opens, offer to open the devotee screen (once per browser session).
  useEffect(() => {
    let asked = false;
    try { asked = sessionStorage.getItem('lp-screen-asked') === '1'; } catch { /* storage blocked */ }
    if (asked) return;
    if (!window.matchMedia('(min-width: 768px)').matches) return; // phones: no second monitor
    const t = window.setTimeout(() => setScreenPrompt(true), 1200);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => { if (screenConnected) setScreenPrompt(false); }, [screenConnected]);
  const dismissPrompt = () => {
    setScreenPrompt(false);
    try { sessionStorage.setItem('lp-screen-asked', '1'); } catch { /* storage blocked */ }
  };
  const launchScreen = async () => {
    const r = await openDevoteeScreen();
    dismissPrompt();
    setScreenMsg(r === 'blocked' ? 'The browser blocked the new window. Allow pop-ups for this site, then try again.'
      : r === 'other-monitor' ? 'Opened on the second monitor. Click "Full screen" there.'
        : 'Drag the new window onto the devotee\'s monitor, then click "Full screen" there.');
  };

  useEffect(() => {
    if (!qrExpanded) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setQrExpanded(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [qrExpanded]);
  useEffect(() => { if (method !== 'UPI') setQrExpanded(false); }, [method]);

  // Payment must be verified before the ticket can be generated.
  const paymentVerified =
    method === 'cash' ? cashReceived
      : method === 'card' ? reference.trim().length >= 4
        : method === 'UPI' ? reference.trim().length >= 6
          : method === 'credit' ? canIssueCredit
            : false;

  // KYC validation for payments > ₹2,000
  const needsKyc = total > KYC_THRESHOLD;
  const hasAadhaar = devotee.aadhaar_number.replace(/\s/g, '').length === 12;
  const hasPan = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(devotee.pan_number);
  const hasAddress = devotee.address.trim().length >= 10;
  const kycValid = !needsKyc || ((hasAadhaar || hasPan) && hasAddress);

  const formMissing = !seva ? 'Choose a seva.'
    : !sevaType ? 'Choose the seva type.'
      : finalDates.length === 0 ? 'Add at least one date.'
        : needsSlot && slots.length > 0 && !slotId ? 'Choose a time slot.'
          : !devotee.devotee_name.trim() ? 'Enter the devotee name.'
            : needsKyc && !hasAadhaar && !hasPan ? 'Enter Aadhaar or PAN number (required for payments above ₹2,000).'
              : needsKyc && !hasAddress ? 'Enter the residential address (required for payments above ₹2,000).'
                : !method ? 'Choose the payment method.'
                  : !paymentVerified ? (method === 'cash' ? 'Confirm the cash has been received.'
                    : method === 'card' ? 'Enter the card slip / approval number.'
                      : 'Enter the UPI transaction / UTR number.')
                    : '';

  // What is still missing before each step can be left.
  const step1Missing = !seva ? 'Choose a seva.'
    : !sevaType ? 'Choose the seva type.'
      : finalDates.length === 0 ? 'Add at least one date.'
        : needsSlot && slots.length > 0 && !slotId ? 'Choose a time slot.'
          : '';
  const step2Missing = !devotee.devotee_name.trim() ? 'Enter the devotee name.'
    : needsKyc && !hasAadhaar && !hasPan ? 'Enter Aadhaar or PAN number (required for payments above ₹2,000).'
      : needsKyc && !hasAddress ? 'Enter the residential address (required for payments above ₹2,000).'
        : '';
  const goTo = (n: 1 | 2 | 3) => {
    if (n >= 2 && step1Missing) { setStep(1); setError(step1Missing); return; }
    if (n >= 3 && step2Missing) { setStep(2); setError(step2Missing); return; }
    setError('');
    setStep(n);
  };
  // Bring the new step into view smoothly (skipped on first render).
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    document.getElementById('counter-steps')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [step]);

  const chooseSeva = (id: number | '') => {
    setSevaId(id);
    const s = sevas.find(x => x.id === id);
    const t = s ? FREQUENCIES.filter(f => priceFor(s, f.key) != null) : [];
    setSevaType(t.length === 1 ? t[0].key : '');
  };

  const chooseMethod = (m: PayMethod) => {
    setMethod(m);
    setCashReceived(false);
    setReference('');
    setError('');
  };

  const reset = () => {
    setStep(1);
    setIssued(null);
    setPrintMsg('');
    setPickedName('');
    setDevotee(EMPTY_DEVOTEE);
    setMethod(null);
    setCashReceived(false);
    setReference('');
    setNotes('');
    setDates([todayISO()]);
    setPeriod({ start: todayISO(), count: 1 });
    setSlotId(null);
    setError('');
  };

  const generate = async () => {
    if (formMissing) { setError(formMissing); return; }
    setBusy(true);
    setError('');
    try {
      const res = await api.post<{ booking: LalithaBooking }>('/api/admin/counter-bookings', {
        ...devotee,
        title: undefined, // folded into the name
        devotee_name: withTitle(devotee.title, devotee.devotee_name),
        seva_id: seva!.id, seva_type: sevaType, seva_dates: finalDates, seva_mode: mode,
        slot_id: needsSlot ? slotId : null,
        payment_mode: method, payment_reference: reference.trim(), cash_received: cashReceived,
        admin_notes: notes.trim(),
        // KYC fields for payments > ₹2,000
        aadhaar_number: needsKyc ? devotee.aadhaar_number.replace(/\s/g, '') : null,
        pan_number: needsKyc ? devotee.pan_number : null,
        address: needsKyc ? devotee.address.trim() : null,
      });
      setIssued(res.booking);
      onCreated(res.booking);
      // Print setting: print the ticket right away in the default paper format.
      if (printSettings.autoPrintTicket) {
        setPrintMsg('Printing ticket…');
        printSlip(bookingToSlip(res.booking), printSettings.slipFormat)
          .then(() => setPrintMsg('Sent to the printer.'))
          .catch(() => setPrintMsg('Could not print automatically. Use Print ticket.'));
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not generate the ticket. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // ── Ticket issued ───────────────────────────────────────────────────────────
  if (issued) {
    const credit = issued.payment_status === 'credit';
    return (
      <div className={`${cardCls} max-w-xl mx-auto text-center space-y-4`} style={cardStyle}>
        <CheckCircle2 size={40} className="mx-auto text-emerald-600" />
        <div>
          <p className="font-serif text-2xl text-warm-cream">Ticket generated</p>
          <p className="mt-1 font-mono text-lg text-sacred-red">{issued.booking_ref}</p>
        </div>
        <p className="text-sm text-warm-cream/70">
          {issued.devotee_name} · {issued.seva_name} · {issued.seva_dates.length} date{issued.seva_dates.length === 1 ? '' : 's'}
          {issued.slot_label ? ` · ${issued.slot_label}` : ''}
        </p>
        <p className={`text-sm font-semibold ${credit ? 'text-amber-700' : 'text-emerald-700'}`}>
          {formatINR(issued.total_amount)} · {credit ? 'ON CREDIT: payment due' : `Paid by ${issued.payment_mode === 'UPI' ? 'UPI' : issued.payment_mode}`}
        </p>
        <div className="flex flex-wrap justify-center items-start gap-2 pt-2">
          <SlipPrintButton slip={() => bookingToSlip(issued)} useDeviceSettings label="Print ticket"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase disabled:opacity-60" />
          <button type="button" onClick={() => downloadBookingSlip(bookingToSlip(issued))}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-warm-cream text-xs font-ui tracking-widest uppercase" style={fieldStyle}>
            <Download size={15} /> PDF
          </button>
          <button type="button" onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-warm-cream text-xs font-ui tracking-widest uppercase" style={fieldStyle}>
            <Plus size={15} /> New ticket
          </button>
        </div>
        {(printMsg || printSettings.printerName) && (
          <p className="inline-flex items-center gap-1.5 text-[11px] text-warm-cream/50">
            <Printer size={12} /> {printMsg}{printMsg && printSettings.printerName ? ' · ' : ''}{printSettings.printerName && `Printer: ${printSettings.printerName}`}
          </p>
        )}
        {ticketPreview && (
          <div className="pt-2 text-left">
            <ThermalPreview html={ticketPreview} width={printSettings.thermalWidth} maxHeight={520} />
          </div>
        )}
      </div>
    );
  }

  const payOptions: { key: PayMethod; label: string; Icon: typeof Banknote }[] = [
    { key: 'card', label: 'Card', Icon: CreditCard },
    { key: 'cash', label: 'Cash', Icon: Banknote },
    { key: 'UPI', label: 'UPI', Icon: Smartphone },
    ...(canIssueCredit ? [{ key: 'credit' as const, label: 'Credit', Icon: HandCoins }] : []),
  ];

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 shrink-0 grid place-items-center rounded-xl bg-sacred-red text-white"><Ticket size={18} /></span>
        <div>
          <h2 className="font-serif text-2xl text-warm-cream">Counter tickets</h2>
          <p className="text-xs text-warm-cream/50">Issue a seva ticket at the temple. The ticket is generated only after the payment is verified.</p>
        </div>
        <div className="ml-auto text-right hidden md:block">
          {screenConnected ? (
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Devotee screen on
            </span>
          ) : (
            <button type="button" onClick={launchScreen}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs text-warm-cream hover:border-spiritual-gold/50" style={fieldStyle}>
              <Monitor size={14} /> Open devotee screen
            </button>
          )}
          {screenMsg && !screenConnected && <p className="mt-1 max-w-xs text-[11px] text-warm-cream/50">{screenMsg}</p>}
        </div>
      </div>
      {loadError && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{loadError}</p>}

      <nav id="counter-steps" aria-label="Ticket steps" className="sticky top-2 z-20 scroll-mt-4 flex items-center gap-2 rounded-2xl border px-3 py-2.5 shadow-sm" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
        {([[1, 'Seva'], [2, 'Devotee'], [3, 'Payment']] as const).map(([n, label], i) => {
          const done = n < step;
          const on = n === step;
          return (
            <div key={n} className={`flex items-center gap-2 ${on ? 'flex-[1_0_auto]' : 'flex-1 min-w-0'}`}>
              <button type="button" onClick={() => goTo(n)} aria-current={on ? 'step' : undefined}
                className={`flex items-center gap-2 min-w-0 rounded-full pr-3 text-sm transition-colors ${on ? 'text-warm-cream font-semibold' : 'text-warm-cream/55 hover:text-warm-cream'}`}>
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors ${on ? 'bg-sacred-red text-white' : done ? 'bg-emerald-600 text-white' : 'border text-warm-cream/60'}`}
                  style={on || done ? undefined : fieldStyle}>
                  {done ? <CheckCircle2 size={15} /> : n}
                </span>
                <span className={on ? 'whitespace-nowrap' : 'hidden sm:inline truncate'}>{label}</span>
              </button>
              {i < 2 && <span className={`h-0.5 flex-1 min-w-3 rounded-full transition-colors ${n < step ? 'bg-emerald-600' : 'bg-black/10'}`} />}
            </div>
          );
        })}
        {/* Back / Next, always at the top of the form */}
        <div className="ml-auto flex shrink-0 items-center gap-2 pl-1">
          {step > 1 && (
            <button type="button" onClick={() => goTo((step - 1) as 1 | 2)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl border text-sm font-semibold text-warm-cream hover:border-spiritual-gold/60" style={fieldStyle}>
              ← <span className="hidden sm:inline">Back</span>
            </button>
          )}
          {step < 3 && (
            <button type="button" onClick={() => goTo((step + 1) as 2 | 3)} disabled={step === 1 ? !!step1Missing : !!step2Missing}
              title={(step === 1 ? step1Missing : step2Missing) || undefined}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-sacred-red hover:bg-[#8a261e] text-white text-sm font-semibold disabled:opacity-40">
              Next →
            </button>
          )}
        </div>
      </nav>

      <div className={step === 3 ? 'grid gap-5 max-w-xl mx-auto' : 'grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] lg:items-start'}>
        <div key={step} className={`step-in min-w-0 space-y-5 ${step === 3 ? 'hidden' : ''}`}>
        {/* 1. Seva */}
        {step === 1 && (<section className={`${cardCls} space-y-3`} style={cardStyle}>
          <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red">1 · Seva</p>
          <CounterSevaPicker sevas={sevas} selected={seva ?? null} onSelect={sv => chooseSeva(sv ? sv.id : '')} />
          {seva && (
            <div className="step-in space-y-4">
              <div className="rounded-xl px-4 py-3" style={{ background: 'var(--at-surface-2)' }}>
                <p className="font-serif text-lg leading-snug text-warm-cream">{tidyName(seva.name)}</p>
                <p className="text-[11px] text-warm-cream/50">Performed: {daysLabel(seva.available_days)}</p>
              </div>
              <div>
                <p className="mb-2.5 text-[11px] font-ui font-semibold tracking-widest uppercase text-warm-cream/60">
                  {sevaType ? 'Seva plan' : 'Choose the plan'}
                </p>
                <div role="radiogroup" aria-label="Seva plan" className="grid gap-2.5 grid-cols-2 sm:grid-cols-4">
                  {types.map(t => {
                    const on = sevaType === t.key;
                    return (
                      <button key={t.key} type="button" role="radio" aria-checked={on} onClick={() => setSevaType(t.key)}
                        className={`relative text-left rounded-2xl border-2 px-4 py-3.5 transition-all active:scale-[0.98] ${on ? 'border-sacred-red bg-sacred-red/[0.06] shadow-sm' : 'bg-white hover:border-sacred-red/50'}`}
                        style={on ? undefined : fieldStyle}>
                        <span className={`block text-[11px] font-ui font-semibold tracking-widest uppercase ${on ? 'text-sacred-red' : 'text-warm-cream/55'}`}>{t.label}</span>
                        <span className="block mt-0.5 text-xl font-bold tabular-nums text-warm-cream">{formatINR(priceFor(seva, t.key) ?? 0)}</span>
                        <span className="block text-[10.5px] text-warm-cream/45">{t.key === 'daily' ? 'per day' : t.key === 'weekly' ? 'per week' : t.key === 'monthly' ? 'per month' : 'per year'}</span>
                        {on && <span className="absolute top-2.5 right-2.5 grid place-items-center w-5 h-5 rounded-full bg-sacred-red text-white"><CheckCircle2 size={13} /></span>}
                      </button>
                    );
                  })}
                </div>
              </div>
              {sevaType && (
                <div className="flex flex-wrap gap-2">
                  {([['offline', 'Temple visit'], ['online', 'Online seva']] as const).map(([k, l]) => (
                    <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}
                      className={`min-h-[44px] px-5 rounded-full border text-sm font-semibold transition-colors ${mode === k ? 'bg-sacred-red border-sacred-red text-white' : 'bg-white text-warm-cream/70'}`}
                      style={mode === k ? undefined : fieldStyle}>{l}</button>
                  ))}
                </div>
              )}
            </div>
          )}

          {sevaType && (isPeriodType(sevaType) ? (
            <div>
              <p className={labelCls}>{periodLabel(sevaType)} seva period</p>
              <PeriodPicker type={sevaType} start={period.start || todayISO()} count={period.count}
                min={todayISO()} unitPrice={unitPrice} allowedDays={seva?.available_days} onChange={setPeriod}
                {...(perDay ? { days: planDays, onDaysChange: setPlanDays } : {})} />
            </div>
          ) : (
            <div>
              <div className="flex items-baseline justify-between gap-3 mb-1.5">
                <p className={labelCls}>Dates <span className="normal-case tracking-normal font-normal text-warm-cream/40">(tap each day · shift-click for a range)</span></p>
                {dates.length > 0 && (
                  <span className="shrink-0 rounded-full bg-sacred-red/10 text-sacred-red px-2.5 py-0.5 text-xs font-semibold tabular-nums">
                    {dates.length} date{dates.length === 1 ? '' : 's'}{unitPrice > 0 ? ` · ${formatINR(unitPrice * dates.length)}` : ''}
                  </span>
                )}
              </div>
              <MultiDateCalendar value={dates} onChange={setDates} min={todayISO()} allowedDays={seva?.available_days} />
              {dates.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {[...dates].sort().map(d => (
                    <span key={d} className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-full bg-spiritual-gold/15 border border-spiritual-gold/40 text-xs font-medium text-[#6b5410]">
                      <CalendarDays size={12} /> {fmtDate(d)}
                      <button type="button" aria-label={`Remove ${fmtDate(d)}`} onClick={() => setDates(ds => ds.filter(x => x !== d))} className="p-0.5 rounded-full hover:bg-black/10"><X size={12} /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}

          {needsSlot && slots.length > 0 && (
            <label className={labelCls}>Time slot
              <select className={`${fieldCls} mt-1 [&>option]:bg-white`} style={fieldStyle} value={slotId ?? ''}
                onChange={e => setSlotId(e.target.value ? Number(e.target.value) : null)}>
                <option value="">Choose…</option>
                {slots.map(s => {
                  const off = s.full_dates.length > 0 || s.closed_dates.length > 0;
                  return <option key={s.id} value={s.id} disabled={off}>{s.time} · {s.name} {off ? '(not available)' : `(${s.remaining} left)`}</option>;
                })}
              </select>
            </label>
          )}
        </section>)}

        {/* 2. Devotee */}
        {step === 2 && (<section className={`${cardCls} space-y-3`} style={cardStyle}>
          <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red">2 · Devotee</p>
          <label className={labelCls}>Mobile (optional) · loads saved devotees
            <span className="relative block">
              <input inputMode="numeric" autoComplete="off" className={`${fieldCls} mt-1 pr-9 tabular-nums`} style={fieldStyle} value={devotee.mobile} maxLength={14}
                onChange={e => setDevotee(d => ({ ...d, mobile: e.target.value }))} placeholder="10-digit mobile" />
              {lookup === 'loading' && <Loader2 size={15} className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 animate-spin text-warm-cream/40" />}
            </span>
          </label>
          {lookup === 'done' && saved.length === 0 && (
            <p className="text-[11px] text-warm-cream/50">No earlier bookings on this number. Enter the devotee details below.</p>
          )}
          {lookup === 'error' && <p className="text-[11px] text-amber-700">Could not load saved devotees. Enter the details below.</p>}
          {saved.length > 0 && (
            <div className="rounded-xl border p-2 space-y-1.5" style={{ borderColor: 'var(--at-border-dim)' }}>
              <p className="px-1 text-[10px] font-ui tracking-widest uppercase text-warm-cream/50">
                {saved.length === 1 ? 'Saved devotee · details filled in' : `${saved.length} devotees on this number · choose one`}
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {saved.map(d => {
                  const on = pickedName === d.devotee_name && withTitle(devotee.title, devotee.devotee_name) === d.devotee_name;
                  if (editingSaved === d.devotee_name) {
                    return (
                      <SavedDevoteeEditor key={d.devotee_name} devotee={d} mobile={lookupMobile} variant="admin"
                        endpoint="/api/admin/devotees/update" onCancel={() => setEditingSaved(null)}
                        onSaved={(u, oldName) => {
                          setSaved(list => replaceSaved(list, u, oldName));
                          if (pickedName === oldName) applyDevotee(u);
                          setEditingSaved(null);
                        }} />
                    );
                  }
                  if (confirmDel === d.devotee_name) {
                    return (
                      <div key={d.devotee_name} role="alertdialog" aria-label={`Remove ${d.devotee_name}?`}
                        className="flex items-center gap-2 rounded-lg border border-sacred-red/40 bg-sacred-red/5 px-2.5 py-2">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-warm-cream">Remove {d.devotee_name}?</span>
                          <span className="block text-[10px] text-warm-cream/50">Hides this saved profile. Past tickets are kept.</span>
                        </span>
                        <button type="button" onClick={() => setConfirmDel(null)} disabled={deleting}
                          className="shrink-0 px-2 py-1 rounded-md border text-[11px] text-warm-cream/70" style={fieldStyle}>Cancel</button>
                        <button type="button" onClick={() => removeSaved(d)} disabled={deleting}
                          className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-sacred-red hover:bg-[#8a261e] text-white text-[11px] disabled:opacity-60">
                          {deleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />} Remove
                        </button>
                      </div>
                    );
                  }
                  return (
                    <div key={d.devotee_name}
                      className={`flex items-center rounded-lg border ${on ? 'border-sacred-red bg-sacred-red/5 ring-1 ring-sacred-red' : 'hover:border-spiritual-gold/50'}`}
                      style={on ? undefined : fieldStyle}>
                      <button type="button" aria-pressed={on} onClick={() => applyDevotee(d)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left">
                        <span className="w-8 h-8 shrink-0 grid place-items-center rounded-full bg-spiritual-gold/15 text-[#8a6d12] font-serif font-bold">
                          {splitTitle(d.devotee_name).name.charAt(0).toUpperCase() || <UserRound size={14} />}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-warm-cream">{d.devotee_name}</span>
                          <span className="block truncate text-[11px] text-warm-cream/50">{[d.gotram, d.nakshatram].filter(Boolean).join(' · ') || 'No gotram / nakshatram'}</span>
                        </span>
                        {on && <CheckCircle2 size={15} className="ml-auto shrink-0 text-sacred-red" />}
                      </button>
                      <button type="button" onClick={() => { setConfirmDel(null); setEditingSaved(d.devotee_name); }}
                        aria-label={`Edit saved devotee ${d.devotee_name}`} title="Edit details"
                        className="shrink-0 p-1.5 rounded-md text-warm-cream/40 hover:text-sacred-red hover:bg-sacred-red/10">
                        <Pencil size={14} />
                      </button>
                      {canDeleteDevotees && (
                        <button type="button" onClick={() => { setDelError(''); setEditingSaved(null); setConfirmDel(d.devotee_name); }}
                          aria-label={`Remove saved devotee ${d.devotee_name}`} title="Remove saved devotee"
                          className="shrink-0 mr-1.5 p-1.5 rounded-md text-warm-cream/40 hover:text-sacred-red hover:bg-sacred-red/10">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
                <button type="button" onClick={() => { setPickedName(''); setDevotee(d => ({ ...EMPTY_DEVOTEE, mobile: d.mobile })); }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed px-2.5 py-2 text-xs text-warm-cream/60 hover:text-warm-cream" style={fieldStyle}>
                  <UserPlus size={14} /> New devotee
                </button>
              </div>
              {delError && <p className="px-1 text-[11px] text-sacred-red">{delError}</p>}
            </div>
          )}
          <div>
            <p className={labelCls}>Title</p>
            <TitlePicker variant="admin" value={devotee.title} onChange={t => setDevotee(d => ({ ...d, title: t }))} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelCls}>Devotee name *
              <input className={`${fieldCls} mt-1`} style={fieldStyle} value={devotee.devotee_name} maxLength={120}
                onChange={e => setDevotee(d => ({ ...d, devotee_name: e.target.value }))} />
            </label>
            <label className={labelCls}>Gotram
              <input className={`${fieldCls} mt-1`} style={fieldStyle} value={devotee.gotram} maxLength={80}
                onChange={e => setDevotee(d => ({ ...d, gotram: e.target.value }))} />
            </label>
          </div>
          <label className={labelCls}>Nakshatram
            <select className={`${fieldCls} mt-1 [&>option]:bg-white`} style={fieldStyle} value={devotee.nakshatram}
              onChange={e => setDevotee(d => ({ ...d, nakshatram: e.target.value }))}>
              <option value="">—</option>
              {NAKSHATRAS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className={labelCls}>Family members
            <textarea rows={2} className={`${fieldCls} mt-1`} style={fieldStyle} value={devotee.family_members} maxLength={500}
              onChange={e => setDevotee(d => ({ ...d, family_members: e.target.value }))} />
          </label>

          {/* KYC fields for payments > ₹2,000 (government compliance) */}
          {total > KYC_THRESHOLD && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
              <p className="text-xs text-amber-800 font-semibold">
                ⚠️ For payments above ₹{KYC_THRESHOLD.toLocaleString('en-IN')}, Aadhaar or PAN and address are required as per government norms.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>Aadhaar Number
                  <input inputMode="numeric" className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} value={devotee.aadhaar_number} maxLength={14}
                    onChange={e => setDevotee(d => ({ ...d, aadhaar_number: e.target.value.replace(/[^\d\s]/g, '') }))} placeholder="0000 0000 0000" />
                </label>
                <label className={labelCls}>PAN Number
                  <input className={`${fieldCls} mt-1 font-mono uppercase`} style={fieldStyle} value={devotee.pan_number} maxLength={10}
                    onChange={e => setDevotee(d => ({ ...d, pan_number: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') }))} placeholder="ABCDE1234F" />
                </label>
              </div>
              <label className={labelCls}>Residential Address *
                <textarea rows={2} className={`${fieldCls} mt-1`} style={fieldStyle} value={devotee.address} maxLength={500}
                  onChange={e => setDevotee(d => ({ ...d, address: e.target.value }))} placeholder="Full residential address" />
              </label>
              <p className="text-[10px] text-warm-cream/50">Either Aadhaar or PAN is required along with address.</p>
            </div>
          )}
        </section>)}

        {/* Step navigation */}
        <div className="flex flex-wrap items-center gap-3">
          {step > 1 && (
            <button type="button" onClick={() => goTo((step - 1) as 1 | 2)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold text-warm-cream" style={fieldStyle}>
              ← Back
            </button>
          )}
          <button type="button" onClick={() => goTo((step + 1) as 2 | 3)} disabled={step === 1 ? !!step1Missing : !!step2Missing}
            className="ml-auto inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sacred-red hover:bg-[#8a261e] text-white text-sm font-semibold disabled:opacity-40">
            {step === 1 ? 'Next: Devotee' : 'Next: Payment'} →
          </button>
          {(step === 1 ? step1Missing : step2Missing) && <p className="w-full text-right text-xs text-warm-cream/55">{step === 1 ? step1Missing : step2Missing}</p>}
        </div>
        </div>

      {/* 3. Summary + payment (stays in view while the form scrolls) */}
      <section className={`${cardCls} space-y-4 lg:sticky lg:top-4`} style={cardStyle}>
        <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red">{step === 3 ? '3 · Summary & payment' : 'Summary'}</p>

        <div className="rounded-xl px-4 py-3 space-y-1.5 text-sm" style={{ background: 'var(--at-surface-2)' }}>
          {([
            ['Seva', seva ? seva.name : '—'],
            ['Type', seva && sevaType ? `${FREQUENCIES.find(f => f.key === sevaType)?.label ?? sevaType} · ${mode === 'online' ? 'Online' : 'Temple visit'}` : '—'],
            ['Dates', sevaType && finalDates.length ? (finalDates.length === 1 ? fmtDate(finalDates[0]) : `${finalDates.length} dates · from ${fmtDate(finalDates[0])}`) : '—'],
            ...(needsSlot && slot ? [['Slot', `${slot.time} · ${slot.name}`] as [string, string]] : []),
            ['Devotee', devotee.devotee_name.trim() ? withTitle(devotee.title, devotee.devotee_name) : '—'],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} className="flex gap-3">
              <span className="w-16 shrink-0 text-warm-cream/55">{k}</span>
              <span className="min-w-0 flex-1 truncate font-medium text-warm-cream">{v}</span>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-3 pt-2 mt-1 border-t" style={{ borderColor: 'var(--at-border-dim)' }}>
            <span className="text-xs text-warm-cream/60">{finalDates.length > 1 && unitPrice > 0 ? `${formatINR(unitPrice)} × ${finalDates.length}` : 'Total'}</span>
            <b className="text-2xl text-warm-cream tabular-nums">{formatINR(total)}</b>
          </div>
        </div>

        {step === 3 && (<div className="step-in space-y-4">
        <div role="radiogroup" aria-label="Payment method"
          className={`grid gap-1 rounded-xl border p-1 ${payOptions.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`} style={fieldStyle}>
          {payOptions.map(({ key, label, Icon }) => {
            const on = method === key;
            return (
              <button key={key} type="button" role="radio" aria-checked={on} onClick={() => chooseMethod(key)}
                className={`flex items-center justify-center gap-1.5 h-10 rounded-lg text-sm font-semibold transition-colors ${on ? 'bg-sacred-red text-white shadow-sm' : 'text-warm-cream/70 hover:bg-black/[0.04] hover:text-warm-cream'}`}>
                <Icon size={16} /> {label}
              </button>
            );
          })}
        </div>

        {method === 'cash' && (
          <label className="flex items-center gap-2 text-sm text-warm-cream cursor-pointer">
            <input type="checkbox" checked={cashReceived} onChange={e => setCashReceived(e.target.checked)} className="w-4 h-4" />
            I have received <b>{formatINR(total)}</b> in cash.
          </label>
        )}
        {method === 'card' && (
          <label className={labelCls}>Card slip / approval no. *
            <input className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} value={reference} maxLength={64}
              onChange={e => setReference(e.target.value)} placeholder="From the card machine slip" />
          </label>
        )}
        {method === 'UPI' && (
          <div className="flex gap-3 items-start">
            {qrUrl && (
              <div className="shrink-0 flex flex-col items-stretch gap-1.5">
                <button type="button" onClick={() => setQrExpanded(true)} title="Expand QR" className="rounded-lg border bg-white p-1" style={fieldStyle}>
                  <img src={qrUrl} alt={`UPI QR code to pay ${formatINR(total)}`} width={112} height={112} className="w-28 h-28" />
                </button>
                <div className="flex flex-col gap-1.5">
                  <button type="button" onClick={() => setQrExpanded(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] text-warm-cream" style={fieldStyle}>
                    <Maximize2 size={12} /> Expand
                  </button>
                  {screenConnected ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-[11px] text-emerald-700">
                      <Monitor size={12} /> On devotee screen
                    </span>
                  ) : (
                    <button type="button" onClick={launchScreen}
                      className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] text-warm-cream" style={fieldStyle}>
                      <Monitor size={12} /> Devotee screen
                    </button>
                  )}
                </div>
              </div>
            )}
            <div className="flex-1 w-full space-y-2">
              <p className="text-xs text-warm-cream/60">Ask the devotee to scan and pay <b>{formatINR(total)}</b> to <span className="font-mono">{payment.upi_id}</span>, then check the payment on the temple's UPI app before entering the UTR.</p>
              <label className={labelCls}>UPI transaction / UTR no. *
                <input className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} value={reference} maxLength={64}
                  onChange={e => setReference(e.target.value)} placeholder="e.g. 412345678901" />
              </label>
            </div>
          </div>
        )}
        {method === 'credit' && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800">
            Credit ticket: the seva is confirmed now and {formatINR(total)} is recorded as due. It is not counted as money collected in the staff report.
          </p>
        )}

        <label className={labelCls}>Note (optional)
          <input className={`${fieldCls} mt-1`} style={fieldStyle} value={notes} maxLength={1000} onChange={e => setNotes(e.target.value)} />
        </label>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">
            <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}

        <div className="space-y-2">
          <button type="button" onClick={generate} disabled={busy || !!formMissing}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-sacred-red hover:bg-[#8a261e] text-white text-sm font-semibold disabled:opacity-40">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Ticket size={16} />} Generate ticket{total > 0 ? ` · ${formatINR(total)}` : ''}
          </button>
          {formMissing && <p className="text-xs text-center text-warm-cream/55">{formMissing}</p>}
          <button type="button" onClick={() => goTo(2)} className="w-full text-center text-xs text-warm-cream/60 hover:text-warm-cream">← Back to devotee details</button>
        </div>
        </div>)}
      </section>
      </div>

      {qrExpanded && qrUrl && (
        <div role="dialog" aria-modal="true" aria-label="UPI QR code" onClick={() => setQrExpanded(false)}
          className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4">
          <div onClick={e => e.stopPropagation()} className="relative w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 text-center shadow-2xl">
            <button type="button" onClick={() => setQrExpanded(false)} aria-label="Close" className="absolute top-3 right-3 p-2 rounded-lg text-stone-500 hover:text-stone-900"><X size={20} /></button>
            <p className="text-sm text-stone-500">Scan to pay · స్కాన్ చేసి చెల్లించండి</p>
            <p className="font-serif text-5xl text-sacred-red mt-1">{formatINR(total)}</p>
            <img src={qrUrl} alt={`UPI QR code to pay ${formatINR(total)}`} className="mx-auto mt-4 w-[min(70vh,100%)] max-w-[480px] aspect-square" />
            <p className="mt-4 text-xl font-bold tracking-wide text-stone-900">{payment.upi_payee_name}</p>
            <p className="font-mono text-sm text-sacred-red break-all">{payment.upi_id}</p>
            <p className="mt-3 text-xs text-stone-500">Tap outside or press Esc to close.</p>
          </div>
        </div>
      )}

      {screenPrompt && !screenConnected && (
        <div role="dialog" aria-modal="true" aria-labelledby="screen-prompt-title" className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-bg)' }}>
            <div className="flex items-start gap-4">
              <span className="shrink-0 w-11 h-11 grid place-items-center rounded-full bg-sacred-red text-white shadow-sm"><Monitor size={20} /></span>
              <div className="min-w-0 pt-0.5">
                <p id="screen-prompt-title" className="font-serif text-xl text-warm-cream">Share the devotee screen?</p>
                <p className="text-sm leading-relaxed text-warm-cream/60 mt-1.5">
                  Open a second window on the monitor facing the devotee. It shows temple slides, then the ticket details and the UPI QR while you fill this form.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={dismissPrompt}
                className="px-4 py-2.5 rounded-lg border text-warm-cream text-xs font-ui tracking-widest uppercase" style={fieldStyle}>Not now</button>
              <button type="button" onClick={launchScreen}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase">
                <Monitor size={15} /> Open devotee screen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
