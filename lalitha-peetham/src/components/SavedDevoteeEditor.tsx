// Inline "edit saved devotee" form, used on the booking form (devotee) and Admin → Counter (staff).
// Saves to /api/devotees/update or /api/admin/devotees/update: renames or corrects the saved
// profile for the quick-pick list. Booking records are not changed.
import { useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { api, ApiError } from '../api';
import { NAKSHATRAS, splitTitle, withTitle, type NameTitle } from '../data';
import TitlePicker from './TitlePicker';

export type SavedDevotee = { devotee_name: string; gotram: string | null; nakshatram: string | null; family_members: string | null };

export default function SavedDevoteeEditor({ devotee, mobile, endpoint, variant = 'public', onSaved, onCancel }: {
  devotee: SavedDevotee;
  mobile: string;
  endpoint: '/api/devotees/update' | '/api/admin/devotees/update';
  variant?: 'public' | 'admin';
  onSaved: (updated: SavedDevotee, oldName: string) => void;
  onCancel: () => void;
}) {
  const start = splitTitle(devotee.devotee_name);
  const [title, setTitle] = useState<NameTitle>(start.title);
  const [name, setName] = useState(start.name);
  const [gotram, setGotram] = useState(devotee.gotram ?? '');
  const [nakshatram, setNakshatram] = useState(devotee.nakshatram ?? '');
  const [family, setFamily] = useState(devotee.family_members ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pub = variant === 'public';
  const field = pub
    ? 'w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-ink text-sm shadow-sm focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10 placeholder-stone-400'
    : 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50';
  const fieldStyle = pub ? undefined : { borderColor: 'var(--at-border-input)' };
  const label = pub
    ? 'block font-ui text-[10px] tracking-[0.15em] uppercase text-stone-600 mb-1.5 font-semibold'
    : 'block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1';

  // Nakshatram saved by older bookings may not match the list exactly: keep it selectable.
  const options = nakshatram && !NAKSHATRAS.includes(nakshatram) ? [nakshatram, ...NAKSHATRAS] : NAKSHATRAS;

  const save = async () => {
    if (!name.trim()) { setError('Please enter the devotee name.'); return; }
    setBusy(true);
    setError('');
    try {
      const res = await api.post<{ devotee: SavedDevotee }>(endpoint, {
        mobile, old_name: devotee.devotee_name, devotee_name: withTitle(title, name),
        gotram: gotram.trim(), nakshatram, family_members: family.trim(),
      });
      onSaved(res.devotee, devotee.devotee_name);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the changes. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="group" aria-label={`Edit ${devotee.devotee_name}`}
      className={pub ? 'p-4 rounded-2xl border border-sacred-red/30 bg-sacred-red/[0.03] space-y-3' : 'sm:col-span-2 rounded-lg border border-sacred-red/40 bg-sacred-red/5 p-3 space-y-2.5'}>
      <p className={pub ? 'font-semibold text-ink' : 'text-xs font-semibold text-warm-cream'}>Edit saved devotee</p>
      <div>
        <p className={label}>Title</p>
        <TitlePicker variant={variant} value={title} onChange={setTitle} />
      </div>
      <div className={`grid ${pub ? 'gap-3' : 'gap-2.5'} sm:grid-cols-2`}>
        <label className={label}>Devotee name *
          <input className={`${field} mt-1 font-normal normal-case tracking-normal`} style={fieldStyle} value={name} maxLength={110} onChange={e => setName(e.target.value)} />
        </label>
        <label className={label}>Gotram
          <input className={`${field} mt-1 font-normal normal-case tracking-normal`} style={fieldStyle} value={gotram} maxLength={80} onChange={e => setGotram(e.target.value)} />
        </label>
        <label className={label}>Nakshatram
          <select className={`${field} mt-1 font-normal normal-case tracking-normal`} style={fieldStyle} value={nakshatram} onChange={e => setNakshatram(e.target.value)}>
            <option value="">—</option>
            {options.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className={label}>Family members
          <input className={`${field} mt-1 font-normal normal-case tracking-normal`} style={fieldStyle} value={family} maxLength={500} onChange={e => setFamily(e.target.value)} />
        </label>
      </div>
      <p className={pub ? 'text-xs text-stone-500' : 'text-[11px] text-warm-cream/50'}>Updates the saved details for future bookings. Earlier bookings and slips stay as they were.</p>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={busy}
          className={pub ? 'inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-300 bg-white text-xs font-semibold text-stone-600'
            : 'inline-flex items-center gap-1 px-3 py-1.5 rounded-md border text-xs text-warm-cream/70'} style={fieldStyle}>
          <X size={14} /> Cancel
        </button>
        <button type="button" onClick={save} disabled={busy}
          className={pub ? 'inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-semibold disabled:opacity-60'
            : 'inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-sacred-red hover:bg-[#8a261e] text-white text-xs disabled:opacity-60'}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save changes
        </button>
      </div>
    </div>
  );
}
