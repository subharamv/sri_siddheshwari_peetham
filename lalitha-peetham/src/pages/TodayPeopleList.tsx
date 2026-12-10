// Dashboard "Today's sevas": the devotees to be named today, grouped by seva (what the priests need),
// with a one-tap CSV download. Built from each booking's seva dates, so a weekly / monthly / yearly
// plan shows the devotee on every day it covers (e.g. every Friday of a Fridays-only yearly plan).
import { useMemo, useState } from 'react';
import { Download, Globe, Users } from 'lucide-react';
import type { LalithaBooking } from '../data';
import { buildPriestRows, downloadPriestCsv, groupRows, type PriestListOptions } from '../priestList';
import { tidyName } from '../sevaUtils';

export default function TodayPeopleList({ bookings, today, languages }: {
  bookings: LalithaBooking[];
  today: string;
  languages: PriestListOptions['languages'];
}) {
  const opts = useMemo<PriestListOptions>(() => ({
    from: today, to: today, statuses: ['approved', 'completed', 'pending'], category: 'all', selectedSevas: [], languages,
  }), [today, languages]);
  const rows = useMemo(() => buildPriestRows(bookings, opts), [bookings, opts]);
  const groups = useMemo(() => [...(groupRows(rows).get(today) ?? new Map()).entries()], [rows, today]);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  if (rows.length === 0) return <p className="px-5 py-8 text-center text-sm text-warm-cream/50">No sevas booked for today.</p>;

  return (
    <div>
      <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center gap-2 border-b" style={{ borderColor: 'var(--at-border)' }}>
        <span className="inline-flex items-center gap-1.5 text-xs text-warm-cream/60">
          <Users size={13} /> {rows.length} devotee{rows.length === 1 ? '' : 's'} · {groups.length} seva{groups.length === 1 ? '' : 's'}
        </span>
        <button type="button" onClick={() => downloadPriestCsv(rows, opts)}
          className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs text-warm-cream/70 hover:text-warm-cream"
          style={{ borderColor: 'var(--at-border-input)' }}>
          <Download size={13} /> Download today's list
        </button>
      </div>
      <ul className="grid gap-px sm:grid-cols-2 xl:grid-cols-3" style={{ background: 'var(--at-border)' }}>
        {groups.map(([key, list]) => {
          const [seva, , slot] = key.split('|||');
          const expanded = open[key] ?? list.length <= 6;
          const shown = expanded ? list : list.slice(0, 6);
          return (
            <li key={key} className="p-4 sm:p-5 min-w-0" style={{ background: 'var(--at-card-bg)' }}>
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <p className="font-serif text-warm-cream leading-snug min-w-0 break-words">{tidyName(seva)}</p>
                <span className="shrink-0 rounded-full bg-sacred-red/10 text-sacred-red px-2 py-0.5 text-[11px] font-semibold tabular-nums">{list.length}</span>
              </div>
              {slot && <p className="-mt-1 mb-2 text-[11px] text-warm-cream/50">{slot}</p>}
              <ol className="space-y-1.5">
                {shown.map((r, i) => (
                  <li key={`${r.ref}-${i}`} className="text-sm leading-snug">
                    <span className="text-warm-cream/40 tabular-nums mr-1.5">{i + 1}.</span>
                    <span className="text-warm-cream">{r.devotee}</span>
                    {r.online && <Globe size={11} className="inline ml-1 -mt-0.5 text-sky-600" aria-label="Online seva" />}
                    {r.status === 'pending' && <span className="ml-1.5 text-[10px] uppercase tracking-wide text-amber-600">payment pending</span>}
                    {(r.gotram || r.nakshatram) && (
                      <span className="block pl-5 text-xs text-warm-cream/50">{[r.gotram && `Gotram: ${r.gotram}`, r.nakshatram && `Nakshatram: ${r.nakshatram}`].filter(Boolean).join(' · ')}</span>
                    )}
                    {r.family && <span className="block pl-5 text-xs text-warm-cream/50 break-words">Family: {r.family}</span>}
                  </li>
                ))}
              </ol>
              {list.length > 6 && (
                <button type="button" onClick={() => setOpen(o => ({ ...o, [key]: !expanded }))} className="mt-2 text-xs text-sacred-red hover:underline">
                  {expanded ? 'Show less' : `Show all ${list.length}`}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
