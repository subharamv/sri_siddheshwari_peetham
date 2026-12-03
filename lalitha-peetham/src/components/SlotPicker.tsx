// Time-slot choice for a seva on the chosen dates. Shows live "N left" from the API; a slot
// that is full (or closed) on any chosen date can't be picked.
import { useEffect, useState } from 'react';
import { Clock, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../api';
import { fmtSlotTime, daysLabel, type SevaSlot } from '../data';

type Avail = SevaSlot & { remaining: number; full_dates: string[]; closed_dates: string[] };

const fmt = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function SlotPicker({ sevaId, dates, value, onChange, onCount }: {
  sevaId: number;
  dates: string[];
  value: number | null;
  onChange: (slot: { id: number; label: string } | null) => void;
  /** Reports how many active slots the seva has (0 = booking needs no slot). */
  onCount?: (n: number) => void;
}) {
  const [slots, setSlots] = useState<Avail[] | null>(null);
  const [error, setError] = useState('');
  const key = dates.join(',');

  useEffect(() => {
    let cancelled = false;
    setError('');
    // Debounce while the devotee is tapping dates.
    const t = window.setTimeout(() => {
      api.get<{ slots: Avail[] }>(`/api/slots/availability?seva_id=${sevaId}&dates=${key}`)
        .then(r => { if (!cancelled) { setSlots(r.slots); onCount?.(r.slots.length); } })
        .catch(() => { if (!cancelled) setError('Could not check slot availability. Please try again.'); });
    }, 250);
    return () => { cancelled = true; window.clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sevaId, key]);

  // Drop a chosen slot that has become unavailable for the current dates.
  useEffect(() => {
    if (!slots || value == null) return;
    const s = slots.find(x => x.id === value);
    if (!s || s.remaining <= 0) onChange(null);
  }, [slots, value, onChange]);

  if (error) {
    return <p className="flex items-center gap-2 text-sm text-red-700"><AlertCircle size={15} /> {error}</p>;
  }
  if (!slots) {
    return <p className="flex items-center gap-2 text-sm text-stone-500"><Loader2 size={15} className="animate-spin" /> Checking slot availability…</p>;
  }
  if (slots.length === 0) return null;

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Time slot">
      {slots.map(s => {
        const blocked = s.remaining <= 0 || dates.length === 0;
        const on = value === s.id;
        const low = !blocked && s.remaining <= Math.max(3, Math.ceil(s.capacity * 0.1));
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={blocked}
            onClick={() => onChange({ id: s.id, label: `${s.time} · ${s.name}` })}
            className={`text-left rounded-xl border px-4 py-3 transition ${
              on ? 'border-sacred-red bg-sacred-red/5 ring-4 ring-sacred-red/10'
                : blocked ? 'border-stone-200 bg-stone-50 opacity-60 cursor-not-allowed'
                  : 'border-stone-200 bg-white hover:border-stone-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <Clock size={15} className={on ? 'text-sacred-red' : 'text-stone-400'} />
              <span className={`text-sm font-semibold ${on ? 'text-sacred-red' : 'text-ink'}`}>{fmtSlotTime(s.time)}</span>
              <span className="text-sm text-stone-600">{s.name}</span>
            </span>
            <span className={`block mt-1 text-xs ${blocked ? 'text-red-600' : low ? 'text-amber-700' : 'text-emerald-700'}`}>
              {dates.length === 0 ? `Up to ${s.capacity} per day · ${daysLabel(s.available_days)}`
                : s.closed_dates.length ? `Not available on ${s.closed_dates.slice(0, 3).map(fmt).join(', ')}${s.closed_dates.length > 3 ? '…' : ''}`
                  : s.full_dates.length ? `Full on ${s.full_dates.slice(0, 3).map(fmt).join(', ')}${s.full_dates.length > 3 ? '…' : ''}`
                    : `${s.remaining} place${s.remaining === 1 ? '' : 's'} left${dates.length > 1 ? ' on every chosen date' : ''}`}
            </span>
          </button>
        );
      })}
    </div>
  );
}
