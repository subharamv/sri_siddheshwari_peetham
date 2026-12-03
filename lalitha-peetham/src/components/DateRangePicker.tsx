// Date-range filter: one button that opens a popover with quick presets (All time, Today,
// Last 7 days, This month…) and a two-month calendar for a custom range.
// Values are local ISO days ('YYYY-MM-DD'); '' means open-ended.
import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s: string) => new Date(`${s}T00:00:00`);
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmt = (s: string, withYear = true) =>
  parse(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) });

type Range = { from: string; to: string };
type Preset = { key: string; label: string; range: () => Range };

const PRESETS: Preset[] = [
  { key: 'all', label: 'All time', range: () => ({ from: '', to: '' }) },
  { key: 'today', label: 'Today', range: () => { const t = iso(new Date()); return { from: t, to: t }; } },
  { key: 'yesterday', label: 'Yesterday', range: () => { const y = iso(addDays(new Date(), -1)); return { from: y, to: y }; } },
  { key: '7d', label: 'Last 7 days', range: () => ({ from: iso(addDays(new Date(), -6)), to: iso(new Date()) }) },
  { key: '30d', label: 'Last 30 days', range: () => ({ from: iso(addDays(new Date(), -29)), to: iso(new Date()) }) },
  { key: 'month', label: 'This month', range: () => { const n = new Date(); return { from: iso(new Date(n.getFullYear(), n.getMonth(), 1)), to: iso(new Date(n.getFullYear(), n.getMonth() + 1, 0)) }; } },
  { key: 'lastMonth', label: 'Last month', range: () => { const n = new Date(); return { from: iso(new Date(n.getFullYear(), n.getMonth() - 1, 1)), to: iso(new Date(n.getFullYear(), n.getMonth(), 0)) }; } },
  { key: 'year', label: 'This year', range: () => { const y = new Date().getFullYear(); return { from: `${y}-01-01`, to: `${y}-12-31` }; } },
];

const presetFor = (r: Range) => PRESETS.find(p => { const x = p.range(); return x.from === r.from && x.to === r.to; });

/** Short text for the trigger button. */
export function rangeLabel(r: Range) {
  const p = presetFor(r);
  if (p) return p.label;
  if (r.from && r.to) {
    if (r.from === r.to) return fmt(r.from);
    const sameYear = r.from.slice(0, 4) === r.to.slice(0, 4);
    return `${fmt(r.from, !sameYear)} – ${fmt(r.to)}`;
  }
  if (r.from) return `From ${fmt(r.from)}`;
  if (r.to) return `Until ${fmt(r.to)}`;
  return 'All time';
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function Month({ year, month, draft, hover, onPick, onHover }: {
  year: number; month: number; draft: Range; hover: string;
  onPick: (d: string) => void; onHover: (d: string) => void;
}) {
  const today = iso(new Date());
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: first.getDay() }, () => null),
    ...Array.from({ length: days }, (_, i) => iso(new Date(year, month, i + 1))),
  ];
  // While choosing the end date, preview the range up to the hovered day.
  let lo = draft.from, hi = draft.to;
  if (draft.from && !draft.to && hover) [lo, hi] = hover < draft.from ? [hover, draft.from] : [draft.from, hover];

  return (
    <div className="w-[15.5rem]">
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map(w => <span key={w} className="h-7 grid place-items-center text-[10px] font-ui tracking-wider uppercase text-warm-cream/40">{w}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5" onMouseLeave={() => onHover('')}>
        {cells.map((d, i) => {
          if (!d) return <span key={`b${i}`} />;
          const isStart = d === lo, isEnd = d === hi;
          const inRange = !!lo && !!hi && d > lo && d < hi;
          const edge = isStart || isEnd;
          const band = (inRange || (edge && lo && hi && lo !== hi));
          return (
            <span key={d} className={`relative h-9 ${band ? 'bg-sacred-red/10' : ''} ${band && isStart ? 'rounded-l-full' : ''} ${band && isEnd ? 'rounded-r-full' : ''}`}>
              <button type="button" onClick={() => onPick(d)} onMouseEnter={() => onHover(d)}
                aria-label={parse(d).toDateString()} aria-pressed={edge}
                className={`absolute inset-0 mx-auto w-9 grid place-items-center rounded-full text-sm tabular-nums transition-colors
                  ${edge ? 'bg-sacred-red text-white font-semibold shadow-sm' : inRange ? 'text-warm-cream' : 'text-warm-cream/80 hover:bg-black/5'}
                  ${d === today && !edge ? 'ring-1 ring-sacred-red/50 font-semibold text-sacred-red' : ''}`}>
                {Number(d.slice(8))}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function DateRangePicker({ from, to, onChange, label, className = '' }: {
  from: string; to: string;
  /** Optional prefix on the button, e.g. "Booked". */
  label?: string;
  onChange: (r: Range) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Range>({ from, to });
  const [hover, setHover] = useState('');
  const [view, setView] = useState(() => { const d = from ? parse(from) : new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const ref = useRef<HTMLDivElement>(null);

  // Reset the draft to the applied range each time the popover opens.
  useEffect(() => {
    if (!open) return;
    setDraft({ from, to });
    setHover('');
    // Open on the start month; with no range, show last month + this month.
    const now = new Date();
    const left = from ? parse(from) : new Date(now.getFullYear(), now.getMonth() - 1, 1);
    setView({ y: left.getFullYear(), m: left.getMonth() });
  }, [open, from, to]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const pick = (d: string) => setDraft(r => {
    if (!r.from || r.to) return { from: d, to: '' };      // start a new range
    return d < r.from ? { from: d, to: r.from } : { from: r.from, to: d };
  });

  const apply = (r: Range) => { onChange(r); setOpen(false); };
  const active = useMemo(() => presetFor({ from, to })?.key, [from, to]);
  const draftPreset = presetFor(draft)?.key;
  const shift = (n: number) => setView(v => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const second = new Date(view.y, view.m + 1, 1);
  const monthTitle = (y: number, m: number) => new Date(y, m, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const isSet = !!(from || to);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className={`flex items-center rounded-lg border bg-white ${open ? 'border-spiritual-gold/60 ring-2 ring-spiritual-gold/15' : ''}`}
        style={open ? undefined : { borderColor: 'var(--at-border-input)' }}>
        <button type="button" onClick={() => setOpen(o => !o)} aria-haspopup="dialog" aria-expanded={open}
          className="flex h-[38px] min-w-0 flex-1 items-center gap-2 px-3 text-sm text-left">
          <CalendarDays size={15} className={isSet ? 'text-sacred-red shrink-0' : 'text-warm-cream/40 shrink-0'} />
          {label && <span className="shrink-0 text-xs font-semibold text-warm-cream/60">{label}</span>}
          <span className={`truncate ${isSet ? 'text-warm-cream font-medium' : 'text-warm-cream/70'}`}>{rangeLabel({ from, to })}</span>
          {!isSet && <ChevronDown size={14} className="ml-auto shrink-0 text-warm-cream/40" />}
        </button>
        {isSet && (
          <button type="button" onClick={() => onChange({ from: '', to: '' })} aria-label="Clear dates" title="Clear dates"
            className="mr-1.5 p-1 rounded-md text-warm-cream/40 hover:text-sacred-red hover:bg-sacred-red/10"><X size={14} /></button>
        )}
      </div>

      {open && (
        <div role="dialog" aria-label="Choose dates"
          className="z-50 rounded-2xl border bg-white shadow-2xl fixed inset-x-4 bottom-4 max-h-[85vh] overflow-y-auto sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-max sm:max-h-none sm:overflow-visible"
          style={{ borderColor: 'var(--at-border-dim)' }}>
          <div className="flex flex-col sm:flex-row">
            {/* Presets */}
            <div className="flex sm:flex-col gap-1 overflow-x-auto p-2 sm:w-40 border-b sm:border-b-0 sm:border-r" style={{ borderColor: 'var(--at-border-dim)' }}>
              {PRESETS.map(p => (
                <button key={p.key} type="button" onClick={() => apply(p.range())}
                  className={`shrink-0 text-left px-3 py-2 rounded-lg text-sm whitespace-nowrap ${active === p.key ? 'bg-sacred-red/10 text-sacred-red font-semibold' : 'text-warm-cream/75 hover:bg-black/5'}`}>
                  {p.label}
                </button>
              ))}
              <span className={`shrink-0 px-3 py-2 rounded-lg text-sm whitespace-nowrap ${!active ? 'bg-sacred-red/10 text-sacred-red font-semibold' : 'text-warm-cream/40'}`}>Custom</span>
            </div>

            {/* Calendar */}
            <div className="p-4">
              <div className="flex items-center mb-2">
                <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="p-1.5 rounded-lg text-warm-cream/60 hover:bg-black/5"><ChevronLeft size={16} /></button>
                <div className="flex-1 grid md:grid-cols-2 md:gap-6 text-center">
                  <p className="font-serif text-base text-warm-cream">{monthTitle(view.y, view.m)}</p>
                  <p className="hidden md:block font-serif text-base text-warm-cream">{monthTitle(second.getFullYear(), second.getMonth())}</p>
                </div>
                <button type="button" onClick={() => shift(1)} aria-label="Next month" className="p-1.5 rounded-lg text-warm-cream/60 hover:bg-black/5"><ChevronRight size={16} /></button>
              </div>
              <div className="flex gap-6">
                <Month year={view.y} month={view.m} draft={draft} hover={hover} onPick={pick} onHover={setHover} />
                <div className="hidden md:block">
                  <Month year={second.getFullYear()} month={second.getMonth()} draft={draft} hover={hover} onPick={pick} onHover={setHover} />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t flex flex-wrap items-center gap-2" style={{ borderColor: 'var(--at-border-dim)' }}>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`px-2.5 py-1.5 rounded-md border tabular-nums ${draft.from ? 'text-warm-cream' : 'text-warm-cream/40'}`} style={{ borderColor: 'var(--at-border-input)' }}>
                    {draft.from ? fmt(draft.from) : 'Start date'}
                  </span>
                  <span className="text-warm-cream/40">→</span>
                  <span className={`px-2.5 py-1.5 rounded-md border tabular-nums ${draft.to ? 'text-warm-cream' : 'text-warm-cream/40'}`} style={{ borderColor: 'var(--at-border-input)' }}>
                    {draft.to ? fmt(draft.to) : draft.from ? 'Pick end date' : 'End date'}
                  </span>
                  {draftPreset && <span className="text-warm-cream/40">· {PRESETS.find(p => p.key === draftPreset)!.label}</span>}
                </div>
                <div className="ml-auto flex gap-2">
                  <button type="button" onClick={() => setOpen(false)}
                    className="px-3 py-1.5 rounded-lg border text-xs text-warm-cream/70" style={{ borderColor: 'var(--at-border-input)' }}>Cancel</button>
                  <button type="button" disabled={!draft.from}
                    onClick={() => apply({ from: draft.from, to: draft.to || draft.from })}
                    className="px-4 py-1.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] disabled:opacity-40 text-white text-xs font-ui tracking-widest uppercase">Apply</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
