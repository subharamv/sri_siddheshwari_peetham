// Saved donors / devotees for a mobile number (from earlier bookings and donations, GET /api/devotees).
// Tapping one fills the form; the pencil opens the form pre-filled to correct the details; "New donor" starts an empty one. Used on /donate and Admin → Donations.
import { CheckCircle2, UserPlus, ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { splitTitle } from '../data';

export type SavedDonor = {
  devotee_name: string; gotram: string | null; nakshatram: string | null; family_members: string | null; address?: string | null;
  /** Only returned to signed-in staff (GET /api/admin/devotees). */
  aadhaar_number?: string | null; pan_number?: string | null;
};

export default function SavedDonorPicker({ list, picked, onPick, onNew, onEdit, onDelete, variant = 'site' }: {
  list: SavedDonor[];
  /** Name of the profile currently filled in ('' = none / new donor). */
  picked: string;
  onPick: (d: SavedDonor) => void;
  onNew: () => void;
  /** Open the donor form filled with this profile so the details can be corrected. */
  onEdit?: (d: SavedDonor) => void;
  /** Remove this saved profile from the list for this mobile (asks first). */
  onDelete?: (d: SavedDonor) => void;
  variant?: 'site' | 'admin';
}) {
  const site = variant === 'site';
  const card = (on: boolean) => site
    ? `w-full text-left flex items-center gap-3 p-4 rounded-2xl border transition ${on ? 'border-sacred-red bg-sacred-red/5 ring-4 ring-sacred-red/10' : 'border-stone-200 bg-white hover:border-sacred-red/40 hover:bg-sacred-red/5'}`
    : `w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition ${on ? 'border-sacred-red bg-sacred-red/5 ring-1 ring-sacred-red' : 'bg-white hover:border-spiritual-gold/50'}`;
  const style = (on: boolean) => (site || on ? undefined : { borderColor: 'var(--at-border-input)' });
  const name = site ? 'font-semibold text-ink' : 'text-sm font-semibold text-warm-cream';
  const act = `inline-flex items-center gap-1 rounded-lg border bg-white font-medium ${site ? 'min-h-[34px] px-3 text-xs' : 'min-h-[30px] px-2.5 text-[11px]'}`;
  const sub = site ? 'text-xs text-stone-500' : 'text-[11px] text-warm-cream/50';
  return (
    <div className={`grid gap-2.5 ${site ? '' : 'sm:grid-cols-2'}`}>
      {list.map(d => {
        const on = picked === d.devotee_name;
        return (
          <div key={d.devotee_name} className="relative">
          <button type="button" aria-pressed={on} onClick={() => onPick(d)} className={`${card(on)} ${onEdit || onDelete ? (site ? 'pb-14' : 'pb-11') : ''}`} style={style(on)}>
            <span className={`${site ? 'w-10 h-10 text-lg' : 'w-8 h-8'} shrink-0 grid place-items-center rounded-full bg-spiritual-gold/15 text-[#8a6d12] font-serif font-bold`}>
              {splitTitle(d.devotee_name).name.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate ${name}`}>{d.devotee_name}</span>
              <span className={`block truncate ${sub}`}>{[d.gotram, d.nakshatram].filter(Boolean).join(' · ') || 'No gotram / nakshatram saved'}</span>
              {d.family_members && <span className={`block truncate ${sub}`}>+ {d.family_members}</span>}
            </span>
            {on ? <CheckCircle2 size={17} className="shrink-0 text-sacred-red" /> : <ArrowRight size={16} className={`shrink-0 ${site ? 'text-stone-300' : 'text-warm-cream/30'}`} />}
          </button>
          {(onEdit || onDelete) && (
            <span className={`absolute flex gap-2 ${site ? 'left-[4.25rem] bottom-3' : 'left-[3.25rem] bottom-2.5'}`}>
              {onEdit && (
                <button type="button" onClick={() => onEdit(d)} aria-label={`Edit ${d.devotee_name}`}
                  className={`${act} ${site ? 'border-stone-200 text-stone-600 hover:border-sacred-red/40 hover:text-sacred-red' : 'text-warm-cream/70 hover:text-sacred-red'}`}
                  style={site ? undefined : { borderColor: 'var(--at-border-input)' }}>
                  <Pencil size={12} /> Edit
                </button>
              )}
              {onDelete && (
                <button type="button" onClick={() => { if (window.confirm(`Remove ${d.devotee_name} from the saved donors on this number?`)) onDelete(d); }} aria-label={`Delete ${d.devotee_name}`}
                  className={`${act} border-red-200 text-red-700 hover:bg-red-50`}>
                  <Trash2 size={12} /> Delete
                </button>
              )}
            </span>
          )}
          </div>
        );
      })}
      <button type="button" onClick={onNew}
        className={`flex items-center justify-center gap-2 border-2 border-dashed ${site ? 'p-4 rounded-2xl border-stone-200 text-stone-500 hover:border-sacred-red/40 hover:text-sacred-red' : 'px-3 py-2.5 rounded-xl text-xs text-warm-cream/60 hover:text-warm-cream'}`}
        style={site ? undefined : { borderColor: 'var(--at-border-input)' }}>
        <UserPlus size={16} /> New donor
      </button>
    </div>
  );
}
