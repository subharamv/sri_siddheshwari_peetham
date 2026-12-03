// Weekly / monthly / yearly seva: "how many weeks (months, years)" + start date.
import { useEffect } from 'react';
import { Minus, Plus, CalendarRange } from 'lucide-react';
import { firstAllowedDay, periodDates, periodEnd, type PeriodType } from '../periods';

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const UNIT: Record<PeriodType, { unit: string; max: number; quick: number[] }> = {
  weekly: { unit: 'week', max: 52, quick: [1, 2, 4, 8] },
  monthly: { unit: 'month', max: 36, quick: [1, 3, 6, 12] },
  yearly: { unit: 'year', max: 10, quick: [1, 2, 3, 5] },
};

const fmt = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const inr = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function PeriodPicker({ type, start, count, min, unitPrice, allowedDays, onChange }: {
  type: PeriodType;
  start: string;
  count: number;
  min: string;
  unitPrice: number;
  /** Weekdays the seva is performed (0 = Sun). A weekly seva repeats its start weekday, so the
   *  start is moved to the next allowed day. */
  allowedDays?: number[];
  onChange: (next: { start: string; count: number }) => void;
}) {
  const { unit, max, quick } = UNIT[type];
  const snap = (d: string) => (type === 'weekly' ? firstAllowedDay(d, allowedDays) : d);
  // Keep the parent's start on an allowed day (e.g. today is Thu but the seva is Fridays only).
  useEffect(() => {
    const s = snap(start);
    if (s !== start) onChange({ start: s, count });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, start, allowedDays?.join(',')]);
  const setCount = (n: number) => onChange({ start, count: Math.max(1, Math.min(max, Math.round(n) || 1)) });
  const dates = start ? periodDates(start, count, type) : [];

  const stepBtn = 'w-11 h-11 grid place-items-center rounded-xl border border-stone-300 bg-white text-ink hover:border-sacred-red/40 hover:text-sacred-red disabled:opacity-30 disabled:pointer-events-none';
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-sm space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="lp-period-count" className="block font-ui text-[10px] tracking-[0.15em] uppercase text-stone-600 mb-1.5 font-semibold">
            How many {unit}s? *
          </label>
          <div className="flex items-center gap-2">
            <button type="button" className={stepBtn} onClick={() => setCount(count - 1)} disabled={count <= 1} aria-label={`One ${unit} less`}><Minus size={16} /></button>
            <input
              id="lp-period-count"
              type="number"
              inputMode="numeric"
              min={1}
              max={max}
              value={count}
              onChange={e => setCount(Number(e.target.value))}
              className="w-20 h-11 text-center rounded-xl border border-stone-300 bg-white text-lg font-semibold tabular-nums text-ink focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10"
            />
            <button type="button" className={stepBtn} onClick={() => setCount(count + 1)} disabled={count >= max} aria-label={`One ${unit} more`}><Plus size={16} /></button>
            <span className="text-sm text-stone-500">{unit}{count === 1 ? '' : 's'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {quick.map(n => (
              <button key={n} type="button" onClick={() => setCount(n)} aria-pressed={count === n}
                className={`px-3 py-1 rounded-full border text-xs transition-colors ${count === n ? 'bg-sacred-red border-sacred-red text-white' : 'border-stone-200 text-stone-600 hover:border-sacred-red/40 hover:text-sacred-red'}`}>
                {n} {unit}{n === 1 ? '' : 's'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="lp-period-start" className="block font-ui text-[10px] tracking-[0.15em] uppercase text-stone-600 mb-1.5 font-semibold">
            Start date *
          </label>
          <input
            id="lp-period-start"
            type="date"
            min={min}
            value={start}
            onChange={e => e.target.value && onChange({ start: snap(e.target.value < min ? min : e.target.value), count })}
            className="w-full h-11 px-3.5 rounded-xl border border-stone-300 bg-white text-ink text-sm shadow-sm [color-scheme:light] focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10"
          />
          <p className="mt-2 text-xs text-stone-500">
            {type === 'weekly' && start ? `Performed every ${DAY[new Date(`${start}T00:00:00`).getDay()]} from this day.` : 'The seva begins on this day.'}
          </p>
        </div>
      </div>

      {start && (
        <div className="rounded-xl bg-cream border border-spiritual-gold/40 px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <CalendarRange size={16} className="text-sacred-red shrink-0" />
            <p className="text-sm text-ink">
              <span className="font-semibold">{fmt(start)}</span> to <span className="font-semibold">{fmt(periodEnd(start, count, type))}</span>
            </p>
            {unitPrice > 0 && (
              <p className="ml-auto text-sm tabular-nums text-stone-600">
                {count} × {inr(unitPrice)} = <span className="font-semibold text-sacred-red">{inr(unitPrice * count)}</span>
              </p>
            )}
          </div>
          {count > 1 && (
            <p className="mt-1.5 text-xs text-stone-500">
              Each {unit} starts on: {dates.map(fmt).join(', ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
