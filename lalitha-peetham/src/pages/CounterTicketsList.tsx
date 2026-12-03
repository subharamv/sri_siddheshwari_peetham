// Admin → Counter → Issued tickets: every ticket issued at the counter, for today, the last
// 7 / 30 days or all time, with payment totals, search, "my tickets" and reprint.
// Reads GET /api/admin/counter-bookings (needs only the Counter page permission).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Banknote, CheckCircle2, CreditCard, HandCoins, Loader2, RefreshCw, Search, Smartphone, Ticket, Trash2, UserRound, Wallet, X } from 'lucide-react';
import { api, ApiError } from '../api';
import { formatINR, type LalithaBooking } from '../data';
import { bookingToSlip } from '../slipPrint';
import SlipPrintButton from '../components/SlipPrintButton';
import Pagination from '../components/Pagination';

type PayMethod = 'cash' | 'card' | 'UPI';

type Period = 'today' | '7d' | '30d' | 'all';
const PERIODS: { key: Period; label: string }[] = [
  { key: 'today', label: 'Today' }, { key: '7d', label: 'Last 7 days' }, { key: '30d', label: 'Last 30 days' }, { key: 'all', label: 'All time' },
];

const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const STATUS_STYLES: Record<LalithaBooking['status'], string> = {
  pending: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  approved: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
  completed: 'bg-sky-500/15 text-sky-700 border-sky-500/30',
  rejected: 'bg-red-500/15 text-red-700 border-red-500/30',
};

const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const range = (p: Period) => (p === 'today' ? { from: isoDay(0), to: isoDay(0) }
  : p === '7d' ? { from: isoDay(-6), to: isoDay(0) }
    : p === '30d' ? { from: isoDay(-29), to: isoDay(0) } : { from: '', to: '' });
const fmtTime = (iso: string, withDate: boolean) => new Date(iso).toLocaleString('en-IN', withDate
  ? { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }
  : { hour: 'numeric', minute: '2-digit' });
const isCredit = (b: LalithaBooking) => b.payment_status === 'credit';
const payKey = (b: LalithaBooking) => (isCredit(b) ? 'credit' : (b.payment_mode ?? '').toLowerCase());

const PAY_BADGE: Record<string, { label: string; cls: string }> = {
  cash: { label: 'Cash', cls: 'border-emerald-500/30 text-emerald-700 bg-emerald-500/10' },
  upi: { label: 'UPI', cls: 'border-violet-500/30 text-violet-700 bg-violet-500/10' },
  card: { label: 'Card', cls: 'border-sky-500/30 text-sky-700 bg-sky-500/10' },
  credit: { label: 'Credit', cls: 'border-amber-500/40 text-amber-800 bg-amber-500/10' },
};

export default function CounterTicketsList({ me, refreshKey, canClearCredit = false, canDelete = false, onDeleted }: {
  me: string;
  refreshKey: number;
  canClearCredit?: boolean;
  /** Admin / super admin only; the Worker enforces the same rule. */
  canDelete?: boolean;
  onDeleted?: (id: string) => void;
}) {
  const [period, setPeriod] = useState<Period>('today');
  const [tickets, setTickets] = useState<LalithaBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteTicket = async (b: LalithaBooking) => {
    if (!window.confirm(`Permanently delete ticket ${b.booking_ref} (${b.devotee_name}, ${formatINR(b.total_amount)})?\n\nIts visit history is deleted too. This cannot be undone.`)) return;
    setDeletingId(b.id);
    setError('');
    try {
      await api.del(`/api/admin/bookings/${b.id}`);
      setTickets(ts => ts.filter(t => t.id !== b.id));
      onDeleted?.(b.id);
    } catch (e) {
      setError(`Delete failed: ${e instanceof ApiError ? e.message : 'please try again.'}`);
    } finally {
      setDeletingId(null);
    }
  };
  const deleteButton = (b: LalithaBooking) => canDelete && (
    <button type="button" onClick={() => void deleteTicket(b)} disabled={deletingId === b.id}
      title="Delete ticket" aria-label={`Delete ${b.booking_ref}`}
      className="inline-flex items-center p-1.5 rounded-lg border border-red-500/30 text-red-700 hover:bg-red-500/15 disabled:opacity-50">
      {deletingId === b.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
    </button>
  );

  // Credit clearance state
  const [clearingId, setClearingId] = useState<string | null>(null);
  const [clearMethod, setClearMethod] = useState<PayMethod>('cash');
  const [clearRef, setClearRef] = useState('');
  const [clearBusy, setClearBusy] = useState(false);
  const [clearError, setClearError] = useState('');

  const clearCredit = async (id: string) => {
    if (clearMethod === 'card' && clearRef.length < 4) {
      setClearError('Enter the card slip / approval number.'); return;
    }
    if (clearMethod === 'UPI' && clearRef.length < 6) {
      setClearError('Enter the UPI transaction / UTR number.'); return;
    }
    setClearBusy(true);
    setClearError('');
    try {
      const res = await api.patch<{ booking: LalithaBooking }>(`/api/admin/bookings/${id}`, {
        payment_status: 'paid',
        payment_mode: clearMethod,
        payment_reference: clearRef.trim() || null,
      });
      setTickets(ts => ts.map(t => t.id === id ? res.booking : t));
      setClearingId(null);
      setClearRef('');
    } catch (e) {
      setClearError(e instanceof ApiError ? e.message : 'Could not clear credit.');
    } finally {
      setClearBusy(false);
    }
  };
  const [search, setSearch] = useState('');
  const [mine, setMine] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const { from, to } = range(period);
    const q = from ? `?from=${from}&to=${to}` : '';
    try {
      const r = await api.get<{ bookings: LalithaBooking[] }>(`/api/admin/counter-bookings${q}`);
      setTickets(r.bookings);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load the issued tickets.');
    } finally {
      setLoading(false);
    }
  }, [period]);
  useEffect(() => { void load(); }, [load, refreshKey]);
  useEffect(() => { setPage(1); }, [period, search, mine]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter(b => {
      if (mine && b.created_by !== me) return false;
      if (!q) return true;
      return [b.devotee_name, b.mobile, b.booking_ref, b.seva_name, b.payment_reference ?? '', b.upi_reference ?? '', b.created_by ?? '']
        .some(v => v.toLowerCase().includes(q));
    });
  }, [tickets, search, mine, me]);

  // Totals: credit is money still due, so it is kept out of "collected".
  const totals = useMemo(() => {
    const t = { count: shown.length, collected: 0, cash: 0, upi: 0, card: 0, credit: 0 };
    for (const b of shown) {
      if (b.status === 'rejected') continue;
      const k = payKey(b) as 'cash' | 'upi' | 'card' | 'credit';
      const amt = Number(b.total_amount);
      if (k in t) t[k] += amt;
      if (k !== 'credit') t.collected += amt;
    }
    return t;
  }, [shown]);

  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize));
  const current = Math.min(page, pageCount);
  const rows = shown.slice((current - 1) * pageSize, current * pageSize);
  const withDate = period !== 'today';

  const tiles = [
    { label: 'Tickets', value: String(totals.count), Icon: Ticket, cls: 'text-warm-cream' },
    { label: 'Collected', value: formatINR(totals.collected), Icon: Wallet, cls: 'text-sacred-red' },
    { label: 'Cash', value: formatINR(totals.cash), Icon: Banknote, cls: 'text-emerald-700' },
    { label: 'UPI', value: formatINR(totals.upi), Icon: Smartphone, cls: 'text-violet-700' },
    { label: 'Card', value: formatINR(totals.card), Icon: CreditCard, cls: 'text-sky-700' },
    { label: 'Credit due', value: formatINR(totals.credit), Icon: HandCoins, cls: 'text-amber-700' },
  ];

  return (
    <section className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
      <div className="px-5 pt-5 pb-4 space-y-4 border-b" style={{ borderColor: 'var(--at-border)' }}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 mr-auto">
            <Ticket size={17} className="text-sacred-red" />
            <h3 className="font-serif text-lg text-warm-cream">Issued tickets</h3>
          </div>
          <div role="tablist" aria-label="Period" className="inline-flex rounded-lg border p-0.5" style={fieldStyle}>
            {PERIODS.map(p => (
              <button key={p.key} type="button" role="tab" aria-selected={period === p.key} onClick={() => setPeriod(p.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${period === p.key ? 'bg-sacred-red text-white' : 'text-warm-cream/70 hover:text-warm-cream'}`}>
                {p.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => void load()} aria-label="Refresh" title="Refresh"
            className="h-9 w-9 grid place-items-center rounded-lg border text-warm-cream/60 hover:text-warm-cream" style={fieldStyle}>
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
          {tiles.map(({ label, value, Icon, cls }) => (
            <div key={label} className="rounded-xl border px-3 py-2.5" style={{ borderColor: 'var(--at-border-dim)' }}>
              <p className="flex items-center gap-1.5 text-[10px] font-ui tracking-widest uppercase text-warm-cream/60"><Icon size={12} /> {label}</p>
              <p className={`mt-0.5 text-lg font-bold tabular-nums ${cls}`}>{value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[14rem]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-cream/40" />
            <input aria-label="Search issued tickets" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name, mobile, ref, seva, UTR or staff"
              className="w-full h-10 pl-9 pr-3 rounded-lg border bg-white text-sm text-warm-cream focus:outline-none focus:border-spiritual-gold/50" style={fieldStyle} />
          </div>
          <button type="button" aria-pressed={mine} onClick={() => setMine(m => !m)}
            className={`h-10 inline-flex items-center gap-1.5 px-3.5 rounded-lg border text-xs font-semibold ${mine ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/70'}`}
            style={mine ? undefined : fieldStyle}>
            <UserRound size={14} /> My tickets
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mx-5 my-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{error}</p>}

      {loading && tickets.length === 0 ? (
        <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
      ) : shown.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-warm-cream/50">
          {tickets.length === 0 ? `No counter tickets ${period === 'all' ? 'yet' : PERIODS.find(p => p.key === period)!.label.toLowerCase()}.` : 'No tickets match your search.'}
        </p>
      ) : (
        <>
          {/* Phones: cards */}
          <ul className="md:hidden divide-y" style={{ borderColor: 'var(--at-border)' }}>
            {rows.map(b => {
              const pay = PAY_BADGE[payKey(b)] ?? { label: b.payment_mode, cls: 'border-stone-300 text-warm-cream/70' };
              return (
                <li key={b.id} className="px-4 py-3 space-y-1.5" style={{ borderColor: 'var(--at-border)' }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-warm-cream">{b.devotee_name}</p>
                      <p className="text-xs text-warm-cream/60">{b.seva_name}</p>
                    </div>
                    <p className="shrink-0 text-sm font-bold tabular-nums text-warm-cream">{formatINR(b.total_amount)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-warm-cream/60">
                    <span className={`px-1.5 py-0.5 rounded border font-semibold ${pay.cls}`}>{pay.label}</span>
                    <span className="font-mono">{b.booking_ref}</span>
                    <span>{fmtTime(b.created_at, withDate)}</span>
                    {b.created_by && <span>· {b.created_by === me ? 'you' : b.created_by}</span>}
                    <span className="ml-auto inline-flex items-center gap-1.5">
                      <SlipPrintButton slip={() => bookingToSlip(b)} useDeviceSettings compact label={`Reprint ${b.booking_ref}`} menuAlign="right"
                        className="inline-flex items-center p-1.5 rounded-lg border border-stone-300 text-warm-cream/60 hover:text-warm-cream" />
                      {deleteButton(b)}
                    </span>
                  </div>
                  {/* Credit clearance for mobile */}
                  {canClearCredit && isCredit(b) && clearingId !== b.id && (
                    <button type="button" onClick={() => { setClearingId(b.id); setClearMethod('cash'); setClearRef(''); setClearError(''); }}
                      className="w-full mt-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={14} /> Mark as Paid
                    </button>
                  )}
                  {clearingId === b.id && (
                    <div className="mt-2 p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                      <p className="text-xs font-semibold text-emerald-800">Record payment for {formatINR(b.total_amount)}</p>
                      <div className="flex gap-2">
                        {(['cash', 'card', 'UPI'] as const).map(m => (
                          <button key={m} type="button" onClick={() => setClearMethod(m)}
                            className={`flex-1 px-2 py-1.5 rounded text-xs font-semibold ${clearMethod === m ? 'bg-emerald-600 text-white' : 'bg-white border text-warm-cream/70'}`}>
                            {m === 'UPI' ? 'UPI' : m.charAt(0).toUpperCase() + m.slice(1)}
                          </button>
                        ))}
                      </div>
                      {clearMethod !== 'cash' && (
                        <input value={clearRef} onChange={e => setClearRef(e.target.value)} placeholder={clearMethod === 'card' ? 'Card slip no.' : 'UTR no.'}
                          className="w-full px-3 py-2 rounded-lg border text-sm font-mono" style={fieldStyle} />
                      )}
                      {clearError && <p className="text-xs text-red-600">{clearError}</p>}
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setClearingId(null)} className="flex-1 px-3 py-2 rounded-lg border text-xs text-warm-cream/70" style={fieldStyle}>
                          Cancel
                        </button>
                        <button type="button" onClick={() => clearCredit(b.id)} disabled={clearBusy}
                          className="flex-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold disabled:opacity-50">
                          {clearBusy ? 'Saving…' : 'Confirm Payment'}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Desktop: table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50" style={{ background: 'var(--at-table-head)' }}>
                  <th className="px-4 py-3">{withDate ? 'Issued' : 'Time'}</th>
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Devotee</th>
                  <th className="px-4 py-3">Seva</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Issued by</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">{canDelete ? 'Actions' : 'Reprint'}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(b => {
                  const pay = PAY_BADGE[payKey(b)] ?? { label: b.payment_mode, cls: 'border-stone-300 text-warm-cream/70' };
                  const ref = b.payment_reference || b.upi_reference;
                  return (
                    <tr key={b.id} className="border-t align-top" style={{ borderColor: 'var(--at-border)' }}>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-warm-cream/70">{fmtTime(b.created_at, withDate)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#8a6d12] whitespace-nowrap">{b.booking_ref}</td>
                      <td className="px-4 py-3">
                        <p className="text-warm-cream">{b.devotee_name}</p>
                        {b.mobile && <p className="text-[11px] text-warm-cream/50">{b.mobile}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-warm-cream/90">{b.seva_name}</p>
                        <p className="text-[11px] text-warm-cream/50 capitalize">{b.seva_type} · {b.seva_dates.length} date{b.seva_dates.length === 1 ? '' : 's'}{b.slot_label ? ` · ${b.slot_label}` : ''}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-1.5 py-0.5 rounded border text-[11px] font-semibold ${pay.cls}`}>{pay.label}</span>
                        {ref && <p className="mt-0.5 font-mono text-[10.5px] text-warm-cream/50">{ref}</p>}
                        {canClearCredit && isCredit(b) && clearingId !== b.id && (
                          <button type="button" onClick={() => { setClearingId(b.id); setClearMethod('cash'); setClearRef(''); setClearError(''); }}
                            className="mt-1 inline-flex items-center gap-1 px-2 py-1 rounded border border-emerald-500/40 bg-emerald-500/10 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-500/20">
                            <CheckCircle2 size={11} /> Mark as Paid
                          </button>
                        )}
                        {clearingId === b.id && (
                          <div className="mt-2 p-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                            <div className="flex gap-1">
                              {(['cash', 'card', 'UPI'] as const).map(m => (
                                <button key={m} type="button" onClick={() => setClearMethod(m)}
                                  className={`px-2 py-1 rounded text-[10px] font-semibold ${clearMethod === m ? 'bg-emerald-600 text-white' : 'bg-white border text-warm-cream/70'}`}>
                                  {m === 'UPI' ? 'UPI' : m.charAt(0).toUpperCase() + m.slice(1)}
                                </button>
                              ))}
                            </div>
                            {clearMethod !== 'cash' && (
                              <input value={clearRef} onChange={e => setClearRef(e.target.value)} placeholder={clearMethod === 'card' ? 'Card slip no.' : 'UTR no.'}
                                className="w-full px-2 py-1 rounded border text-[11px] font-mono" style={fieldStyle} />
                            )}
                            {clearError && <p className="text-[10px] text-red-600">{clearError}</p>}
                            <div className="flex gap-1">
                              <button type="button" onClick={() => setClearingId(null)} className="px-2 py-1 rounded border text-[10px] text-warm-cream/70" style={fieldStyle}>
                                Cancel
                              </button>
                              <button type="button" onClick={() => clearCredit(b.id)} disabled={clearBusy}
                                className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-semibold disabled:opacity-50">
                                {clearBusy ? 'Saving…' : 'Confirm'}
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold text-warm-cream">{formatINR(b.total_amount)}</td>
                      <td className="px-4 py-3 text-xs text-warm-cream/70">{b.created_by ? (b.created_by === me ? 'You' : b.created_by) : '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wider ${STATUS_STYLES[b.status]}`}>{b.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <SlipPrintButton slip={() => bookingToSlip(b)} useDeviceSettings compact label={`Reprint ${b.booking_ref}`} menuAlign="right"
                            className="inline-flex items-center p-1.5 rounded-lg border border-stone-300 text-warm-cream/60 hover:text-warm-cream" />
                          {deleteButton(b)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={current} pageCount={pageCount} total={shown.length} pageSize={pageSize} label="tickets"
            onPage={setPage} onPageSize={n => { setPageSize(n); setPage(1); }} />
        </>
      )}
    </section>
  );
}
