// Month calendar for picking several seva dates at once. Click a day to add/remove it;
// shift-click selects every day between the last clicked day and this one.
import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_DATES = 400; // same limit as the booking API

const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (iso: string) => new Date(`${iso}T00:00:00`);
const addDays = (iso: string, n: number) => { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); };

function range(a: string, b: string) {
  const [start, end] = a <= b ? [a, b] : [b, a];
  const out: string[] = [];
  for (let d = start; d <= end && out.length < MAX_DATES; d = addDays(d, 1)) out.push(d);
  return out;
}

export default function MultiDateCalendar({ value, onChange, min, allowedDays }: {
  value: string[];
  onChange: (dates: string[]) => void;
  /** First selectable day (YYYY-MM-DD), normally today. */
  min: string;
  /** Weekdays that can be picked (0 = Sunday). Missing = every day. */
  allowedDays?: number[];
}) {
  const allowed = new Set(allowedDays?.length ? allowedDays : [0, 1, 2, 3, 4, 5, 6]);
  const isOpen = (iso: string) => iso >= min && allowed.has(fromISO(iso).getDay());
  const first = value[0] ?? min;
  const [month, setMonth] = useState(() => { const d = fromISO(first); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const anchor = useRef<string | null>(null);
  // Latest selection, updated synchronously, so quick successive taps don't overwrite each other.
  const latest = useRef(value);
  latest.current = value;
  const selected = useMemo(() => new Set(value), [value]);

  const minMonth = new Date(fromISO(min).getFullYear(), fromISO(min).getMonth(), 1);
  const canPrev = month > minMonth;

  const days = useMemo(() => {
    const lead = month.getDay();
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: lead }, () => null),
      ...Array.from({ length: count }, (_, i) => toISO(new Date(month.getFullYear(), month.getMonth(), i + 1))),
    ];
  }, [month]);

  const commit = (set: Set<string>) => {
    const next = [...set].filter(isOpen).sort().slice(0, MAX_DATES);
    latest.current = next;
    onChange(next);
  };

  const toggle = (iso: string, shift: boolean) => {
    const next = new Set(latest.current);
    if (shift && anchor.current) {
      range(anchor.current, iso).forEach(d => next.add(d));
    } else if (next.has(iso)) {
      next.delete(iso);
    } else {
      next.add(iso);
    }
    anchor.current = iso;
    commit(next);
  };

  const addMany = (dates: string[]) => commit(new Set([...latest.current, ...dates]));
  // Quick ranges continue after the last chosen date, or start today.
  const last = value[value.length - 1];
  const start = last && last >= min ? addDays(last, 1) : min;
  const nextWeekdays = (day: number) => {
    const out: string[] = [];
    let d = min;
    while (fromISO(d).getDay() !== day) d = addDays(d, 1);
    for (let i = 0; i < 4; i++) { out.push(d); d = addDays(d, 7); }
    return out;
  };
  // "Next 4 Fridays" adds only those weekdays. Today on its own (the default pick on the counter) is
  // dropped first when it is a different weekday, so the result is just the Fridays.
  const addWeekdays = (day: number) => {
    const cur = latest.current;
    const onlyToday = cur.length === 1 && cur[0] === min && fromISO(min).getDay() !== day;
    commit(new Set([...(onlyToday ? [] : cur), ...nextWeekdays(day)]));
  };
  // Restricted sevas get "+ Next 4 Tuesdays" style buttons for their own days; others get Fridays.
  const weekdayChips = allowed.size < 7 ? [...allowed].slice(0, 3) : [5];
  const DAY_PLURAL = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  // Selecting the whole visible month (from today onwards).
  const visibleMonth = days.filter((d): d is string => !!d && isOpen(d));

  const chip = 'px-3 py-1.5 rounded-full border border-stone-200 bg-white text-xs text-stone-700 hover:border-sacred-red/40 hover:text-sacred-red transition-colors';

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm select-none">
      <div className="flex items-center justify-between mb-3">
        <button type="button" onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))} disabled={!canPrev}
          aria-label="Previous month" className="w-9 h-9 grid place-items-center rounded-full border border-stone-200 text-ink hover:border-sacred-red/40 hover:text-sacred-red disabled:opacity-30 disabled:pointer-events-none">
          <ChevronLeft size={16} />
        </button>
        <p className="font-serif text-lg font-semibold text-ink" aria-live="polite">
          {month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        </p>
        <button type="button" onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
          aria-label="Next month" className="w-9 h-9 grid place-items-center rounded-full border border-stone-200 text-ink hover:border-sacred-red/40 hover:text-sacred-red">
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label="Choose seva dates">
        {WEEKDAYS.map(w => (
          <div key={w} className={`py-1 font-ui text-[10px] font-semibold tracking-wider uppercase ${
            allowed.size < 7 ? (allowed.has(WEEKDAYS.indexOf(w)) ? 'text-sacred-red' : 'text-stone-300') : w === 'Fri' ? 'text-sacred-red' : 'text-stone-400'}`}>{w}</div>
        ))}
        {days.map((iso, i) => {
          if (!iso) return <div key={`b${i}`} />;
          const past = !isOpen(iso);
          const on = selected.has(iso);
          const today = iso === min;
          return (
            <button
              key={iso}
              type="button"
              disabled={past}
              aria-pressed={on}
              aria-label={fromISO(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              onClick={e => toggle(iso, e.shiftKey)}
              className={`aspect-square sm:aspect-auto sm:h-10 rounded-xl text-sm tabular-nums transition-colors ${
                on ? 'bg-sacred-red text-white font-semibold shadow-sm shadow-sacred-red/30'
                  : past ? 'text-stone-300 cursor-not-allowed'
                    : 'text-ink hover:bg-sacred-red/10'
              } ${today && !on ? 'ring-1 ring-inset ring-spiritual-gold' : ''}`}
            >
              {fromISO(iso).getDate()}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-stone-100">
        <button type="button" className={chip} onClick={() => addMany(range(start, addDays(start, 6)))}>+ Next 7 days</button>
        <button type="button" className={chip} onClick={() => addMany(range(start, addDays(start, 29)))}>+ Next 30 days</button>
        {weekdayChips.map(d => (
          <button key={d} type="button" className={chip} onClick={() => addWeekdays(d)}>+ Next 4 {DAY_PLURAL[d]}</button>
        ))}
        <button type="button" className={chip} onClick={() => addMany(visibleMonth)}>+ Rest of {month.toLocaleDateString('en-IN', { month: 'short' })}</button>
        {value.length > 0 && (
          <button type="button" className={`${chip} ml-auto text-red-700 hover:text-red-800`} onClick={() => { anchor.current = null; onChange([]); }}>Clear all</button>
        )}
      </div>
      <p className="mt-2 text-[11px] text-stone-400">
        {allowed.size < 7 && <span className="text-sacred-red">This seva is performed only on {[...allowed].map(d => DAY_PLURAL[d]).join(', ')}. </span>}
        Tap days to select or remove them. On a computer, Shift + click selects a range.
      </p>
    </div>
  );
}
