// Admin → Account → Payment QR (admins and super admins only).
// Changes the UPI ID the booking form and Admin → Counter QR codes pay to, with no redeploy.
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Loader2, Save, AlertTriangle } from 'lucide-react';
import { api, ApiError } from '../api';
import { loadPaymentSettings, upiPayLink } from '../paymentSettings';

type Settings = { upi_id: string; upi_payee_name: string; updated_at: string | null; updated_by: string | null };

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const labelCls = 'block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60';
const UPI_ID_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

export default function PaymentSettingsCard() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [upiId, setUpiId] = useState('');
  const [payee, setPayee] = useState('');
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api.get<{ settings: Settings }>('/api/admin/settings')
      .then(r => { setSaved(r.settings); setUpiId(r.settings.upi_id); setPayee(r.settings.upi_payee_name); })
      .catch(e => setMsg({ ok: false, text: e instanceof ApiError ? e.message : 'Could not load payment settings.' }));
  }, []);

  const valid = UPI_ID_RE.test(upiId.trim()) && payee.trim().length >= 2;
  const changed = !!saved && (upiId.trim() !== saved.upi_id || payee.trim() !== saved.upi_payee_name);

  // ₹1 test QR for the entered UPI ID, so an admin can check it before saving.
  useEffect(() => {
    if (!valid) { setPreview(''); return; }
    QRCode.toDataURL(upiPayLink({ upi_id: upiId.trim(), upi_payee_name: payee.trim() }, 1, 'Test payment'), { margin: 1, width: 240 })
      .then(setPreview).catch(() => setPreview(''));
  }, [upiId, payee, valid]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) { setMsg({ ok: false, text: 'Enter a valid UPI ID (for example name@hdfcbank) and payee name.' }); return; }
    if (!window.confirm(`All devotee payments will go to ${upiId.trim()} from now on. Continue?`)) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await api.patch<{ settings: Settings }>('/api/admin/settings', { upi_id: upiId.trim(), upi_payee_name: payee.trim() });
      setSaved(r.settings);
      void loadPaymentSettings(true);
      setMsg({ ok: true, text: 'Saved. New bookings now show this UPI ID in the QR.' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not save. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="w-full max-w-md rounded-2xl border p-6 space-y-4" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 grid place-items-center rounded-xl bg-sacred-red text-white"><QrCode size={17} /></span>
        <div>
          <p className="font-serif text-xl text-warm-cream">Payment QR</p>
          <p className="text-xs text-warm-cream/50">The UPI ID that the booking form and counter QR codes pay to.</p>
        </div>
      </div>

      {!saved && !msg ? <Loader2 className="animate-spin text-warm-cream/40" /> : (
        <>
          <label className={labelCls}>UPI ID
            <input className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} value={upiId} maxLength={320} spellCheck={false} autoComplete="off"
              onChange={e => setUpiId(e.target.value)} placeholder="name@hdfcbank" />
          </label>
          <label className={labelCls}>Payee name (shown on the booking form and in UPI apps)
            <input className={`${fieldCls} mt-1`} style={fieldStyle} value={payee} maxLength={60} onChange={e => setPayee(e.target.value)} />
          </label>

          {preview && (
            <div className="flex items-center gap-4">
              <img src={preview} alt={`Test QR for ₹1 to ${upiId.trim()}`} width={120} height={120} className="w-28 h-28 rounded-lg border bg-white p-1" style={fieldStyle} />
              <p className="text-xs text-warm-cream/60">Test QR for <b>₹1</b>. Scan it with a UPI app and check the payee is correct before saving.</p>
            </div>
          )}
          {changed && (
            <p className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" /> After saving, every new payment goes to this UPI ID. Double-check it.
            </p>
          )}
          {msg && <p role="status" className={`text-xs ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.text}</p>}
          {saved?.updated_by && <p className="text-[11px] text-warm-cream/40">Last changed by {saved.updated_by}{saved.updated_at ? ` · ${new Date(saved.updated_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}` : ''}</p>}

          <button type="submit" disabled={busy || !changed || !valid}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save
          </button>
        </>
      )}
    </form>
  );
}
