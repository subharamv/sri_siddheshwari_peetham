// Public donations page (/donate): General Donation, Anna Prasada seva or Goseva, any amount.
// The donor's details are printed on the receipt. Paid by UPI; the temple office verifies the UTR
// (Admin → Donations) and the receipt then shows "Received".
import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import QRCode from 'qrcode';
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, HandHeart, IndianRupee, Loader2, Pencil, Printer, QrCode, Smartphone, Soup, Landmark, Milk } from 'lucide-react';
import { api, ApiError } from '../api';
import {
  DONATION_PURPOSES, KYC_THRESHOLD, NAKSHATRAS, formatINR, withTitle, donationPurposeLabel,
  splitTitle, type Donation, type DonationPurpose, type NameTitle,
} from '../data';
import TitlePicker from '../components/TitlePicker';
import QrExpand from '../components/QrExpand';
import SavedDonorPicker, { type SavedDonor } from '../components/SavedDonorPicker';
import SiteHeaderV2 from '../components/SiteHeaderV2';
import { SiteFooter } from './HomePage';
import { usePaymentSettings, upiPayLink } from '../paymentSettings';
import { amountInWords, printDonationReceipt } from '../donationPrint';

const inputCls = 'w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-ink text-sm shadow-sm focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10 transition placeholder-stone-400';
const labelCls = 'block font-ui text-[10px] tracking-[0.15em] uppercase text-stone-600 mb-1.5 font-semibold';
const cardCls = 'rounded-3xl bg-white border border-stone-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(120,53,15,0.12)]';
const QUICK = [116, 516, 1116, 2116, 5116, 10116];
const STEPS = ['Mobile', 'Donor', 'Donation', 'Pay'] as const;
const ICONS: Record<DonationPurpose, typeof Landmark> = { general: Landmark, anna_prasada: Soup, goseva: Milk };

const EMPTY = {
  title: '' as NameTitle, donor_name: '', mobile: '', email: '', gotram: '', nakshatram: '', family_members: '',
  address: '', pan_number: '', aadhaar_number: '', upi_reference: '',
};

export default function DonatePage() {
  const initialPurpose = (() => {
    const p = new URLSearchParams(window.location.search).get('purpose');
    return DONATION_PURPOSES.some(x => x.key === p) ? (p as DonationPurpose) : 'general';
  })();
  const [purpose, setPurpose] = useState<DonationPurpose>(initialPurpose);
  const [amountText, setAmountText] = useState('');
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Donation | null>(null);
  const [printing, setPrinting] = useState(false);
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => setF(x => ({ ...x, [k]: v }));

  const amount = Math.round((Number(amountText) || 0) * 100) / 100;
  const needsKyc = amount > KYC_THRESHOLD;
  const payment = usePaymentSettings();
  const upiLink = useMemo(() => (amount > 0 ? upiPayLink(payment, amount, `Donation ${donationPurposeLabel(purpose)}`) : ''), [amount, payment, purpose]);
  const [qr, setQr] = useState('');
  useEffect(() => {
    if (!upiLink) { setQr(''); return; }
    let cancelled = false;
    QRCode.toDataURL(upiLink, { margin: 1, width: 352, errorCorrectionLevel: 'M' })
      .then(u => { if (!cancelled) setQr(u); }).catch(() => { if (!cancelled) setQr(''); });
    return () => { cancelled = true; };
  }, [upiLink]);

  // ── Steps: 0 Mobile → 1 Donor (saved or new) → 2 Donation → 3 Pay ──
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState<SavedDonor[]>([]);
  const [newDonor, setNewDonor] = useState(false);
  const [picked, setPicked] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const mobile10 = f.mobile.replace(/\D/g, '').slice(-10);
  const go = (i: number) => { setError(''); setStep(i); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const pickDonor = (d: SavedDonor) => {
    const { title, name } = splitTitle(d.devotee_name);
    setF(x => ({ ...x, title, donor_name: name, gotram: d.gotram ?? '', nakshatram: d.nakshatram ?? '', family_members: d.family_members ?? '', address: d.address ?? x.address }));
    setPicked(d.devotee_name);
  };
  const editDonor = (d: SavedDonor) => { pickDonor(d); setNewDonor(true); };
  const deleteDonor = async (d: SavedDonor) => {
    try {
      await api.post('/api/devotees/hide', { mobile: mobile10, devotee_name: d.devotee_name });
      const rest = saved.filter(x => x.devotee_name !== d.devotee_name);
      setSaved(rest);
      if (picked === d.devotee_name) setF(x => ({ ...x, title: '', donor_name: '', gotram: '', nakshatram: '', family_members: '', address: '' }));
      if (picked === d.devotee_name) setPicked('');
      if (rest.length === 0) setNewDonor(true);
    } catch (e) { setError(e instanceof ApiError ? e.message : 'Could not remove the saved donor.'); }
  };
  const startNew = () => {
    setF(x => ({ ...x, title: '', donor_name: '', gotram: '', nakshatram: '', family_members: '', address: '' }));
    setPicked(''); setNewDonor(true);
  };
  const lookup = async () => {
    setLookingUp(true);
    try {
      const r = await api.get<{ devotees: SavedDonor[] }>(`/api/devotees?mobile=${mobile10}`);
      setSaved(r.devotees ?? []);
      setNewDonor((r.devotees ?? []).length === 0);
    } catch { setSaved([]); setNewDonor(true); }
    setLookingUp(false);
    go(1);
  };

  const stepProblem = (i: number): string => {
    if (i === 0 && !/^[6-9]\d{9}$/.test(mobile10)) return 'Please enter a valid 10-digit mobile number.';
    if (i === 1 && !f.donor_name.trim()) return saved.length && !newDonor ? 'Choose a donor, or add a new donor.' : 'Please enter the donor name.';
    if (i === 2) {
      if (amount < 1) return 'Please enter the donation amount.';
      if (needsKyc) {
        const hasAadhaar = f.aadhaar_number.replace(/\s/g, '').length === 12;
        const hasPan = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(f.pan_number);
        if (!hasAadhaar && !hasPan) return `Please enter Aadhaar or PAN (required for donations above ₹${KYC_THRESHOLD.toLocaleString('en-IN')}).`;
        if (f.address.trim().length < 10) return `Please enter your address (required for donations above ₹${KYC_THRESHOLD.toLocaleString('en-IN')}).`;
      }
    }
    if (i === 3 && f.upi_reference.trim().length < 6) return 'Please enter the UPI transaction / UTR number after paying.';
    return '';
  };
  const problem = () => {
    for (let i = 0; i <= 3; i++) { const p = stepProblem(i); if (p) { setStep(i); return p; } }
    return '';
  };


  // Leaving the donor form after "Edit" on a saved donor: save the corrections to that saved
  // profile too, so the next lookup on this mobile shows them (bookings/receipts are not changed).
  const saveEditedDonor = async () => {
    if (!picked || !newDonor || mobile10.length !== 10) return;
    const newName = withTitle(f.title, f.donor_name);
    const old = saved.find(x => x.devotee_name === picked);
    if (old && old.devotee_name === newName && (old.gotram ?? '') === f.gotram.trim() && (old.nakshatram ?? '') === f.nakshatram
      && (old.family_members ?? '') === f.family_members.trim()) return;
    try {
      await api.post('/api/devotees/update', {
        mobile: mobile10, old_name: picked, devotee_name: newName,
        gotram: f.gotram.trim(), nakshatram: f.nakshatram, family_members: f.family_members.trim(),
      });
      const updated: SavedDonor = { devotee_name: newName, gotram: f.gotram.trim() || null, nakshatram: f.nakshatram || null, family_members: f.family_members.trim() || null, address: f.address || old?.address };
      setSaved(list => [updated, ...list.filter(x => x.devotee_name !== picked && x.devotee_name !== newName)]);
      setPicked(newName);
      setNewDonor(false);
    } catch { /* the donation still goes ahead with the corrected details */ }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      const p = stepProblem(step);
      if (p) { setError(p); return; }
      if (step === 0) { void lookup(); return; }
      if (step === 1) void saveEditedDonor();
      go(step + 1);
      return;
    }
    const p = problem();
    if (p) { setError(p); return; }
    setBusy(true); setError('');
    try {
      const { donation } = await api.post<{ donation: Donation }>('/api/donations', {
        purpose, amount,
        donor_name: withTitle(f.title, f.donor_name),
        mobile: mobile10,
        email: f.email.trim() || null, gotram: f.gotram.trim() || null, nakshatram: f.nakshatram || null,
        family_members: f.family_members.trim() || null, address: f.address.trim() || null,
        pan_number: needsKyc ? f.pan_number || null : null,
        aadhaar_number: needsKyc ? f.aadhaar_number.replace(/\s/g, '') || null : null,
        upi_reference: f.upi_reference.trim(),
      });
      setDone(donation);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e2) {
      setError(e2 instanceof ApiError && e2.status < 500 ? e2.message : 'We could not record your donation right now. Please try again, or call the temple office.');
    } finally {
      setBusy(false);
    }
  };

  const print = async (fmt: 'a4' | 'a5') => {
    if (!done) return;
    setPrinting(true);
    try { await printDonationReceipt(done, fmt); } finally { setPrinting(false); }
  };

  return (
    <div className="relative bg-cream text-ink min-h-screen">
      <SiteHeaderV2 />
      <Helmet>
        <title>Donate — Sri Lalitha Peetam</title>
        <meta name="description" content="Donate to Sri Lalitha Peetam: General Donation, Anna Prasada Seva or Goseva. Pay by UPI and get a receipt with your name and gotram." />
      </Helmet>
      <section className="bg-gradient-to-b from-white to-cream border-t border-stone-200/70">
        <div className="max-w-4xl mx-auto px-4 pt-36 md:pt-40 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-sacred-red/8 text-sacred-red px-3.5 py-1.5 mb-4">
              <HandHeart size={14} /><p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase">Donations · విరాళాలు</p>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-ink">Make a Donation</h1>
            <p className="mt-3 text-stone-600 max-w-xl mx-auto">Give any amount towards the Peetam, Anna Prasadam or Goseva. Your name and gotram are printed on the receipt.</p>
          </div>

          {done ? (
            <div className={`${cardCls} rounded-[32px] p-8 sm:p-12 text-center`}>
              <span className="mx-auto mb-5 w-16 h-16 grid place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></span>
              <h2 className="font-serif text-3xl font-bold">Thank you for your donation</h2>
              <p className="mt-3 text-stone-600 max-w-lg mx-auto">
                Your {donationPurposeLabel(done.purpose)} of <b className="text-ink">{formatINR(done.amount)}</b> has been recorded.
                The temple office will verify the UPI payment and confirm it.
              </p>
              <div className="mt-7 inline-block rounded-2xl bg-cream border border-spiritual-gold/40 px-6 py-4">
                <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase text-stone-500">Receipt reference</p>
                <p className="font-mono text-2xl font-semibold text-sacred-red mt-1 select-all">{done.receipt_ref}</p>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" disabled={printing} onClick={() => print('a4')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white font-ui text-xs font-semibold tracking-widest uppercase">
                  {printing ? <Loader2 size={16} className="animate-spin" /> : <Printer size={16} />} Print / save receipt (A4)
                </button>
                <button type="button" disabled={printing} onClick={() => print('a5')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-stone-300 bg-white hover:text-sacred-red font-ui text-xs font-semibold tracking-widest uppercase">
                  <Printer size={16} /> A5
                </button>
              </div>
              <button type="button" onClick={() => { setDone(null); setF(EMPTY); setAmountText(''); setStep(0); setSaved([]); setPicked(''); setNewDonor(false); }}
                className="mt-5 px-6 py-3 rounded-full border border-stone-300 bg-white hover:text-sacred-red font-ui text-xs font-semibold tracking-widest uppercase">
                Make another donation
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className={`${cardCls} rounded-[32px] p-5 sm:p-8`}>
              <ol className="flex items-center gap-2 mb-7" aria-label="Donation steps">
                {STEPS.map((label, i) => {
                  const on = i === step, done = i < step;
                  return (
                    <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
                      <button type="button" disabled={!done} onClick={() => go(i)} aria-current={on ? 'step' : undefined}
                        className="flex items-center gap-2 disabled:cursor-default">
                        <span className={`w-8 h-8 shrink-0 grid place-items-center rounded-full text-xs font-bold ${on ? 'bg-sacred-red text-white' : done ? 'bg-emerald-600 text-white' : 'border border-stone-300 text-stone-400'}`}>
                          {done ? <Check size={15} strokeWidth={3} /> : i + 1}
                        </span>
                        <span className={`hidden sm:inline text-sm font-semibold ${on ? 'text-sacred-red' : done ? 'text-ink' : 'text-stone-400'}`}>{label}</span>
                      </button>
                      {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded-full ${done ? 'bg-emerald-600' : 'bg-stone-200'}`} />}
                    </li>
                  );
                })}
              </ol>

              {step === 0 && (
                <div className="max-w-sm">
                  <p className="font-serif text-xl font-semibold mb-1">Enter your mobile number</p>
                  <p className="text-sm text-stone-500 mb-4">We'll fill in your details from earlier bookings and donations.</p>
                  <label className={labelCls} htmlFor="dn-mobile">Mobile *</label>
                  <input id="dn-mobile" type="tel" inputMode="numeric" autoFocus className={`${inputCls} text-lg tabular-nums`} value={f.mobile} maxLength={14}
                    onChange={e => set('mobile', e.target.value)} autoComplete="tel" placeholder="10-digit mobile" />
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <p className="font-serif text-xl font-semibold">{saved.length && !newDonor ? 'Who is donating?' : picked ? 'Edit donor details' : 'Donor details'}</p>
                  {saved.length > 0 && !newDonor ? (
                    <SavedDonorPicker list={saved} picked={picked} onNew={startNew} onEdit={editDonor} onDelete={d => void deleteDonor(d)}
                      onPick={d => { pickDonor(d); go(2); }} />
                  ) : (
                    <>
                      {saved.length > 0 && <button type="button" onClick={() => setNewDonor(false)} className="text-sm text-sacred-red hover:underline">← Back to saved donors</button>}
                      <div><p className={labelCls}>Title</p><TitlePicker value={f.title} onChange={t => set('title', t)} /></div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls} htmlFor="dn-name">Donor name *</label>
                          <input id="dn-name" className={inputCls} value={f.donor_name} maxLength={120} onChange={e => set('donor_name', e.target.value)} autoComplete="name" />
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="dn-gotram">Gotram</label>
                          <input id="dn-gotram" className={inputCls} value={f.gotram} maxLength={80} onChange={e => set('gotram', e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="dn-nak">Nakshatram</label>
                          <select id="dn-nak" className={`${inputCls} lp-select appearance-none pr-9`} value={f.nakshatram} onChange={e => set('nakshatram', e.target.value)}>
                            <option value="">Select</option>
                            {NAKSHATRAS.map(n => <option key={n} value={n}>{n}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="dn-email">Email</label>
                          <input id="dn-email" type="email" className={inputCls} value={f.email} maxLength={160} onChange={e => set('email', e.target.value)} autoComplete="email" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls} htmlFor="dn-family">Also in the names of <span className="normal-case tracking-normal font-normal text-stone-400">(family members, in memory of…)</span></label>
                          <input id="dn-family" className={inputCls} value={f.family_members} maxLength={500} onChange={e => set('family_members', e.target.value)} placeholder="Names, separated by commas" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls} htmlFor="dn-address">Address</label>
                          <input id="dn-address" className={inputCls} value={f.address} maxLength={500} onChange={e => set('address', e.target.value)} autoComplete="street-address" />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-7">
                  <fieldset>
                    <legend className={labelCls}>Donation for *</legend>
                    <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
                      {DONATION_PURPOSES.map(p => {
                        const on = purpose === p.key;
                        const Icon = ICONS[p.key];
                        return (
                          <button key={p.key} type="button" role="radio" aria-checked={on} onClick={() => setPurpose(p.key)}
                            className={`text-left rounded-2xl border p-4 transition ${on ? 'border-sacred-red bg-sacred-red/5 ring-4 ring-sacred-red/10' : 'border-stone-200 bg-white hover:border-stone-300'}`}>
                            <span className={`w-10 h-10 mb-2 grid place-items-center rounded-xl ${on ? 'bg-sacred-red text-white' : 'bg-cream text-stone-500'}`}><Icon size={18} /></span>
                            <span className={`block text-sm font-semibold ${on ? 'text-sacred-red' : 'text-ink'}`}>{p.label}</span>
                            <span className="block text-xs text-stone-500">{p.te}</span>
                            <span className="block text-xs text-stone-500 mt-1 leading-relaxed">{p.note}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className={labelCls}>Amount (₹) *</legend>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {QUICK.map(q => (
                        <button key={q} type="button" onClick={() => setAmountText(String(q))} aria-pressed={amount === q}
                          className={`px-4 py-2 rounded-full border text-sm font-semibold tabular-nums transition ${amount === q ? 'bg-sacred-red border-sacred-red text-white' : 'border-stone-300 bg-white hover:border-sacred-red/40 hover:text-sacred-red'}`}>
                          {formatINR(q)}
                        </button>
                      ))}
                    </div>
                    <div className="relative max-w-xs">
                      <IndianRupee size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input type="number" min="1" step="1" inputMode="decimal" aria-label="Amount in rupees" className={`${inputCls} pl-9 text-lg font-semibold tabular-nums`}
                        value={amountText} onChange={e => setAmountText(e.target.value)} placeholder="Any amount" />
                    </div>
                    {amount > 0 && <p className="mt-2 text-xs text-stone-500 italic">{amountInWords(amount)}</p>}
                  </fieldset>
                  {needsKyc && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
                      <p className="text-sm text-amber-800 mb-3 flex items-start gap-2"><AlertCircle size={16} className="mt-0.5 shrink-0" /> For donations above ₹{KYC_THRESHOLD.toLocaleString('en-IN')}, Aadhaar or PAN and your address are required.</p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls} htmlFor="dn-pan">PAN</label>
                          <input id="dn-pan" className={`${inputCls} uppercase font-mono`} maxLength={10} value={f.pan_number}
                            onChange={e => set('pan_number', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="ABCDE1234F" />
                        </div>
                        <div>
                          <label className={labelCls} htmlFor="dn-aadhaar">Aadhaar</label>
                          <input id="dn-aadhaar" inputMode="numeric" className={inputCls} maxLength={14} value={f.aadhaar_number}
                            onChange={e => set('aadhaar_number', e.target.value.replace(/[^\d\s]/g, ''))} placeholder="0000 0000 0000" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls} htmlFor="dn-address2">Address *</label>
                          <input id="dn-address2" className={inputCls} value={f.address} maxLength={500} onChange={e => set('address', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { title: 'Donor', to: 1, lines: [withTitle(f.title, f.donor_name), `+91 ${mobile10}`, [f.gotram, f.nakshatram].filter(Boolean).join(' · '), f.family_members && `Also: ${f.family_members}`] },
                      { title: 'Donation', to: 2, lines: [donationPurposeLabel(purpose), formatINR(amount), amountInWords(amount)] },
                    ].map(c => (
                      <div key={c.title} className="rounded-2xl border border-stone-200 bg-cream/60 p-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-stone-500">{c.title}</p>
                          <button type="button" onClick={() => go(c.to)} className="inline-flex items-center gap-1 text-xs font-medium text-sacred-red hover:underline"><Pencil size={12} /> Edit</button>
                        </div>
                        {c.lines.filter(Boolean).map((l, i) => <p key={i} className={i === 0 ? 'font-semibold text-ink' : 'text-sm text-stone-600'}>{l}</p>)}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-stone-200 bg-cream p-5">
                    <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red mb-3">Pay {formatINR(amount)} by UPI</p>
                    {qr ? (
                      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                        <QrExpand src={qr} alt={`UPI QR code to pay ${formatINR(amount)}`} amount={formatINR(amount)} payee={payment.upi_payee_name} upiId={payment.upi_id} className="w-40 h-40 rounded-xl bg-white p-1.5 border border-stone-200" />
                        <div className="text-center sm:text-left">
                          <p className="text-sm text-stone-600">Scan with any UPI app; the amount is filled in.</p>
                          <p className="mt-2 font-bold text-ink">{payment.upi_payee_name}</p>
                          <p className="font-mono text-sm text-sacred-red break-all">{payment.upi_id}</p>
                          <a href={upiLink} className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sacred-red text-white text-sm sm:hidden"><Smartphone size={15} /> Pay in UPI app</a>
                        </div>
                      </div>
                    ) : <p className="flex items-center gap-2 text-sm text-stone-500"><QrCode size={20} /> Preparing the QR code…</p>}
                    <label className={`${labelCls} mt-4`} htmlFor="dn-utr">UPI transaction / UTR no. *</label>
                    <input id="dn-utr" className={`${inputCls} max-w-sm`} value={f.upi_reference} maxLength={64} onChange={e => set('upi_reference', e.target.value)} placeholder="e.g. 412345678901" />
                    <p className="mt-2 text-xs text-stone-500">After paying, enter the transaction (UTR) number shown in your payment app.</p>
                  </div>
                </div>
              )}

              {error && (
                <div role="alert" className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                </div>
              )}
              <div className="mt-8 flex items-center gap-3">
                {step > 0 && (
                  <button type="button" onClick={() => go(step - 1)}
                    className="inline-flex items-center gap-2 px-5 py-4 rounded-full border border-stone-300 bg-white font-ui text-xs font-semibold tracking-[0.2em] uppercase">
                    <ArrowLeft size={15} /> Back
                  </button>
                )}
                <button type="submit" disabled={busy || lookingUp}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white font-ui text-xs font-semibold tracking-[0.25em] uppercase shadow-lg shadow-sacred-red/25">
                  {busy || lookingUp ? <Loader2 size={16} className="animate-spin" /> : step === 3 ? <HandHeart size={16} /> : null}
                  {step < 3 ? <>{lookingUp ? 'Looking up…' : 'Continue'} {!lookingUp && <ArrowRight size={15} />}</>
                    : busy ? 'Submitting…' : `Confirm donation · ${formatINR(amount)}`}
                </button>
              </div>
              <p className="mt-3 text-center text-xs text-stone-400">Step {step + 1} of {STEPS.length}</p>
            </form>
          )}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
