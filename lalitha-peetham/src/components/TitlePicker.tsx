// Sri / Smt / Kumari choice shown before the devotee name (booking form and Admin → Counter).
// Optional: clicking the selected title again clears it.
import { NAME_TITLES, type NameTitle } from '../data';

export default function TitlePicker({ value, onChange, variant = 'public' }: {
  value: NameTitle;
  onChange: (t: NameTitle) => void;
  variant?: 'public' | 'admin';
}) {
  const base = variant === 'public'
    ? 'px-3.5 py-2 rounded-xl border text-sm shadow-sm transition'
    : 'px-3 py-1.5 rounded-lg border text-xs';
  return (
    <div role="radiogroup" aria-label="Title" className="flex flex-wrap gap-2">
      {NAME_TITLES.map(t => {
        const on = value === t.key;
        return (
          <button key={t.key} type="button" role="radio" aria-checked={on} onClick={() => onChange(on ? '' : t.key)}
            className={`${base} ${on ? 'bg-sacred-red border-sacred-red text-white' : variant === 'public'
              ? 'bg-white border-stone-300 text-ink hover:border-sacred-red/50' : 'text-warm-cream/80 hover:border-spiritual-gold/50'}`}
            style={!on && variant === 'admin' ? { borderColor: 'var(--at-border-input)' } : undefined}>
            <span className="font-semibold">{t.key}</span> <span className={on ? 'opacity-80' : 'opacity-60'}>{t.te}</span>
          </button>
        );
      })}
    </div>
  );
}
