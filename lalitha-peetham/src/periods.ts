// Weekly / monthly / yearly sevas are booked as "N periods from a start date". Each paid period is
// stored as one date in seva_dates (its first day), so price = rate × periods, and the
// priest list shows the devotee at the start of every period.
export type PeriodType = 'weekly' | 'monthly' | 'yearly';

const pad = (n: number) => String(n).padStart(2, '0');
const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number];
const make = (y: number, m: number, d: number) => {
  // Clamp to the month's last day: 31 Jan + 1 month → 28/29 Feb.
  const last = new Date(y, m, 0).getDate();
  return `${y}-${pad(m)}-${pad(Math.min(d, last))}`;
};

/** Adds whole months to a YYYY-MM-DD date, keeping the start day where the month allows. */
export function addMonths(iso: string, months: number) {
  const [y, m, d] = parts(iso);
  const total = (m - 1) + months;
  return make(y + Math.floor(total / 12), (total % 12 + 12) % 12 + 1, d);
}

/** Adds whole days to a YYYY-MM-DD date. */
export function addDays(iso: string, days: number) {
  const [y, m, d] = parts(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export const periodMonths = (t: PeriodType) => (t === 'yearly' ? 12 : t === 'monthly' ? 1 : 0);

/** Start of the n-th period after `start`. */
const addPeriods = (start: string, n: number, t: PeriodType) => (t === 'weekly' ? addDays(start, n * 7) : addMonths(start, n * periodMonths(t)));

/** First day of each paid period. */
export const periodDates = (start: string, count: number, t: PeriodType) =>
  Array.from({ length: count }, (_, i) => addPeriods(start, i, t));

/** Last day covered by the booking (the day before the next period would start). */
export const periodEnd = (start: string, count: number, t: PeriodType) => addDays(addPeriods(start, count, t), -1);

export const isPeriodType = (t: string): t is PeriodType => t === 'weekly' || t === 'monthly' || t === 'yearly';

/** "Weekly" / "Monthly" / "Yearly". */
export const periodLabel = (t: PeriodType) => t[0].toUpperCase() + t.slice(1);

/** Weekday (0 = Sun) of a YYYY-MM-DD date. */
export const weekdayOf = (iso: string) => { const [y, m, d] = parts(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };

/** Moves a date forward to the first day the seva is performed (weekly sevas repeat that weekday). */
export function firstAllowedDay(iso: string, allowedDays?: number[] | null) {
  if (!allowedDays?.length || allowedDays.length >= 7) return iso;
  for (let i = 0; i < 7; i++) { const d = addDays(iso, i); if (allowedDays.includes(weekdayOf(d))) return d; }
  return iso;
}
