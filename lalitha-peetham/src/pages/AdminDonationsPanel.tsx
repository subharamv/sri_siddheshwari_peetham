// Admin → Donations: collect a custom-amount donation at the counter (General, Anna Prasada seva, Goseva),
// print the donor's receipt, and, for Anna Prasada, tick "announce names" to print a slip for the priest.
// The list also verifies online donations (pending → received) made on the website (/donate).
import { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle, Banknote, CheckCircle2, ClipboardList, CreditCard, HandHeart, Loader2, Megaphone, Plus, Printer, RefreshCw, Smartphone, Trash2, X, Check,
} from 'lucide-react';
import { api, ApiError } from '../api';
import {
  DONATION_PURPOSES, KYC_THRESHOLD, NAKSHATRAS, formatINR, withTitle, donationPurposeLabel,
  splitTitle, type Donation, type DonationPurpose, type NameTitle,
} from '../data';
import TitlePicker from '../components/TitlePicker';
import QrExpand from '../components/QrExpand';
import SavedDonorPicker, { type SavedDonor } from '../components/SavedDonorPicker';
import DateRangePicker from '../components/DateRangePicker';
import { usePrintSettings } from '../printSettings';
import { usePaymentSettings, upiPayLink } from '../paymentSettings';
import { amountInWords, printAnnouncementList, printDonationReceipt, printPriestSlip } from '../donationPrint';

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50 placeholder-warm-cream/25';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const labelCls = 'block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1';
const cardCls = 'rounded-2xl border p-5';
const cardStyle = { borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' } as const;
const QUICK = [116, 516, 1116, 2116, 4500, 6000];
type Pay = 'cash' | 'card' | 'UPI';

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const fmtDT = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const fmtDay = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const errMsg = (e: unknown, f: string) => (e instanceof ApiError ? e.message : f);

const EMPTY = {
  title: '' as NameTitle, donor_name: '', mobile: '', gotram: '', nakshatram: '', family_members: '',
  address: '', pan_number: '', aadhaar_number: '',
};

export default function AdminDonationsPanel({ canDelete }: { canDelete: boolean }) {
  const [tab, setTab] = useState<'new' | 'list'>('new');
  const [refresh, setRefresh] = useState(0);
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 shrink-0 grid place-items-center rounded-xl bg-sacred-red text-white"><HandHeart size={18} /></span>
        <div>
          <h2 className="font-serif text-2xl text-warm-cream">Donations</h2>
          <p className="text-xs text-warm-cream/50">General Donation, Anna Prasada seva and Goseva, for any amount. Online donations are verified here too.</p>
        </div>
      </div>
      <div role="tablist" aria-label="Donations" className="flex w-full sm:w-fit gap-1 rounded-2xl border p-1" style={cardStyle}>
        {([['new', 'New donation', <Plus key="i" size={17} />], ['list', 'Donations', <ClipboardList key="i" size={17} />]] as const).map(([k, label, icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-semibold transition-colors ${tab === k ? 'bg-sacred-red text-white shadow-sm' : 'text-warm-cream/60 hover:text-warm-cream hover:bg-black/[0.03]'}`}>
            {icon}{label}
          </button>
        ))}
      </div>
      <div hidden={tab !== 'new'}><NewDonation canDelete={canDelete} onCreated={() => setRefresh(n => n + 1)} /></div>
      <div hidden={tab !== 'list'}>{tab === 'list' && <DonationsList refreshKey={refresh} canDelete={canDelete} />}</div>
    </div>
  );
}

// ── New counter donation ─────────────────────────────────────────────────────
function NewDonation({ onCreated, canDelete }: { onCreated: (d: Donation) => void; canDelete: boolean }) {
  const [purpose, setPurpose] = useState<DonationPurpose>('anna_prasada');
  const [amountText, setAmountText] = useState('');
  const [f, setF] = useState(EMPTY);
  const [announce, setAnnounce] = useState(false);
  const [announceDate, setAnnounceDate] = useState(todayISO());
  const [method, setMethod] = useState<Pay | null>(null);
  const [cash, setCash] = useState(false);
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [issued, setIssued] = useState<Donation | null>(null);
  const [printMsg, setPrintMsg] = useState('');
  const print = usePrintSettings();
  const payment = usePaymentSettings();
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => setF(x => ({ ...x, [k]: v }));

  const amount = Math.round((Number(amountText) || 0) * 100) / 100;
  const needsKyc = amount > KYC_THRESHOLD;
  const anna = purpose === 'anna_prasada';

  // ── Steps: 1 Mobile → 2 Donor → 3 Donation → 4 Payment. Typing 10 digits loads saved donors. ──
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [saved, setSaved] = useState<SavedDonor[]>([]);
  const [lookup, setLookup] = useState<'idle' | 'loading' | 'done'>('idle');
  const [picked, setPicked] = useState('');
  const [newDonor, setNewDonor] = useState(false);
  const mobile10 = f.mobile.replace(/\D/g, '').slice(-10);
  const mobileOk = /^[6-9]\d{9}$/.test(mobile10);
  useEffect(() => {
    setSaved([]); setPicked(''); setLookup('idle');
    if (!mobileOk) return;
    let cancelled = false;
    const t = window.setTimeout(() => {
      setLookup('loading');
      api.get<{ devotees: SavedDonor[] }>(`/api/devotees?mobile=${mobile10}`)
        .then(r => { if (!cancelled) { setSaved(r.devotees ?? []); setNewDonor((r.devotees ?? []).length === 0); setLookup('done'); } })
        .catch(() => { if (!cancelled) { setSaved([]); setNewDonor(true); setLookup('done'); } });
    }, 250);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [mobile10, mobileOk]);
  const pickDonor = (d: SavedDonor) => {
    const { title, name } = splitTitle(d.devotee_name);
    setF(x => ({ ...x, title, donor_name: name, gotram: d.gotram ?? '', nakshatram: d.nakshatram ?? '', family_members: d.family_members ?? '', address: d.address ?? '' }));
    setPicked(d.devotee_name);
  };
  const editDonor = (d: SavedDonor) => { pickDonor(d); setNewDonor(true); setError(''); setStep(2); };
  const deleteDonor = async (d: SavedDonor) => {
    try {
      await api.post('/api/admin/devotees/hide', { mobile: mobile10, devotee_name: d.devotee_name });
      const rest = saved.filter(x => x.devotee_name !== d.devotee_name);
      setSaved(rest);
      if (picked === d.devotee_name) { setF(x => ({ ...EMPTY, mobile: x.mobile })); setPicked(''); }
      if (rest.length === 0) setNewDonor(true);
    } catch (e) { setError(e instanceof ApiError ? e.message : 'Could not remove the saved donor.'); }
  };
  const onDeleteDonor = canDelete ? (d: SavedDonor) => void deleteDonor(d) : undefined;
  const startNew = () => {
    setF(x => ({ ...EMPTY, mobile: x.mobile }));
    setPicked(''); setNewDonor(true);
  };
  const go = (n: 1 | 2 | 3 | 4) => { setError(''); setStep(n); };
  const [qr, setQr] = useState('');
  useEffect(() => {
    if (method !== 'UPI' || amount <= 0) { setQr(''); return; }
    QRCode.toDataURL(upiPayLink(payment, amount, `Donation ${donationPurposeLabel(purpose)}`), { margin: 1, width: 480 })
      .then(setQr).catch(() => setQr(''));
  }, [method, amount, payment, purpose]);

  const step1Missing = f.mobile.trim() && !mobileOk ? 'Enter a valid 10-digit mobile, or skip.' : '';
  const step2Missing = !f.donor_name.trim() ? (saved.length && !newDonor ? 'Choose a donor or add a new one.' : 'Enter the donor name.') : '';
  const step3Missing = amount < 1 ? 'Enter the donation amount.'
    : needsKyc && f.aadhaar_number.replace(/\s/g, '').length !== 12 && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(f.pan_number) ? `Enter Aadhaar or PAN (required above ₹${KYC_THRESHOLD.toLocaleString('en-IN')}).`
      : needsKyc && f.address.trim().length < 10 ? `Enter the address (required above ₹${KYC_THRESHOLD.toLocaleString('en-IN')}).` : '';
  const stepMissing = step === 1 ? step1Missing : step === 2 ? step2Missing : step === 3 ? step3Missing : '';

  // Leaving the donor form after "Edit" on a saved donor: save the corrections to that saved
  // profile too, so the next lookup on this mobile shows them (bookings/receipts are not changed).
  const saveEditedDonor = async () => {
    if (!picked || !newDonor || mobile10.length !== 10) return;
    const newName = withTitle(f.title, f.donor_name);
    const old = saved.find(x => x.devotee_name === picked);
    if (old && old.devotee_name === newName && (old.gotram ?? '') === f.gotram.trim() && (old.nakshatram ?? '') === f.nakshatram
      && (old.family_members ?? '') === f.family_members.trim()) return;
    try {
      await api.post('/api/admin/devotees/update', {
        mobile: mobile10, old_name: picked, devotee_name: newName,
        gotram: f.gotram.trim(), nakshatram: f.nakshatram, family_members: f.family_members.trim(),
      });
      const updated: SavedDonor = { devotee_name: newName, gotram: f.gotram.trim() || null, nakshatram: f.nakshatram || null, family_members: f.family_members.trim() || null, address: f.address || old?.address };
      setSaved(list => [updated, ...list.filter(x => x.devotee_name !== picked && x.devotee_name !== newName)]);
      setPicked(newName);
      setNewDonor(false);
    } catch { /* the donation still goes ahead with the corrected details */ }
  };
  const next = () => {
    if (stepMissing) { setError(stepMissing); return; }
    if (step === 2) void saveEditedDonor();
    go((step + 1) as 2 | 3 | 4);
  };
  const missing = amount < 1 ? 'Enter the donation amount.'
    : !f.donor_name.trim() ? 'Enter the donor name.'
      : f.mobile.trim() && !mobileOk ? 'Enter a valid 10-digit mobile, or leave it empty.'
        : needsKyc && f.aadhaar_number.replace(/\s/g, '').length !== 12 && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(f.pan_number) ? `Enter Aadhaar or PAN (required above ₹${KYC_THRESHOLD.toLocaleString('en-IN')}).`
          : needsKyc && f.address.trim().length < 10 ? `Enter the address (required above ₹${KYC_THRESHOLD.toLocaleString('en-IN')}).`
            : !method ? 'Choose the payment method.'
              : method === 'cash' && !cash ? 'Confirm the cash has been received.'
                : method === 'card' && reference.trim().length < 4 ? 'Enter the card slip / approval number.'
                  : method === 'UPI' && reference.trim().length < 6 ? 'Enter the UPI transaction / UTR number.'
                    : '';

  const printIssued = async (d: Donation, priest: boolean) => {
    setPrintMsg('Printing…');
    try {
      await printDonationReceipt(d, print.slipFormat, { withPriestSlip: priest });
      setPrintMsg(priest && d.announce ? 'Receipt and priest slip sent to the printer.' : 'Receipt sent to the printer.');
    } catch { setPrintMsg('Could not print. Use the Print buttons.'); }
  };

  const save = async () => {
    if (missing) { setError(missing); return; }
    setBusy(true); setError('');
    try {
      const { donation } = await api.post<{ donation: Donation }>('/api/admin/donations', {
        purpose, amount, donor_name: withTitle(f.title, f.donor_name),
        mobile: f.mobile.replace(/\D/g, '').slice(-10) || null,
        gotram: f.gotram.trim() || null, nakshatram: f.nakshatram || null, family_members: f.family_members.trim() || null,
        address: f.address.trim() || null,
        pan_number: needsKyc ? f.pan_number || null : null, aadhaar_number: needsKyc ? f.aadhaar_number.replace(/\s/g, '') || null : null,
        announce: anna && announce, announce_date: anna && announce ? announceDate : null,
        payment_mode: method, payment_reference: reference.trim(), cash_received: cash, notes: notes.trim() || null,
      });
      setIssued(donation);
      onCreated(donation);
      // Ticked "announce" → the priest's slip comes out with the receipt; otherwise only the receipt.
      if (print.autoPrintTicket) void printIssued(donation, true);
    } catch (e) {
      setError(errMsg(e, 'Could not record the donation. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setIssued(null); setPrintMsg(''); setF(EMPTY); setAmountText(''); setAnnounce(false); setAnnounceDate(todayISO());
    setStep(1); setSaved([]); setPicked(''); setNewDonor(false); setLookup('idle');
    setMethod(null); setCash(false); setReference(''); setNotes(''); setError('');
  };

  if (issued) {
    return (
      <div className={`${cardCls} max-w-xl mx-auto text-center space-y-4`} style={cardStyle}>
        <CheckCircle2 size={40} className="mx-auto text-emerald-600" />
        <div>
          <p className="font-serif text-2xl text-warm-cream">Donation recorded</p>
          <p className="mt-1 font-mono text-lg text-sacred-red">No. {issued.receipt_no} · {issued.receipt_ref}</p>
        </div>
        <p className="text-sm text-warm-cream/70">{issued.donor_name} · {donationPurposeLabel(issued.purpose)} · <b>{formatINR(issued.amount)}</b> by {issued.payment_mode}</p>
        {issued.announce && <p className="inline-flex items-center gap-1.5 text-xs text-sacred-red"><Megaphone size={13} /> Names announced during Anna Prasadam on {fmtDay(issued.announce_date!)}</p>}
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <button type="button" onClick={() => printIssued(issued, false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase">
            <Printer size={15} /> Print receipt
          </button>
          {issued.announce && (
            <button type="button" onClick={() => printPriestSlip(issued, print.slipFormat)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-warm-cream text-xs font-ui tracking-widest uppercase" style={fieldStyle}>
              <Megaphone size={15} /> Priest slip
            </button>
          )}
          <button type="button" onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-warm-cream text-xs font-ui tracking-widest uppercase" style={fieldStyle}>
            <Plus size={15} /> New donation
          </button>
        </div>
        {printMsg && <p className="text-[11px] text-warm-cream/50">{printMsg}</p>}
      </div>
    );
  }

  const pays: { key: Pay; label: string; Icon: typeof Banknote }[] = [
    { key: 'card', label: 'Card', Icon: CreditCard }, { key: 'cash', label: 'Cash', Icon: Banknote }, { key: 'UPI', label: 'UPI', Icon: Smartphone },
  ];
  return (
    <div className={step === 4 ? 'grid gap-4 max-w-xl mx-auto' : 'grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] lg:items-start'}>
      <div className="min-w-0 space-y-4">
        <nav aria-label="Donation steps" className="flex items-center gap-2 rounded-2xl border px-3 py-2.5" style={cardStyle}>
          {(['Mobile', 'Donor', 'Donation', 'Payment'] as const).map((label, i) => {
            const n = (i + 1) as 1 | 2 | 3 | 4;
            const on = n === step, done = n < step;
            return (
              <div key={label} className={`flex items-center gap-2 ${on ? 'flex-[1_0_auto]' : 'flex-1 min-w-0'}`}>
                <button type="button" disabled={!done} onClick={() => go(n)} aria-current={on ? 'step' : undefined}
                  className={`flex items-center gap-2 min-w-0 text-sm ${on ? 'text-warm-cream font-semibold' : 'text-warm-cream/55'}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${on ? 'bg-sacred-red text-white' : done ? 'bg-emerald-600 text-white' : 'border text-warm-cream/60'}`}
                    style={on || done ? undefined : fieldStyle}>{done ? <Check size={14} /> : n}</span>
                  <span className={on ? 'whitespace-nowrap' : 'hidden sm:inline truncate'}>{label}</span>
                </button>
                {i < 3 && <span className={`h-0.5 flex-1 min-w-3 rounded-full ${done ? 'bg-emerald-600' : 'bg-black/10'}`} />}
              </div>
            );
          })}
        </nav>

        <section key={step} className={`${cardCls} step-in space-y-5`} style={cardStyle} hidden={step === 4}>
          {step === 1 && (
            <div className="space-y-3">
              <label className={`${labelCls} max-w-sm`}>Donor mobile · loads saved details
                <span className="relative block">
                  <input inputMode="numeric" autoFocus autoComplete="off" className={`${fieldCls} mt-1 pr-9 text-lg tabular-nums`} style={fieldStyle}
                    value={f.mobile} maxLength={14} onChange={e => set('mobile', e.target.value)} placeholder="10-digit mobile"
                    onKeyDown={e => { if (e.key === 'Enter') next(); }} />
                  {lookup === 'loading' && <Loader2 size={15} className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 animate-spin text-warm-cream/40" />}
                </span>
              </label>
              {lookup === 'done' && (
                <p className="text-[11px] text-warm-cream/55">
                  {saved.length ? `${saved.length} saved donor${saved.length === 1 ? '' : 's'} on this number. Pick one to fill in the details.` : 'No earlier bookings or donations on this number.'}
                </p>
              )}
              {saved.length > 0 && (
                <SavedDonorPicker variant="admin" list={saved} picked={picked} onNew={() => { startNew(); go(2); }} onEdit={editDonor} onDelete={onDeleteDonor}
                  onPick={d => { pickDonor(d); setNewDonor(false); go(3); }} />
              )}
              {!f.mobile.trim() && (
                <button type="button" onClick={() => { startNew(); go(2); }} className="text-xs text-warm-cream/60 hover:text-warm-cream underline">
                  No mobile number? Continue without it
                </button>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              {saved.length > 0 && !newDonor ? (
                <SavedDonorPicker variant="admin" list={saved} picked={picked} onNew={startNew} onEdit={editDonor} onDelete={onDeleteDonor} onPick={d => { pickDonor(d); go(3); }} />
              ) : (
                <>
                  {saved.length > 0 && <button type="button" onClick={() => setNewDonor(false)} className="text-xs text-sacred-red hover:underline">← Saved donors</button>}
                  <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red">{picked ? 'Edit donor details · printed on the receipt' : 'Printed on the receipt'}</p>
                  <TitlePicker variant="admin" value={f.title} onChange={t => set('title', t)} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={labelCls}>Donor name *<input autoFocus className={`${fieldCls} mt-1`} style={fieldStyle} value={f.donor_name} maxLength={120} onChange={e => set('donor_name', e.target.value)} /></label>
                    <label className={labelCls}>Gotram<input className={`${fieldCls} mt-1`} style={fieldStyle} value={f.gotram} maxLength={80} onChange={e => set('gotram', e.target.value)} /></label>
                    <label className={labelCls}>Nakshatram
                      <select className={`${fieldCls} mt-1 [&>option]:bg-white`} style={fieldStyle} value={f.nakshatram} onChange={e => set('nakshatram', e.target.value)}>
                        <option value="">—</option>{NAKSHATRAS.map(n => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className={labelCls}>Also in the names of (family, in memory of…)
                    <textarea rows={2} className={`${fieldCls} mt-1`} style={fieldStyle} value={f.family_members} maxLength={500} onChange={e => set('family_members', e.target.value)} />
                  </label>
                  <label className={labelCls}>Address
                    <textarea rows={2} className={`${fieldCls} mt-1`} style={fieldStyle} value={f.address} maxLength={500} onChange={e => set('address', e.target.value)} />
                  </label>
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <p className={labelCls}>Donation for *</p>
                <div className="flex flex-wrap gap-2">
                  {DONATION_PURPOSES.map(p => (
                    <button key={p.key} type="button" aria-pressed={purpose === p.key} onClick={() => setPurpose(p.key)}
                      className={`min-h-[44px] px-4 rounded-full border text-sm font-semibold transition-colors ${purpose === p.key ? 'bg-sacred-red border-sacred-red text-white' : 'bg-white text-warm-cream/80'}`}
                      style={purpose === p.key ? undefined : fieldStyle}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className={labelCls}>Amount (₹) *</p>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {QUICK.map(q => (
                    <button key={q} type="button" onClick={() => setAmountText(String(q))}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold tabular-nums ${amount === q ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/70'}`}
                      style={amount === q ? undefined : fieldStyle}>{formatINR(q)}</button>
                  ))}
                </div>
                <input type="number" min="1" step="1" inputMode="decimal" aria-label="Amount" className={`${fieldCls} max-w-xs text-lg font-semibold tabular-nums`} style={fieldStyle}
                  value={amountText} onChange={e => setAmountText(e.target.value)} placeholder="Any amount" onKeyDown={e => { if (e.key === 'Enter') next(); }} />
                {amount > 0 && <p className="mt-1 text-[11px] italic text-warm-cream/50">{amountInWords(amount)}</p>}
              </div>
              {needsKyc && (
                <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                  <p className="sm:col-span-2 text-xs text-amber-800 font-semibold">Above ₹{KYC_THRESHOLD.toLocaleString('en-IN')}: Aadhaar or PAN and address are required.</p>
                  <label className={labelCls}>PAN<input className={`${fieldCls} mt-1 font-mono uppercase`} style={fieldStyle} maxLength={10} value={f.pan_number} onChange={e => set('pan_number', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="ABCDE1234F" /></label>
                  <label className={labelCls}>Aadhaar<input inputMode="numeric" className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} maxLength={14} value={f.aadhaar_number} onChange={e => set('aadhaar_number', e.target.value.replace(/[^\d\s]/g, ''))} placeholder="0000 0000 0000" /></label>
                  <label className={`${labelCls} sm:col-span-2`}>Address *<textarea rows={2} className={`${fieldCls} mt-1`} style={fieldStyle} value={f.address} maxLength={500} onChange={e => set('address', e.target.value)} /></label>
                </div>
              )}
              {anna && (
                <div className={`rounded-xl border p-3 ${announce ? 'border-sacred-red bg-sacred-red/[0.04]' : ''}`} style={announce ? undefined : fieldStyle}>
                  <label className="flex items-start gap-2.5 text-sm text-warm-cream cursor-pointer">
                    <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#A02D23]" checked={announce} onChange={e => setAnnounce(e.target.checked)} />
                    <span>
                      <span className="flex items-center gap-1.5 font-semibold"><Megaphone size={15} className="text-sacred-red" /> Announce names during Anna Prasadam</span>
                      <span className="block text-[11px] text-warm-cream/55">Ticked: a slip with the names is printed for the priest. Not ticked: only the donor's receipt.</span>
                    </span>
                  </label>
                  {announce && (
                    <label className={`${labelCls} mt-3 max-w-xs`}>Announce on
                      <input type="date" className={`${fieldCls} mt-1`} style={fieldStyle} value={announceDate} min={todayISO()} onChange={e => setAnnounceDate(e.target.value || todayISO())} />
                    </label>
                  )}
                </div>
              )}
            </div>
          )}

          {error && step < 4 && <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700"><AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}</p>}
          <div className="flex items-center gap-3">
            {step > 1 && <button type="button" onClick={() => go((step - 1) as 1 | 2 | 3)} className="px-4 py-2.5 rounded-xl border text-sm font-semibold text-warm-cream" style={fieldStyle}>← Back</button>}
            <button type="button" onClick={next} disabled={!!stepMissing}
              className="ml-auto px-6 py-2.5 rounded-xl bg-sacred-red hover:bg-[#8a261e] text-white text-sm font-semibold disabled:opacity-40">
              {step === 1 ? (f.mobile.trim() ? 'Next: Donor' : 'Skip: no mobile') : step === 2 ? 'Next: Donation' : 'Next: Payment'} →
            </button>
          </div>
          {stepMissing && <p className="text-right text-xs text-warm-cream/55">{stepMissing}</p>}
        </section>
      </div>

      <section className={`${cardCls} space-y-4 lg:sticky lg:top-4`} style={cardStyle}>
        <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red">{step === 4 ? '4 · Summary & payment' : 'Summary'}</p>
        <div className="rounded-xl px-4 py-3 text-sm space-y-1" style={{ background: 'var(--at-surface-2)' }}>
          <div className="flex gap-3"><span className="w-16 shrink-0 text-warm-cream/55">Mobile</span><span className="font-medium text-warm-cream tabular-nums">{mobileOk ? mobile10 : '—'}</span></div>
          <div className="flex gap-3"><span className="w-16 shrink-0 text-warm-cream/55">Donor</span><span className="min-w-0 truncate font-medium text-warm-cream">{f.donor_name.trim() ? withTitle(f.title, f.donor_name) : '—'}</span></div>
          {f.gotram.trim() && <div className="flex gap-3"><span className="w-16 shrink-0 text-warm-cream/55">Gotram</span><span className="font-medium text-warm-cream">{f.gotram}</span></div>}
          <div className="flex gap-3"><span className="w-16 shrink-0 text-warm-cream/55">For</span><span className="font-medium text-warm-cream">{donationPurposeLabel(purpose)}{anna && announce ? ' · announce' : ''}</span></div>
          <div className="flex items-baseline justify-between pt-2 mt-1 border-t" style={{ borderColor: 'var(--at-border-dim)' }}>
            <span className="text-xs text-warm-cream/60">Amount</span><b className="text-2xl text-warm-cream tabular-nums">{formatINR(amount)}</b>
          </div>
        </div>
        {step === 4 && (<div className="step-in space-y-4">
        <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-3 gap-1 rounded-xl border p-1" style={fieldStyle}>
          {pays.map(({ key, label, Icon }) => (
            <button key={key} type="button" role="radio" aria-checked={method === key} onClick={() => { setMethod(key); setCash(false); setReference(''); }}
              className={`flex items-center justify-center gap-1.5 h-10 rounded-lg text-sm font-semibold ${method === key ? 'bg-sacred-red text-white' : 'text-warm-cream/70 hover:bg-black/[0.04]'}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        {method === 'cash' && (
          <label className="flex items-center gap-2 text-sm text-warm-cream cursor-pointer">
            <input type="checkbox" checked={cash} onChange={e => setCash(e.target.checked)} className="w-4 h-4" /> I have received <b>{formatINR(amount)}</b> in cash.
          </label>
        )}
        {method === 'card' && (
          <label className={labelCls}>Card slip / approval no. *
            <input className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} value={reference} maxLength={64} onChange={e => setReference(e.target.value)} />
          </label>
        )}
        {method === 'UPI' && (
          <div className="flex gap-3 items-start">
            {qr && <QrExpand src={qr} alt={`UPI QR to pay ${formatINR(amount)}`} amount={formatINR(amount)} payee={payment.upi_payee_name} upiId={payment.upi_id} className="w-32 h-32 rounded-lg border bg-white p-1" style={fieldStyle} />}
            <label className={`${labelCls} flex-1`}>UPI transaction / UTR no. *
              <input className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} value={reference} maxLength={64} onChange={e => setReference(e.target.value)} placeholder="e.g. 412345678901" />
            </label>
          </div>
        )}
        <label className={labelCls}>Note (optional)
          <input className={`${fieldCls} mt-1`} style={fieldStyle} value={notes} maxLength={1000} onChange={e => setNotes(e.target.value)} />
        </label>
        {error && <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700"><AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}</p>}
        <button type="button" onClick={save} disabled={busy || !!missing}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-sacred-red hover:bg-[#8a261e] text-white text-sm font-semibold disabled:opacity-40">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <HandHeart size={16} />} Record donation{amount > 0 ? ` · ${formatINR(amount)}` : ''}
        </button>
        {missing && <p className="text-xs text-center text-warm-cream/55">{missing}</p>}
        <button type="button" onClick={() => go(3)} className="w-full text-center text-xs text-warm-cream/60 hover:text-warm-cream">← Back to donation</button>
        </div>)}
      </section>
    </div>
  );
}

// ── Donations list ───────────────────────────────────────────────────────────
function DonationsList({ refreshKey, canDelete }: { refreshKey: number; canDelete: boolean }) {
  const [range, setRange] = useState({ from: todayISO(), to: todayISO() });
  const [purpose, setPurpose] = useState<'all' | DonationPurpose>('all');
  const [status, setStatus] = useState<'all' | Donation['status']>('all');
  const [list, setList] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [announceDay, setAnnounceDay] = useState(todayISO());
  const [listBusy, setListBusy] = useState(false);
  const print = usePrintSettings();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (range.from) q.set('from', range.from);
      if (range.to) q.set('to', range.to);
      const r = await api.get<{ donations: Donation[] }>(`/api/admin/donations?${q}`);
      setList(r.donations); setError('');
    } catch (e) { setError(errMsg(e, 'Could not load donations.')); }
    setLoading(false);
  }, [range]);
  useEffect(() => { void load(); }, [load, refreshKey]);

  const shown = useMemo(() => list.filter(d => (purpose === 'all' || d.purpose === purpose) && (status === 'all' || d.status === status)), [list, purpose, status]);
  const totals = useMemo(() => {
    const t: Record<string, number> = { general: 0, anna_prasada: 0, goseva: 0, all: 0, pending: 0 };
    for (const d of list) {
      if (d.status === 'approved') { t[d.purpose] += d.amount; t.all += d.amount; }
      if (d.status === 'pending') t.pending += d.amount;
    }
    return t;
  }, [list]);

  const patch = async (d: Donation, body: Record<string, unknown>) => {
    setBusyId(d.id);
    try {
      const r = await api.patch<{ donation: Donation }>(`/api/admin/donations/${d.id}`, body);
      setList(l => l.map(x => (x.id === d.id ? r.donation : x)));
      setError('');
      return r.donation;
    } catch (e) { setError(errMsg(e, 'Could not update the donation.')); return null; }
    finally { setBusyId(''); }
  };
  const toggleAnnounce = async (d: Donation) => {
    const next = await patch(d, { announce: !d.announce, announce_date: d.announce_date ?? todayISO() });
    // Ticking it prints the priest's slip straight away.
    if (next?.announce) void printPriestSlip(next, print.slipFormat);
  };
  const remove = async (d: Donation) => {
    if (!window.confirm(`Delete donation ${d.receipt_ref} (${formatINR(d.amount)} from ${d.donor_name})?`)) return;
    setBusyId(d.id);
    try { await api.del(`/api/admin/donations/${d.id}`); setList(l => l.filter(x => x.id !== d.id)); }
    catch (e) { setError(errMsg(e, 'Could not delete.')); }
    finally { setBusyId(''); }
  };
  const printList = async () => {
    setListBusy(true);
    try {
      const r = await api.get<{ donations: Donation[] }>(`/api/admin/donations?announce_date=${announceDay}`);
      await printAnnouncementList([...r.donations].reverse(), announceDay, print.slipFormat === 'thermal' ? 'thermal' : 'a4');
    } catch (e) { setError(errMsg(e, 'Could not print the list.')); }
    finally { setListBusy(false); }
  };

  const btn = 'inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] text-warm-cream hover:border-spiritual-gold/60 disabled:opacity-40';
  return (
    <div className="space-y-4">
      <div className={`${cardCls} flex flex-wrap items-end gap-3`} style={cardStyle}>
        <DateRangePicker from={range.from} to={range.to} label="Received" onChange={setRange} />
        <select aria-label="Purpose" className={`${fieldCls} w-auto [&>option]:bg-white`} style={fieldStyle} value={purpose} onChange={e => setPurpose(e.target.value as typeof purpose)}>
          <option value="all">All purposes</option>{DONATION_PURPOSES.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
        </select>
        <select aria-label="Status" className={`${fieldCls} w-auto [&>option]:bg-white`} style={fieldStyle} value={status} onChange={e => setStatus(e.target.value as typeof status)}>
          <option value="all">All statuses</option><option value="pending">Pending (online)</option><option value="approved">Received</option><option value="rejected">Rejected</option>
        </select>
        <button type="button" onClick={() => void load()} className={btn} style={fieldStyle}><RefreshCw size={13} /> Refresh</button>
        <div className="ml-auto flex flex-wrap items-end gap-2">
          <label className={labelCls}>Announcements for
            <input type="date" className={`${fieldCls} mt-1 w-auto`} style={fieldStyle} value={announceDay} onChange={e => setAnnounceDay(e.target.value || todayISO())} />
          </label>
          <button type="button" onClick={printList} disabled={listBusy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sacred-red text-white text-xs font-semibold disabled:opacity-50">
            {listBusy ? <Loader2 size={14} className="animate-spin" /> : <Megaphone size={14} />} Print priest list
          </button>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
        {([['all', 'Received'], ['anna_prasada', 'Anna Prasada'], ['goseva', 'Goseva'], ['general', 'General'], ['pending', 'Pending (online)']] as const).map(([k, l]) => (
          <div key={k} className="rounded-xl border px-4 py-3" style={cardStyle}>
            <p className="text-[10px] font-ui tracking-widest uppercase text-warm-cream/50">{l}</p>
            <p className="text-lg font-bold tabular-nums text-warm-cream">{formatINR(totals[k])}</p>
          </div>
        ))}
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{error}</p>}
      <div className="rounded-2xl border overflow-x-auto" style={cardStyle}>
        {loading ? <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
          : shown.length === 0 ? <p className="py-10 text-center text-sm text-warm-cream/50">No donations in this range.</p>
            : (
              <table className="w-full text-sm min-w-[860px]">
                <thead><tr className="text-left text-[10px] font-ui tracking-widest uppercase text-warm-cream/50 border-b" style={{ borderColor: 'var(--at-border-dim)' }}>
                  <th className="px-3 py-2.5">Receipt</th><th className="px-3 py-2.5">Donor</th><th className="px-3 py-2.5">For</th>
                  <th className="px-3 py-2.5 text-right">Amount</th><th className="px-3 py-2.5">Payment</th><th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Announce</th><th className="px-3 py-2.5 text-right">Actions</th>
                </tr></thead>
                <tbody>
                  {shown.map(d => (
                    <tr key={d.id} className="border-b last:border-0 align-top" style={{ borderColor: 'var(--at-border-dim)' }}>
                      <td className="px-3 py-2.5"><p className="font-semibold text-warm-cream tabular-nums">No. {d.receipt_no}</p><p className="font-mono text-[11px] text-warm-cream/50">{d.receipt_ref}</p><p className="text-[11px] text-warm-cream/45">{fmtDT(d.created_at)}</p></td>
                      <td className="px-3 py-2.5 max-w-[220px]"><p className="font-medium text-warm-cream">{d.donor_name}</p><p className="text-[11px] text-warm-cream/50">{[d.gotram, d.mobile].filter(Boolean).join(' · ')}</p>{d.family_members && <p className="text-[11px] text-warm-cream/50 truncate" title={d.family_members}>+ {d.family_members}</p>}</td>
                      <td className="px-3 py-2.5 text-warm-cream/80">{donationPurposeLabel(d.purpose)}<p className="text-[11px] text-warm-cream/45">{d.source === 'online' ? 'Website' : `Counter · ${d.created_by ?? ''}`}</p></td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-warm-cream">{formatINR(d.amount)}</td>
                      <td className="px-3 py-2.5 text-warm-cream/80">{d.payment_mode}<p className="font-mono text-[11px] text-warm-cream/45">{d.upi_reference || d.payment_reference || ''}</p></td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wider ${d.status === 'approved' ? 'border-emerald-500/30 text-emerald-700' : d.status === 'pending' ? 'border-amber-500/40 text-amber-700' : 'border-red-500/30 text-red-700'}`}>
                          {d.status === 'approved' ? 'Received' : d.status}
                        </span>
                        {d.status === 'pending' && (
                          <div className="flex gap-1 mt-1.5">
                            <button type="button" disabled={busyId === d.id} onClick={() => patch(d, { status: 'approved' })} className={`${btn} border-emerald-500/40 text-emerald-700`}><Check size={12} /> Verify</button>
                            <button type="button" disabled={busyId === d.id} onClick={() => patch(d, { status: 'rejected' })} className={`${btn} border-red-500/30 text-red-700`}><X size={12} /></button>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {d.purpose === 'anna_prasada' ? (
                          <label className="inline-flex items-center gap-1.5 text-xs text-warm-cream cursor-pointer">
                            <input type="checkbox" className="w-4 h-4 accent-[#A02D23]" disabled={busyId === d.id || d.status === 'rejected'} checked={d.announce} onChange={() => toggleAnnounce(d)} />
                            {d.announce && d.announce_date ? fmtDay(d.announce_date) : 'No'}
                          </label>
                        ) : <span className="text-warm-cream/30">—</span>}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => printDonationReceipt(d, print.slipFormat)} className={btn} style={fieldStyle} title="Print receipt"><Printer size={13} /> Receipt</button>
                          {d.announce && <button type="button" onClick={() => printPriestSlip(d, print.slipFormat)} className={btn} style={fieldStyle} title="Print the priest's slip"><Megaphone size={13} /></button>}
                          {canDelete && <button type="button" disabled={busyId === d.id} onClick={() => remove(d)} className={`${btn} border-red-500/30 text-red-700`} title="Delete"><Trash2 size={13} /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
      </div>
    </div>
  );
}
