// Table footer: "Showing 1–10 of 42", rows-per-page and page numbers (1 … 4 5 6 … 12).
// Used by Admin → Bookings, Seva catalog and Counter → issued tickets.
import { ChevronLeft, ChevronRight } from 'lucide-react';

const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
/** "All" is a page size too big to ever be reached, so callers' paging maths keeps working. */
const ALL = 100000;

/** Page numbers with ellipses: 1 … 4 5 6 … 12 */
const pageList = (current: number, count: number): (number | '…')[] => {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, current - 1, current, current + 1]);
  const sorted = [...pages].filter(n => n >= 1 && n <= count).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - (sorted[i - 1] as number) > 1) out.push('…');
    out.push(n);
  });
  return out;
};

export default function Pagination({ page, pageCount, total, pageSize, onPage, onPageSize, label }: {
  page: number; pageCount: number; total: number; pageSize: number;
  onPage: (p: number) => void; onPageSize: (n: number) => void; label: string;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn = 'min-w-8 h-8 px-2 inline-flex items-center justify-center rounded-lg border text-xs transition-colors disabled:opacity-35 disabled:pointer-events-none';
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t" style={{ borderColor: 'var(--at-border)' }}>
      <div className="flex items-center gap-3 text-xs text-warm-cream/50">
        <span>Showing <span className="text-warm-cream tabular-nums">{from}–{to}</span> of <span className="text-warm-cream tabular-nums">{total}</span> {label}</span>
        <label className="inline-flex items-center gap-1.5">
          Rows
          <select
            aria-label="Rows per page"
            value={pageSize >= ALL ? 'all' : pageSize}
            onChange={e => onPageSize(e.target.value === 'all' ? ALL : Number(e.target.value))}
            className="px-2 py-1 rounded-md border bg-white text-warm-cream text-xs"
            style={fieldStyle}
          >
            {[10, 20, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
            <option value="all">All</option>
          </select>
        </label>
      </div>
      {pageCount > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <button type="button" className={`${btn} text-warm-cream/70 hover:text-warm-cream`} style={fieldStyle} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
            <ChevronLeft size={14} />
          </button>
          {pageList(page, pageCount).map((n, i) => n === '…' ? (
            <span key={`e${i}`} className="px-1 text-xs text-warm-cream/40">…</span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onPage(n)}
              aria-current={n === page ? 'page' : undefined}
              className={`${btn} tabular-nums ${n === page ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/70 hover:text-warm-cream'}`}
              style={n === page ? undefined : fieldStyle}
            >
              {n}
            </button>
          ))}
          <button type="button" className={`${btn} text-warm-cream/70 hover:text-warm-cream`} style={fieldStyle} disabled={page >= pageCount} onClick={() => onPage(page + 1)} aria-label="Next page">
            <ChevronRight size={14} />
          </button>
        </nav>
      )}
    </div>
  );
}
