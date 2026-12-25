// Homam participation members: when the box is ticked, family members can be added to the homam.
// Each member's gotra namam is chanted, at the participation price per member per seva date.
// Used on the booking form (variant "site") and Admin → Counter (variant "admin").
import { Plus, Trash2, Users } from 'lucide-react';
import { formatINR, type Participant } from '../data';

export default function ParticipantsEditor({ enabled, onEnabledChange, value, onChange, rate, dates, participation, variant = 'site' }: {
  enabled: boolean;
  onEnabledChange: (on: boolean) => void;
  value: Participant[];
  onChange: (list: Participant[]) => void;
  /** Price per member per seva date; null = participation not offered for this homam. */
  rate: number | null;
  /** Number of seva dates (each member is charged for every date). */
  dates: number;
  /** The booked seva is itself a "Homam Participation" (members are in addition to the devotee). */
  participation?: boolean;
  variant?: 'site' | 'admin';
}) {
  if (rate == null) return null;
  const site = variant === 'site';
  const box = site ? 'rounded-2xl border border-spiritual-gold/50 bg-[#fffaf0] p-4' : 'rounded-xl border p-4';
  const boxStyle = site ? undefined : { borderColor: 'var(--at-border-dim)', background: 'var(--at-surface-2)' };
  const input = site
    ? 'w-full min-w-0 bg-white border border-stone-300 rounded-xl px-3 py-2 text-sm text-ink focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10'
    : 'w-full min-w-0 px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50';
  const inputStyle = site ? undefined : { borderColor: 'var(--at-border-input)' };
  const text = site ? 'text-ink' : 'text-warm-cream';
  const muted = site ? 'text-stone-500' : 'text-warm-cream/55';
  const named = value.filter(p => p.name.trim()).length;
  const extra = rate * named * Math.max(1, dates);

  const set = (i: number, patch: Partial<Participant>) => onChange(value.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const toggle = (on: boolean) => {
    onEnabledChange(on);
    if (on && value.length === 0) onChange([{ name: '', gotram: '' }]);
  };

  return (
    <div className={box} style={boxStyle}>
      <label className={`flex items-start gap-3 cursor-pointer ${text}`}>
        <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#A02D23]" checked={enabled} onChange={e => toggle(e.target.checked)} />
        <span>
          <span className="flex items-center gap-1.5 text-sm font-semibold"><Users size={15} className="text-sacred-red" />
            {participation ? 'Add more participation members' : 'Add homam participation members'}
          </span>
          <span className={`block text-xs mt-0.5 ${muted}`}>
            Their gotra namam is chanted during the homam · {formatINR(rate)} per member{dates > 1 ? ' per date' : ''}
          </span>
        </span>
      </label>

      {enabled && (
        <div className="mt-3 space-y-2">
          {value.map((p, i) => (
            <div key={i} className="grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,0.8fr)_auto] items-center gap-2">
              <span className={`text-xs tabular-nums text-right ${muted}`}>{i + 1}.</span>
              <input className={input} style={inputStyle} value={p.name} maxLength={120} placeholder="Member name"
                aria-label={`Participation member ${i + 1} name`} onChange={e => set(i, { name: e.target.value })} />
              <input className={input} style={inputStyle} value={p.gotram ?? ''} maxLength={80} placeholder="Gotram"
                aria-label={`Participation member ${i + 1} gotram`} onChange={e => set(i, { gotram: e.target.value })} />
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove member ${i + 1}`}
                className={`p-2 rounded-lg hover:text-red-600 hover:bg-red-50 ${muted}`}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {value.length < 30 && (
              <button type="button" onClick={() => onChange([...value, { name: '', gotram: '' }])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-dashed border-sacred-red/40 text-xs font-semibold text-sacred-red hover:bg-sacred-red/5">
                <Plus size={14} /> Add member
              </button>
            )}
            <span className={`ml-auto text-sm tabular-nums ${text}`}>
              {named} member{named === 1 ? '' : 's'}{dates > 1 ? ` × ${dates} dates` : ''} × {formatINR(rate)} = <b className="text-sacred-red">{formatINR(extra)}</b>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
