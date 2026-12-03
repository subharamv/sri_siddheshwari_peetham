// Admin → Account → Ticket numbering (admins and super admins only).
// Sets the prefix and the starting number for counter ticket numbers, with no redeploy.
import { useEffect, useState } from 'react';
import { Ticket, Loader2, Save } from 'lucide-react';
import { api, ApiError } from '../api';

type Settings = { prefix: string; start: number };

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const labelCls = 'block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60';
const PREFIX_RE = /^[A-Za-z0-9 _./-]{0,12}$/;

export default function TicketSettingsCard() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [prefix, setPrefix] = useState('');
  const [start, setStart] = useState('1');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api.get<{ settings: Settings }>('/api/admin/ticket-settings')
      .then(r => { setSaved(r.settings); setPrefix(r.settings.prefix); setStart(String(r.settings.start)); })
      .catch(e => setMsg({ ok: false, text: e instanceof ApiError ? e.message : 'Could not load ticket settings.' }));
  }, []);

  const startNum = Number(start);
  const valid = PREFIX_RE.test(prefix.trim()) && Number.isInteger(startNum) && startNum >= 1 && startNum <= 999999;
  const changed = !!saved && (prefix.trim() !== saved.prefix || startNum !== saved.start);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) { setMsg({ ok: false, text: 'Prefix: up to 12 letters, numbers or - _ . /   Start: a whole number from 1 to 999999.' }); return; }
    setBusy(true);
    setMsg(null);
    try {
      const r = await api.patch<{ settings: Settings }>('/api/admin/ticket-settings', { ticket_prefix: prefix.trim(), ticket_start: startNum });
      setSaved(r.settings);
      setMsg({ ok: true, text: 'Saved. The next counter tickets use this prefix and numbering.' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not save. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="w-full max-w-md rounded-2xl border p-6 space-y-4" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 grid place-items-center rounded-xl bg-sacred-red text-white"><Ticket size={17} /></span>
        <div>
          <p className="font-serif text-xl text-warm-cream">Ticket numbering</p>
          <p className="text-xs text-warm-cream/50">Prefix and starting number for counter ticket numbers.</p>
        </div>
      </div>

      {!saved && !msg ? <Loader2 className="animate-spin text-warm-cream/40" /> : (
        <>
          <label className={labelCls}>Prefix (optional)
            <input className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} value={prefix} maxLength={12} spellCheck={false} autoComplete="off"
              onChange={e => setPrefix(e.target.value)} placeholder="e.g. SLP-" />
          </label>
          <label className={labelCls}>Starting number
            <input className={`${fieldCls} mt-1 font-mono`} style={fieldStyle} type="number" inputMode="numeric" min={1} max={999999} value={start}
              onChange={e => setStart(e.target.value)} />
          </label>
          <p className="text-xs text-warm-cream/60">
            Next ticket will read: <b>Siva Abhishekam Ticket No. {prefix.trim()}{valid ? Math.max(startNum, 1) : '…'}</b>
            <br />Numbers count up for each seva. If tickets already go past the starting number, numbering continues from the last one, so numbers are never repeated. Tickets already issued keep their number.
          </p>
          {msg && <p role="status" className={`text-xs ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.text}</p>}
          <button type="submit" disabled={busy || !changed || !valid}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save
          </button>
        </>
      )}
    </form>
  );
}
