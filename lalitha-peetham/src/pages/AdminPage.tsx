import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Lock, User, Eye, EyeOff, Loader2, AlertCircle, LogOut, ArrowLeft, LayoutDashboard, ClipboardList,
  ScrollText, ScanLine, Ticket, HandHeart, IndianRupee, Users, Trash2, Printer, Globe, Landmark, Footprints, Check, X, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, RefreshCw, Download, Search, Plus, Save, CheckCheck, Flower2, KeyRound, CheckCircle2, BarChart3, Pencil,
} from 'lucide-react';
import { api, ApiError } from '../api';
import AdminScanPanel from './AdminScanPanel';
import AdminCounterPanel from './AdminCounterPanel';
import CounterTicketsList from './CounterTicketsList';
import AdminDonationsPanel from './AdminDonationsPanel';
import AdminShell from './AdminShell';
import PaymentSettingsCard from './PaymentSettingsCard';
import TicketSettingsCard from './TicketSettingsCard';
import PriestListDialog from './PriestListDialog';
import TodayPeopleList from './TodayPeopleList';
import Pagination from '../components/Pagination';
import PrintSettingsCard from './PrintSettingsCard';
import { splitSeva, SEVA_GROUPS, GOD_SEVAS, groupsIn, kindsIn, godLabel, sevaGroup, tidyName, tidyCategory, titleCase, renameGodInName, renameKindInName } from '../sevaUtils';
import ComboBox from '../components/ComboBox';
import SlipPrintButton from '../components/SlipPrintButton';
import { bookingToSlip, printSlips } from '../slipPrint';
import { buildPriestRows, printPriestList, type PriestListOptions } from '../priestList';
import { DEVICE_SLIP_FORMATS, type SlipFormat, thermalLabel, usePrintSettings } from '../printSettings';
import { SlotsManager, SlotWeekView, WeekdayPicker } from './AdminSlotsPanel';
import AdminUsersPanel, { ROLE_LABELS, type Role, type PageKey } from './AdminUsersPanel';
import DateRangePicker from '../components/DateRangePicker';
import {
  FREQUENCIES, SEVA_CATEGORIES, formatINR, daysLabel, fmtSlotTime, ALL_DAYS, type LalithaBooking, type LalithaSeva, type SevaFrequency, type SevaSlot,
} from '../data';
import BrandLogo from '../components/BrandLogo';

type Profile = { id: number; username: string; name: string; role: Role; permissions: PageKey[] };
type Section = 'dashboard' | 'scan' | 'counter' | 'donations' | 'bookings' | 'sevas' | 'users' | 'reports' | 'account';
type StaffRevenueRow = { staff: string; booking_count: number; total_amount: number; upi_amount: number; cash_amount: number; card_amount: number; credit_amount: number };

const errMsg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);
/** 'active' = still to be performed (pending + approved). */
type StatusFilter = 'all' | 'active' | LalithaBooking['status'];
const matchesStatus = (s: LalithaBooking['status'], f: StatusFilter) =>
  f === 'all' || (f === 'active' ? s === 'pending' || s === 'approved' : s === f);
const STATUS_TABS: { key: StatusFilter; label: string; dot: string }[] = [
  { key: 'all', label: 'All', dot: 'bg-stone-400' },
  { key: 'active', label: 'Active', dot: 'bg-violet-500' },
  { key: 'pending', label: 'Pending', dot: 'bg-amber-500' },
  { key: 'approved', label: 'Approved', dot: 'bg-emerald-500' },
  { key: 'completed', label: 'Completed', dot: 'bg-sky-500' },
  { key: 'rejected', label: 'Rejected', dot: 'bg-red-500' },
];

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50 placeholder-warm-cream/25';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;

const STATUS_STYLES: Record<LalithaBooking['status'], string> = {
  pending: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  approved: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
  completed: 'bg-sky-500/15 text-sky-700 border-sky-500/30',
  rejected: 'bg-red-500/15 text-red-700 border-red-500/30',
};

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// ─────────────────────────────────────────────────────────────────────────────
// Login
// ─────────────────────────────────────────────────────────────────────────────
function LalithaAdminLogin({ onSuccess, onBack }: { onSuccess: (p: Profile) => void; onBack: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { user } = await api.post<{ user: Profile }>('/api/admin/login', { username, password });
      onSuccess(user);
    } catch (e) {
      setError(errMsg(e, 'An unexpected error occurred. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: 'var(--at-bg)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <BrandLogo className="w-20 h-20 mx-auto" />
          <p className="font-ui text-[10px] tracking-[0.35em] uppercase text-sacred-red/80 mt-5">Admin Portal</p>
          <h1 className="font-serif text-3xl text-warm-cream mt-1">Sri Lalitha Peetam</h1>
          <p className="text-sm text-warm-cream/40 mt-1">Seva bookings & catalog management</p>
        </div>
        <form onSubmit={handleLogin} className="rounded-3xl border p-6 sm:p-8 space-y-4" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
          <div>
            <label htmlFor="la-user" className="block font-ui text-[9px] tracking-[0.2em] uppercase text-[#8a6d12] mb-1.5">Username</label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-cream/30" />
              <input id="la-user" required autoComplete="username" autoCapitalize="none" className={`${fieldCls} pl-9 py-2.5`} style={fieldStyle} value={username} onChange={e => setUsername(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="la-pwd" className="block font-ui text-[9px] tracking-[0.2em] uppercase text-[#8a6d12] mb-1.5">Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-cream/30" />
              <input id="la-pwd" type={showPwd ? 'text' : 'password'} required autoComplete="current-password" className={`${fieldCls} pl-9 pr-10 py-2.5`} style={fieldStyle} value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPwd(s => !s)} aria-label={showPwd ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-warm-cream/40 hover:text-warm-cream/70">
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-700">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0" /> {error}
            </div>
          )}
          <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white font-ui text-xs tracking-[0.25em] uppercase">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Lock size={14} />} Sign in
          </button>
        </form>
        <button type="button" onClick={onBack} className="mt-6 mx-auto flex items-center gap-2 text-xs text-warm-cream/40 hover:text-warm-cream/70">
          <ArrowLeft size={13} /> Back to website
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────────────────────────────────────
function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
      <p className="font-ui text-[9px] tracking-[0.25em] uppercase text-warm-cream/45">{label}</p>
      <p className="font-serif text-3xl text-warm-cream mt-2 tabular-nums">{value}</p>
      {hint && <p className="text-xs text-warm-cream/40 mt-1">{hint}</p>}
    </div>
  );
}

/** Small "Online" / "Visit" tag for a booking. */
function ModeBadge({ mode }: { mode?: string }) {
  return mode === 'online'
    ? <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded border border-sky-500/30 text-[10px] font-semibold uppercase tracking-wider text-sky-700"><Globe size={10} /> Online</span>
    : <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded border border-stone-300 text-[10px] font-semibold uppercase tracking-wider text-warm-cream/55"><Landmark size={10} /> Visit</span>;
}

/** Round select control (looks like a radio button, works like a checkbox). */
function RoundCheck({ checked, indeterminate = false, onChange, label }: {
  checked: boolean; indeterminate?: boolean; onChange: () => void; label: string;
}) {
  const on = checked || indeterminate;
  return (
    <button type="button" role="checkbox" aria-checked={indeterminate ? 'mixed' : checked} aria-label={label} title={label}
      onClick={e => { e.stopPropagation(); onChange(); }}
      className={`w-5 h-5 shrink-0 grid place-items-center rounded-full border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sacred-red/40 ${on ? 'border-sacred-red bg-sacred-red text-white' : 'border-stone-400 bg-white hover:border-sacred-red'}`}>
      {indeterminate ? <span className="w-2 h-0.5 rounded bg-white" /> : checked ? <Check size={12} strokeWidth={3} /> : null}
    </button>
  );
}

export type BulkHandlers = {
  /** Resolves true when the action ran (false = cancelled by the user). */
  onStatus: (list: LalithaBooking[], status: LalithaBooking['status']) => Promise<boolean>;
  onDelete?: (list: LalithaBooking[]) => Promise<boolean>;
  onExport: (list: LalithaBooking[]) => void;
  /** "3/10" while a bulk action runs. */
  progress: string;
};

/** Floating bar with the actions for the selected bookings. */
function BulkBar({ selected, total, onSelectAll, onClear, bulk }: {
  selected: LalithaBooking[]; total: number; onSelectAll: () => void; onClear: () => void; bulk: BulkHandlers;
}) {
  const [printOpen, setPrintOpen] = useState(false);
  const [printing, setPrinting] = useState(false);
  const settings = usePrintSettings();
  const busy = !!bulk.progress || printing;
  const groups = {
    approve: selected.filter(b => b.status !== 'approved' && b.status !== 'completed'),
    complete: selected.filter(b => b.status === 'approved'),
    reject: selected.filter(b => b.status !== 'rejected' && b.status !== 'completed'),
    reset: selected.filter(b => b.status === 'rejected' || b.status === 'completed'),
  };
  const run = async (fn: () => Promise<boolean>) => { if (await fn()) onClear(); };
  const printAll = async (f: SlipFormat) => {
    setPrintOpen(false);
    setPrinting(true);
    try { await printSlips(selected.map(bookingToSlip), f); } finally { setPrinting(false); }
  };
  const btn = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-35 disabled:pointer-events-none';
  const n = (k: keyof typeof groups) => <span className="tabular-nums opacity-80">({groups[k].length})</span>;

  return (
    <div className="fixed z-40 inset-x-0 bottom-[6.5rem] md:bottom-6 md:left-[var(--admin-side,0px)] px-3 flex justify-center pointer-events-none">
    <div role="toolbar" aria-label="Bulk actions"
      className="relative pointer-events-auto w-full max-w-5xl rounded-2xl bg-[#1f1612] text-white shadow-2xl ring-1 ring-black/10">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <div className="flex shrink-0 items-center gap-2 pr-3 border-r border-white/15">
          <span className="grid place-items-center min-w-7 h-7 px-2 rounded-full bg-sacred-red text-xs font-bold tabular-nums">{selected.length}</span>
          <span className="text-xs text-white/80">selected</span>
          {selected.length < total && (
            <button type="button" onClick={onSelectAll} className="text-xs text-spiritual-gold hover:underline">Select all {total}</button>
          )}
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto no-scrollbar">
        {bulk.progress ? (
          <span className="inline-flex items-center gap-2 text-xs text-white/80"><Loader2 size={14} className="animate-spin" /> Working… {bulk.progress}</span>
        ) : (
          <>
            <button type="button" disabled={busy || !groups.approve.length} onClick={() => run(() => bulk.onStatus(groups.approve, 'approved'))} className={`${btn} bg-emerald-600 hover:bg-emerald-500`}>
              <Check size={14} /> Approve {n('approve')}
            </button>
            <button type="button" disabled={busy || !groups.complete.length} onClick={() => run(() => bulk.onStatus(groups.complete, 'completed'))} className={`${btn} bg-sky-600 hover:bg-sky-500`}>
              <CheckCheck size={14} /> Complete {n('complete')}
            </button>
            <button type="button" disabled={busy || !groups.reject.length} onClick={() => run(() => bulk.onStatus(groups.reject, 'rejected'))} className={`${btn} bg-white/10 hover:bg-white/20`}>
              <X size={14} /> Reject {n('reject')}
            </button>
            <button type="button" disabled={busy || !groups.reset.length} onClick={() => run(() => bulk.onStatus(groups.reset, 'pending'))} className={`${btn} bg-white/10 hover:bg-white/20`}>
              <RefreshCw size={14} /> To pending {n('reset')}
            </button>
            <div>
              <button type="button" disabled={busy} onClick={() => setPrintOpen(o => !o)} aria-haspopup="menu" aria-expanded={printOpen} className={`${btn} bg-white/10 hover:bg-white/20`}>
                {printing ? <Loader2 size={14} className="animate-spin" /> : <Printer size={14} />} Print slips <ChevronUp size={12} />
              </button>
            </div>
            <button type="button" disabled={busy} onClick={() => bulk.onExport(selected)} className={`${btn} bg-white/10 hover:bg-white/20`}>
              <Download size={14} /> CSV
            </button>
            {bulk.onDelete && (
              <button type="button" disabled={busy} onClick={() => run(() => bulk.onDelete!(selected))} className={`${btn} bg-red-600 hover:bg-red-500`}>
                <Trash2 size={14} /> Delete
              </button>
            )}
          </>
        )}
        </div>
        <button type="button" onClick={onClear} disabled={!!bulk.progress} aria-label="Clear selection" title="Clear selection"
          className="shrink-0 p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 disabled:opacity-35">
          <X size={16} />
        </button>
      </div>
              {printOpen && (
                <div role="menu" className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-56 rounded-xl bg-white p-1 text-left shadow-xl ring-1 ring-black/10">
                  {DEVICE_SLIP_FORMATS.map(f => (
                    <button key={f.key} type="button" role="menuitem" onClick={() => printAll(f.key)} className="w-full rounded-lg px-3 py-2 text-left hover:bg-stone-100">
                      <span className="block text-sm font-semibold text-stone-800">
                        {f.key === 'thermal' ? thermalLabel(settings.thermalWidth) : f.label}
                        {f.key === settings.slipFormat && <span className="ml-1.5 text-[10px] font-normal text-emerald-700">default</span>}
                      </span>
                      <span className="block text-[11px] text-stone-500">{f.key === 'thermal' ? 'One after another on the roll' : 'One slip per sheet'}</span>
                    </button>
                  ))}
                </div>
              )}
    </div>
    </div>
  );
}

function BookingsTable({
  bookings, onStatus, onDelete, busyId, compact = false, pageSize: initialPageSize = 10, bulk,
}: {
  bookings: LalithaBooking[];
  onStatus: (b: LalithaBooking, status: LalithaBooking['status']) => void;
  /** Only passed for the super admin. */
  onDelete?: (b: LalithaBooking) => void;
  busyId: string | null;
  compact?: boolean;
  pageSize?: number;
  /** Bookings page: row selection + bulk actions. */
  bulk?: BulkHandlers;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const selectable = !!bulk && !compact;

  // New filter / tab: back to page 1, and drop selections that are no longer listed.
  React.useEffect(() => { setPage(1); }, [bookings.length]);
  React.useEffect(() => {
    setSelected(sel => {
      if (sel.size === 0) return sel;
      const ids = new Set(bookings.map(b => b.id));
      const next = new Set([...sel].filter(id => ids.has(id)));
      return next.size === sel.size ? sel : next;
    });
  }, [bookings]);

  if (bookings.length === 0) {
    return <p className="text-sm text-warm-cream/40 px-5 py-10 text-center">No bookings found.</p>;
  }

  const pageCount = Math.max(1, Math.ceil(bookings.length / pageSize));
  const current = Math.min(page, pageCount);
  const paginated = compact ? bookings : bookings.slice((current - 1) * pageSize, current * pageSize);
  const pageSelected = paginated.filter(b => selected.has(b.id)).length;
  const allOnPage = pageSelected === paginated.length && paginated.length > 0;

  const toggle = (id: string) => setSelected(sel => {
    const next = new Set(sel);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const togglePage = () => setSelected(sel => {
    const next = new Set(sel);
    paginated.forEach(b => (allOnPage ? next.delete(b.id) : next.add(b.id)));
    return next;
  });
  const selectedList = bookings.filter(b => selected.has(b.id));

  const ActionButtons = ({ b }: { b: LalithaBooking }) => (
    <div className="flex gap-1.5">
      {busyId === b.id ? (
        <Loader2 size={16} className="animate-spin text-warm-cream/50" />
      ) : (
        <>
          {b.status !== 'approved' && b.status !== 'completed' && (
            <button type="button" title="Approve" aria-label={`Approve ${b.booking_ref}`} onClick={() => onStatus(b, 'approved')} className="p-1.5 rounded-lg border border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/15"><Check size={14} /></button>
          )}
          {b.status === 'approved' && (
            <button type="button" title="Mark completed" aria-label={`Mark ${b.booking_ref} completed`} onClick={() => onStatus(b, 'completed')} className="p-1.5 rounded-lg border border-sky-500/30 text-sky-700 hover:bg-sky-500/15"><CheckCheck size={14} /></button>
          )}
          {b.status !== 'rejected' && b.status !== 'completed' && (
            <button type="button" title="Reject" aria-label={`Reject ${b.booking_ref}`} onClick={() => onStatus(b, 'rejected')} className="p-1.5 rounded-lg border border-red-500/30 text-red-700 hover:bg-red-500/15"><X size={14} /></button>
          )}
          {(b.status === 'rejected' || b.status === 'completed') && (
            <button type="button" title="Move back to pending" aria-label={`Reset ${b.booking_ref} to pending`} onClick={() => onStatus(b, 'pending')} className="p-1.5 rounded-lg border text-warm-cream/50 hover:text-warm-cream" style={{ borderColor: 'var(--at-border-scan)' }}><RefreshCw size={14} /></button>
          )}
          <SlipPrintButton slip={() => bookingToSlip(b)} useDeviceSettings compact label={`Print slip ${b.booking_ref}`} menuAlign="right"
            className="inline-flex items-center p-1.5 rounded-lg border border-stone-300 text-warm-cream/60 hover:text-warm-cream" />
          {onDelete && (
            <button type="button" title="Delete booking" aria-label={`Delete ${b.booking_ref}`} onClick={() => onDelete(b)} className="p-1.5 rounded-lg border border-red-500/30 text-red-700 hover:bg-red-500/15"><Trash2 size={14} /></button>
          )}
        </>
      )}
    </div>
  );

  const DetailPanel = ({ b }: { b: LalithaBooking }) => (
    <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
      {[
        ['Gotram', b.gotram], ['Nakshatram', b.nakshatram],
        ['Family members', b.family_members], ['Unit price', formatINR(b.unit_price)],
        ['Payment', `${b.payment_status === 'credit' ? 'CREDIT (payment due)' : b.payment_mode}${b.upi_reference ? ` · ${b.upi_reference}` : ''}${b.payment_reference ? ` · ${b.payment_reference}` : ''}`],
        ...(b.source === 'counter' ? [['Issued at counter', b.created_by ?? '—'] as [string, string]] : []),
        ...(b.aadhaar_number ? [['Aadhaar', b.aadhaar_number.replace(/(\d{4})(?=\d)/g, '$1 ')] as [string, string]] : []),
        ...(b.pan_number ? [['PAN', b.pan_number] as [string, string]] : []),
        ...(b.address ? [['Address', b.address] as [string, string]] : []),
        ['All dates', b.seva_dates.map(fmtDate).join(', ')], ['Admin notes', b.admin_notes],
        ['Temple visits', b.visit_count ? `${b.visit_count} of ${b.seva_dates.length}${b.last_visit_at ? ` · last ${fmtDateTime(b.last_visit_at)}` : ''}` : null],
      ].map(([k, v]) => (
        <div key={k as string}>
          <dt className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/40">{k}</dt>
          <dd className="text-warm-cream/80 mt-0.5 break-words">{v || '—'}</dd>
        </div>
      ))}
    </dl>
  );

  const pager = !compact && (
    <Pagination page={current} pageCount={pageCount} total={bookings.length} pageSize={pageSize} label="bookings"
      onPage={setPage} onPageSize={n => { setPageSize(n); setPage(1); }} />
  );
  const rowTint = (id: string) => (selected.has(id) ? 'bg-sacred-red/[0.04]' : '');
  const cols = (compact ? 6 : 8) + (selectable ? 1 : 0);

  return (
    <>
      {/* Phones and tablets: each booking on two lines */}
      <div className="xl:hidden divide-y divide-[color:var(--at-border)]">
        {selectable && (
          <div className="flex items-center gap-3 px-4 py-2.5" style={{ background: 'var(--at-table-head)' }}>
            <RoundCheck checked={allOnPage} indeterminate={pageSelected > 0 && !allOnPage} onChange={togglePage} label="Select all on this page" />
            <span className="text-xs text-warm-cream/60">{selected.size ? `${selected.size} selected` : 'Select all on this page'}</span>
          </div>
        )}
        {paginated.map(b => {
          const open = openId === b.id;
          const dates = b.seva_dates.length <= 2
            ? b.seva_dates.map(fmtDate).join(', ')
            : `${fmtDate(b.seva_dates[0])} +${b.seva_dates.length - 1} more`;
          return (
            <div key={b.id} className={`flex gap-3 px-4 py-3 cursor-pointer hover:bg-black/[0.02] ${rowTint(b.id)}`}
              onClick={() => setOpenId(id => (id === b.id ? null : b.id))} aria-expanded={open}>
              {selectable && <span className="pt-0.5"><RoundCheck checked={selected.has(b.id)} onChange={() => toggle(b.id)} label={`Select ${b.booking_ref}`} /></span>}
              <div className="min-w-0 flex-1">
                {/* Row 1: who · ref · amount · status */}
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="text-sm font-semibold text-warm-cream truncate max-w-full">{b.devotee_name}</span>
                    <a href={`tel:${b.mobile}`} onClick={e => e.stopPropagation()} className="text-xs text-warm-cream/55 hover:text-warm-cream tabular-nums">{b.mobile}</a>
                    <span className="font-mono text-[11px] text-[#8a6d12]">{b.booking_ref}</span>
                    <span className="hidden sm:inline text-[11px] text-warm-cream/40">{fmtDateTime(b.created_at)}</span>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-warm-cream">{formatINR(b.total_amount)}</span>
                  <span className={`shrink-0 inline-block px-2 py-0.5 rounded-full border text-[9px] uppercase tracking-wider ${STATUS_STYLES[b.status]}`}>{b.status}</span>
                </div>
                {/* Row 2: seva · plan · dates · UTR · actions */}
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <div className="min-w-0 w-full sm:w-auto sm:flex-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-warm-cream/55">
                    <span className="text-warm-cream/85 font-medium">{b.seva_name}</span>
                    <span className="capitalize">· {b.seva_type}</span>
                    {!compact && <span>· {dates}</span>}
                    {b.slot_label && <span className="text-[#8a6d12]">· {b.slot_label}</span>}
                    {!compact && b.upi_reference && <span className="font-mono text-[11px] break-all">· UTR {b.upi_reference}</span>}
                    <span className="[&>span]:mt-0"><ModeBadge mode={b.seva_mode} /></span>
                  </div>
                  <div className="w-full sm:w-auto sm:ml-auto flex items-center justify-end gap-2 pt-1.5 sm:pt-0 border-t sm:border-0" style={{ borderColor: 'var(--at-border-dim)' }} onClick={e => e.stopPropagation()}>
                    <ActionButtons b={b} />
                    <button type="button" onClick={() => setOpenId(id => (id === b.id ? null : b.id))} aria-label={open ? 'Hide details' : 'Show details'}
                      className="p-1.5 rounded-lg text-warm-cream/50 hover:text-warm-cream">
                      {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="mt-3 pt-3 border-t cursor-auto" style={{ borderColor: 'var(--at-border-dim)' }} onClick={e => e.stopPropagation()}>
                    <DetailPanel b={b} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {pager}
      </div>

      {/* Wide screens: full table */}
      <div className="hidden xl:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50" style={{ background: 'var(--at-table-head)' }}>
                {selectable && (
                  <th className="pl-4 pr-1 py-3 w-9">
                    <RoundCheck checked={allOnPage} indeterminate={pageSelected > 0 && !allOnPage} onChange={togglePage} label="Select all on this page" />
                  </th>
                )}
                <th className="px-4 py-3 whitespace-nowrap">Ref / Booked</th>
                <th className="px-4 py-3">Devotee</th>
                <th className="px-4 py-3">Seva</th>
                {!compact && <th className="px-4 py-3">Dates</th>}
                <th className="px-4 py-3 text-right">Amount</th>
                {!compact && <th className="px-4 py-3">UTR</th>}
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map(b => (
                <React.Fragment key={b.id}>
                  <tr className={`border-t align-top hover:bg-black/[0.02] cursor-pointer ${rowTint(b.id)}`} style={{ borderColor: 'var(--at-border)' }} onClick={() => setOpenId(id => (id === b.id ? null : b.id))}>
                    {selectable && (
                      <td className="pl-4 pr-1 py-3">
                        <RoundCheck checked={selected.has(b.id)} onChange={() => toggle(b.id)} label={`Select ${b.booking_ref}`} />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs text-[#8a6d12] whitespace-nowrap">{b.booking_ref}</p>
                      <p className="text-[11px] text-warm-cream/40 mt-0.5 whitespace-nowrap">{fmtDateTime(b.created_at)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-warm-cream/90">{b.devotee_name}</p>
                      <a href={`tel:${b.mobile}`} onClick={e => e.stopPropagation()} className="text-[11px] text-warm-cream/50 hover:text-warm-cream">{b.mobile}</a>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-warm-cream/85">{b.seva_name}</p>
                      <p className="text-[11px] text-warm-cream/40 capitalize">{b.seva_type} · {b.seva_category.replace(/\s*\(.*\)\s*$/, '')}</p>
                      {b.slot_label && <p className="text-[11px] text-[#8a6d12]">{b.slot_label}</p>}
                      <ModeBadge mode={b.seva_mode} />
                    </td>
                    {!compact && (
                      <td className="px-4 py-3 text-xs text-warm-cream/70 whitespace-nowrap">
                        {b.seva_dates.slice(0, 3).map(d => <div key={d}>{fmtDate(d)}</div>)}
                        {b.seva_dates.length > 3 && <div className="text-warm-cream/40">+{b.seva_dates.length - 3} more</div>}
                      </td>
                    )}
                    <td className="px-4 py-3 text-right tabular-nums text-warm-cream">{formatINR(b.total_amount)}</td>
                    {!compact && <td className="px-4 py-3 font-mono text-xs text-warm-cream/70">{b.upi_reference ?? '—'}</td>}
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wider ${STATUS_STYLES[b.status]}`}>{b.status}</span>
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex justify-end">
                        <ActionButtons b={b} />
                      </div>
                    </td>
                  </tr>
                  {openId === b.id && (
                    <tr style={{ background: 'var(--at-surface-2)' }}>
                      <td colSpan={cols} className="px-4 py-4">
                        <DetailPanel b={b} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {pager}
      </div>

      {selectable && selected.size > 0 && (
        <BulkBar selected={selectedList} total={bookings.length} bulk={bulk!}
          onSelectAll={() => setSelected(new Set(bookings.map(b => b.id)))} onClear={() => setSelected(new Set())} />
      )}
    </>
  );
}

function toCsv(rows: LalithaBooking[]) {
  const head = ['Booking Ref', 'Booked At', 'Devotee', 'Mobile', 'Gotram', 'Nakshatram', 'Family Members', 'Category', 'Seva', 'Type', 'Seva Mode', 'Time Slot', 'Visits', 'Dates', 'Unit Price', 'Total', 'Payment Mode', 'UTR', 'Status', 'Admin Notes'];
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const body = rows.map(b => [
    b.booking_ref, b.created_at, b.devotee_name, b.mobile, b.gotram, b.nakshatram, b.family_members,
    b.seva_category, b.seva_name, b.seva_type, b.seva_mode === 'online' ? 'Online seva' : 'Temple visit', b.slot_label, b.visit_count ?? 0, b.seva_dates.join(' '), b.unit_price, b.total_amount,
    b.payment_mode, b.upi_reference, b.status, b.admin_notes,
  ].map(esc).join(','));
  return [head.join(','), ...body].join('\n');
}

// Shortened category labels for filter chips
const CATEGORY_LABELS: Record<string, string> = {
  'SRI LALITHAMBICA (శ్రీ లలితాంబికా)': 'Lalithambica',
  'Mani Dweepam (మణిద్వీపం)': 'Mani Dweepam',
  'NITYA ABHISHEKAMULU (నిత్య అభిషేకములు)': 'Abhishekam',
  'Nitya Poojalu (నిత్యపూజలు)': 'Poojas',
  'GURUVULU (గురువులు)': 'Guru',
  'Vaikuntam (వైకుంఠం)': 'Vaikuntam',
  'SAM, SUN, MON Homams (శని, ఆది, సోమ హోమములు)': 'Homams',
  'TUE, WED Homams (మంగళ, బుధ హోమములు)': 'Tue/Wed Homams',
  'THU, FRI Homams (గురు, శుక్ర హోమములు)': 'Thu/Fri Homams',
  'Sahasra & Special (సహస్ర & స్పెషల్)': 'Special',
  'Anna Prasada (అన్న ప్రసాద)': 'Anna Prasada',
  'Goseva (గోసేవ)': 'Goseva',
};

function SevasManager({ canDelete }: { canDelete: boolean }) {
  const [sevas, setSevas] = useState<LalithaSeva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drafts, setDrafts] = useState<Record<number, Partial<LalithaSeva>>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [filter, setFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [godFilter, setGodFilter] = useState<string>('all');
  const [subFilter, setSubFilter] = useState<string>('all');
  const [bSub, setBSub] = useState('');
  // Edit seva details (popup)
  type EditForm = { name: string; category: string; subcategory: string; god: string; daily: string; weekly: string; monthly: string; yearly: string; is_active: boolean;
    /** Weekday (0 = Sun) → price overriding the daily price, as typed. */
    dayPrices: Record<string, string> };
  const [editId, setEditId] = useState<number | null>(null);
  const [ef, setEf] = useState<EditForm | null>(null);
  const [editErr, setEditErr] = useState('');
  const [editBusy, setEditBusy] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [kindFilter, setKindFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [adding, setAdding] = useState(false);
  const [newSeva, setNewSeva] = useState({ category: SEVA_GROUPS[0] as string, group: SEVA_GROUPS[0] as string, subcategory: '', kind: '', name: '', god: '', daily: '', weekly: '', monthly: '', yearly: '' });
  // Bulk selection + actions
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [bulkMsg, setBulkMsg] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bp, setBp] = useState({ plan: 'all', mode: 'set', value: '' });
  const [bCat, setBCat] = useState('');
  const [bGod, setBGod] = useState('');
  // Rename / delete a Category, Seva type or God across the catalog (from the dropdowns' pencil / bin).
  type ManageField = 'category' | 'kind' | 'god';
  const [manage, setManage] = useState<{ field: ManageField; value: string; mode: 'edit' | 'delete' } | null>(null);
  const [manageTo, setManageTo] = useState('');
  const [manageBusy, setManageBusy] = useState(false);
  const [manageMsg, setManageMsg] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [slots, setSlots] = useState<SevaSlot[]>([]);
  const [schedId, setSchedId] = useState<number | null>(null);
  const [sched, setSched] = useState<{ days: number[]; slot_ids: number[] }>({ days: ALL_DAYS, slot_ids: [] });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [{ sevas: list }, slotRes] = await Promise.all([
        api.get<{ sevas: LalithaSeva[] }>('/api/admin/sevas'),
        api.get<{ slots: SevaSlot[] }>('/api/admin/slots').catch(() => ({ slots: [] as SevaSlot[] })),
      ]);
      setSevas(list);
      setSlots(slotRes.slots);
      setError('');
    } catch (e) {
      setError(errMsg(e, 'Could not load sevas.'));
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toNum = (v: string) => (v.trim() === '' ? null : Number(v));

  const openEdit = (s: LalithaSeva) => {
    const x = splitSeva(s);
    setEditId(s.id); setEditErr('');
    setEf({
      name: s.name, category: s.category, subcategory: s.subcategory ?? '', god: s.god?.trim() || x.god,
      daily: s.daily_price == null ? '' : String(s.daily_price), weekly: s.weekly_price == null ? '' : String(s.weekly_price),
      monthly: s.monthly_price == null ? '' : String(s.monthly_price), yearly: s.yearly_price == null ? '' : String(s.yearly_price),
      is_active: s.is_active !== false,
      dayPrices: Object.fromEntries(Object.entries(s.day_prices ?? {}).map(([d, v]) => [d, String(v)])),
    });
  };
  const saveEdit = async () => {
    const orig = sevas.find(x => x.id === editId);
    if (!orig || !ef) return;
    if (!ef.name.trim()) { setEditErr('Enter the seva name.'); return; }
    if (!ef.category.trim()) { setEditErr('Choose the category.'); return; }
    const prices = [ef.daily, ef.weekly, ef.monthly, ef.yearly].map(toNum);
    if (prices.some(v => v != null && (!Number.isFinite(v) || v < 0))) { setEditErr('Prices must be positive numbers.'); return; }
    if (prices.every(v => v == null)) { setEditErr('Enter at least one price.'); return; }
    // Send only what changed (God / sub-category need the database upgrade, so leave them out unless edited).
    const patch: Record<string, unknown> = {};
    if (ef.name.trim() !== orig.name) patch.name = ef.name.trim();
    if (ef.category.trim() !== orig.category) patch.category = ef.category.trim();
    if (ef.is_active !== (orig.is_active !== false)) patch.is_active = ef.is_active;
    (['daily', 'weekly', 'monthly', 'yearly'] as const).forEach((k, i) => { if (prices[i] !== orig[`${k}_price` as const]) patch[`${k}_price`] = prices[i]; });
    const dayPrices: Record<string, number> = {};
    for (const [d, v] of Object.entries(ef.dayPrices)) {
      const n = toNum(v);
      if (n != null && (!Number.isFinite(n) || n < 0)) { setEditErr('Weekday prices must be positive numbers.'); return; }
      if (n) dayPrices[d] = n;
    }
    if (JSON.stringify(dayPrices) !== JSON.stringify(orig.day_prices ?? {})) patch.day_prices = dayPrices;
    const origGod = orig.god?.trim() || splitSeva(orig).god;
    if (ef.god.trim() !== origGod) patch.god = ef.god.trim();
    if (Object.keys(patch).length === 0) { setEditId(null); return; }
    setEditBusy(true); setEditErr('');
    try {
      const { seva } = await api.patch<{ seva: LalithaSeva }>(`/api/admin/sevas/${orig.id}`, patch);
      setSevas(list => list.map(x => (x.id === orig.id ? seva : x)));
      setDrafts(d => { const n = { ...d }; delete n[orig.id]; return n; });
      setEditId(null);
    } catch (e) {
      setEditErr(errMsg(e, 'Could not save. Please try again.'));
    } finally {
      setEditBusy(false);
    }
  };

  const openSchedule = (s: LalithaSeva) => {
    if (schedId === s.id) { setSchedId(null); return; }
    setSchedId(s.id);
    setSched({ days: s.available_days?.length ? s.available_days : ALL_DAYS, slot_ids: s.slot_ids ?? [] });
  };
  const saveSchedule = async (s: LalithaSeva) => {
    setSavingId(s.id);
    try {
      const { seva } = await api.patch<{ seva: LalithaSeva }>(`/api/admin/sevas/${s.id}`, { available_days: sched.days, slot_ids: sched.slot_ids });
      setSevas(list => list.map(x => (x.id === s.id ? seva : x)));
      setSchedId(null);
      setError('');
    } catch (e) {
      setError(`Schedule not saved: ${errMsg(e, 'please try again')}`);
    } finally {
      setSavingId(null);
    }
  };

  const setDraft = (id: number, patch: Partial<LalithaSeva>) =>
    setDrafts(d => ({ ...d, [id]: { ...d[id], ...patch } }));
  // Rates are read-only until "Quick edit" is clicked on that row.
  const [quickIds, setQuickIds] = useState<Set<number>>(() => new Set());
  const startQuick = (id: number) => setQuickIds(c => new Set(c).add(id));
  const cancelQuick = (id: number) => {
    setQuickIds(c => { const n = new Set(c); n.delete(id); return n; });
    setDrafts(d => { const n = { ...d }; delete n[id]; return n; });
  };

  const save = async (s: LalithaSeva) => {
    const patch = drafts[s.id];
    if (!patch) return;
    setSavingId(s.id);
    try {
      const { seva } = await api.patch<{ seva: LalithaSeva }>(`/api/admin/sevas/${s.id}`, patch);
      setSevas(list => list.map(x => (x.id === s.id ? seva : x)));
      setError('');
    } catch (e) {
      setError(`Save failed: ${errMsg(e, 'please try again')}`);
      return;
    } finally {
      setSavingId(null);
    }
    cancelQuick(s.id);
  };

  const removeSeva = async (s: LalithaSeva) => {
    if (!window.confirm(`Delete the seva "${s.name}"?\n\nIt will disappear from the website. Past bookings keep their details. To only hide it, use the Active toggle instead.`)) return;
    setSavingId(s.id);
    try {
      await api.del(`/api/admin/sevas/${s.id}`);
      setSevas(list => list.filter(x => x.id !== s.id));
      setDrafts(d => { const n = { ...d }; delete n[s.id]; return n; });
      setError('');
    } catch (e) {
      setError(`Delete failed: ${errMsg(e, 'please try again')}`);
    } finally {
      setSavingId(null);
    }
  };

  const toggleActive = async (s: LalithaSeva) => {
    setSavingId(s.id);
    try {
      const { seva } = await api.patch<{ seva: LalithaSeva }>(`/api/admin/sevas/${s.id}`, { is_active: !s.is_active });
      setSevas(list => list.map(x => (x.id === s.id ? seva : x)));
    } catch (e) {
      setError(`Update failed: ${errMsg(e, 'please try again')}`);
    } finally {
      setSavingId(null);
    }
  };

  const addSeva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeva.name.trim()) return;
    const prices = [newSeva.daily, newSeva.weekly, newSeva.monthly, newSeva.yearly].map(toNum);
    if (prices.every(p => p == null)) { setError('Enter at least one price for the new seva.'); return; }
    setSavingId(-1);
    let created: LalithaSeva;
    try {
      ({ seva: created } = await api.post<{ seva: LalithaSeva }>('/api/admin/sevas', {
        category: newSeva.category.trim(), name: newSeva.name.trim(), ...(newSeva.god.trim() ? { god: newSeva.god.trim() } : {}),
        daily_price: prices[0], weekly_price: prices[1], monthly_price: prices[2], yearly_price: prices[3],
      }));
    } catch (e) {
      setError(`Could not add seva: ${errMsg(e, 'please try again')}`);
      return;
    } finally {
      setSavingId(null);
    }
    setSevas(list => [...list, created]);
    setNewSeva(n => ({ ...n, name: '', god: '', kind: '', subcategory: '', daily: '', weekly: '', monthly: '', yearly: '' }));
    setNameTouched(false);
    setAdding(false);
    setError('');
  };

  // Get unique categories from sevas
  // Built-in categories first, then any category the admin created.
  // Standard categories first, then any the admin added.
  const allCategories = useMemo(() => [...new Set<string>([...SEVA_GROUPS, ...groupsIn(sevas)])], [sevas]);
  const availableCategories = useMemo(() => {
    const cats = new Set(sevas.map(s => s.category));
    return allCategories.filter(c => cats.has(c));
  }, [sevas, allCategories]);

  // God → seva classification, derived from the seva name (same rule as the booking form).
  const godOf = useMemo(() => new Map(sevas.map(s => [s.id, splitSeva(s)])), [sevas]);
  // Category → Seva → God / Goddess: each list narrows the next.
  const kindsInScope = useMemo(() => kindsIn(sevas.filter(s => categoryFilter === 'all' || s.category === categoryFilter), groupFilter), [sevas, categoryFilter, groupFilter]);
  const godsInScope = useMemo(() => {
    const out = new Set<string>();
    sevas.forEach(s => {
      const x = godOf.get(s.id)!;
      if ((categoryFilter === 'all' || s.category === categoryFilter) && (groupFilter === 'all' || sevaGroup(s) === groupFilter) && (kindFilter === 'all' || x.seva === kindFilter) && x.god) out.add(x.god);
    });
    return [...out].sort((a, b) => a.localeCompare(b));
  }, [sevas, categoryFilter, groupFilter, kindFilter, godOf]);
  const allSubs = useMemo(() => [...new Set(sevas.map(s => s.subcategory).filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b)), [sevas]);

  // Same God + seva + name listed under more than one category: flag it so it can be cleaned up.
  const dupOf = useMemo(() => {
    const groups = new Map<string, LalithaSeva[]>();
    sevas.forEach(s => {
      const x = godOf.get(s.id)!;
      const k = `${x.god}|${x.seva}|${tidyName(s.name).toLowerCase().replace(/\s+/g, ' ')}`;
      groups.set(k, [...(groups.get(k) ?? []), s]);
    });
    const out = new Map<number, string[]>();
    groups.forEach(list => { if (list.length > 1) list.forEach(s => out.set(s.id, list.filter(o => o.id !== s.id).map(o => tidyCategory(o.category)))); });
    return out;
  }, [sevas, godOf]);
  const catOrder = useMemo(() => [...new Set(sevas.map(s => s.category))], [sevas]);
  const visible = sevas.filter(s => {
    const g = godOf.get(s.id)!;
    const matchesCategory = categoryFilter === 'all' || s.category === categoryFilter;
    const matchesGod = godFilter === 'all' || g.god === godFilter;
    const matchesGroup = groupFilter === 'all' || sevaGroup(s) === groupFilter;
    const matchesKind = kindFilter === 'all' || g.seva === kindFilter;
    const matchesSearch = !filter || `${s.category} ${g.god} ${s.name}`.toLowerCase().includes(filter.toLowerCase());
    return matchesCategory && matchesGroup && matchesGod && matchesKind && matchesSearch;
  }).sort((a, b) => {
    // Group by category (catalog order), then God, then seva.
    const ga = godOf.get(a.id)!, gb = godOf.get(b.id)!;
    return catOrder.indexOf(a.category) - catOrder.indexOf(b.category) || ga.god.localeCompare(gb.god) || ga.seva.localeCompare(gb.seva);
  });

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageRows = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const unsaved = Object.keys(drafts).length;

  // ── bulk selection & actions ────────────────────────────────────────────────
  const allGods = useMemo(() => [...new Set(sevas.map(s => godOf.get(s.id)!.god).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [sevas, godOf]);
  const pageAllOn = pageRows.length > 0 && pageRows.every(s => sel.has(s.id));
  const toggleSel = (id: number) => setSel(cur => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const togglePage = () => setSel(cur => { const n = new Set(cur); pageRows.forEach(s => (pageAllOn ? n.delete(s.id) : n.add(s.id))); return n; });
  const selected = sevas.filter(s => sel.has(s.id));

  /** Applies a patch to each selected seva, one at a time, then reports how many worked. */
  const bulkPatch = async (doing: string, make: (s: LalithaSeva) => Record<string, unknown> | null) => {
    setBulkBusy(true); setBulkMsg(''); setError('');
    let ok = 0, skipped = 0, failed = 0, firstErr = '';
    for (const s of selected) {
      const patch = make(s);
      if (!patch) { skipped++; continue; }
      try {
        const { seva } = await api.patch<{ seva: LalithaSeva }>(`/api/admin/sevas/${s.id}`, patch);
        setSevas(list => list.map(x => (x.id === s.id ? seva : x)));
        ok++;
      } catch (e) { failed++; firstErr ||= errMsg(e, 'failed'); }
    }
    setBulkBusy(false);
    setBulkMsg(`${doing}: ${ok} updated${skipped ? `, ${skipped} skipped` : ''}${failed ? `, ${failed} failed (${firstErr})` : ''}.`);
  };
  const bulkPrice = () => {
    const v = Number(bp.value);
    if (bp.value.trim() === '' || !Number.isFinite(v) || v < 0) { setError('Enter a valid amount or percentage.'); return; }
    const keys = (bp.plan === 'all' ? FREQUENCIES.map(f => f.key) : [bp.plan]) as SevaFrequency[];
    const label = bp.mode === 'set' ? `Set to ₹${v}` : `${bp.mode === 'up' ? 'Increase' : 'Decrease'} by ${v}%`;
    if (!window.confirm(`${label} for ${bp.plan === 'all' ? 'all existing plans' : `the ${bp.plan} plan`} on ${selected.length} seva${selected.length === 1 ? '' : 's'}?`)) return;
    void bulkPatch('Price change', s => {
      const patch: Record<string, unknown> = {};
      for (const k of keys) {
        const key = `${k}_price` as const;
        const cur = s[key];
        if (bp.mode === 'set') { if (bp.plan === 'all' && cur == null) continue; patch[key] = v; }
        else { if (cur == null) continue; patch[key] = Math.max(0, Math.round(cur * (1 + (bp.mode === 'up' ? v : -v) / 100))); }
      }
      return Object.keys(patch).length ? patch : null;
    });
  };
  const bulkDelete = async () => {
    if (!window.confirm(`Delete ${selected.length} seva${selected.length === 1 ? '' : 's'}?\n\nThey disappear from the website. Past bookings keep their details. To only hide them, use Hide instead.`)) return;
    setBulkBusy(true); setBulkMsg(''); setError('');
    let ok = 0, failed = 0;
    for (const s of selected) {
      try { await api.del(`/api/admin/sevas/${s.id}`); setSevas(list => list.filter(x => x.id !== s.id)); setSel(c => { const n = new Set(c); n.delete(s.id); return n; }); ok++; }
      catch { failed++; }
    }
    setBulkBusy(false);
    setBulkMsg(`Deleted ${ok}${failed ? `, ${failed} failed` : ''}.`);
  };

  // ── Rename / merge / delete a dropdown value ──────────────────────────────────
  const FIELD_LABEL: Record<ManageField, string> = { category: 'category', kind: 'seva type', god: 'God / Goddess / Guru' };
  const valueOf = (s: LalithaSeva, f: ManageField) => (f === 'category' ? sevaGroup(s) : f === 'kind' ? godOf.get(s.id)!.seva : godOf.get(s.id)!.god);
  const usersOf = (f: ManageField, v: string) => sevas.filter(s => valueOf(s, f) === v);
  const openManage = (field: ManageField, mode: 'edit' | 'delete') => (value: string) => {
    setManage({ field, value, mode }); setManageTo(mode === 'edit' ? value : ''); setManageMsg('');
  };
  /** What renaming `from` to `to` would do: the patches, plus rows skipped because they would duplicate a seva. */
  const planRename = (f: ManageField, from: string, to: string) => {
    const affected = usersOf(f, from);
    const taken = new Set(sevas.filter(s => !affected.includes(s)).map(s => `${s.category}|${s.name.trim().toLowerCase()}`));
    const changes: { s: LalithaSeva; patch: Record<string, unknown> }[] = [];
    const dups: LalithaSeva[] = [];
    const bad: LalithaSeva[] = [];
    for (const s of affected) {
      const patch: Record<string, unknown> = {};
      let name = s.name;
      let category = s.category;
      if (f === 'category') { category = to; patch.category = to; }
      if (f === 'god') { name = renameGodInName(s.name, from, to); patch.god = to; }
      if (f === 'kind') {
        const n = renameKindInName(s.name, to);
        if (!n || splitSeva({ ...s, name: n }).seva !== to) { bad.push(s); continue; }
        name = n;
        const god = godOf.get(s.id)!.god;
        if (god && splitSeva({ ...s, name: n, god: '' }).god !== god) patch.god = god; // keep the same God
      }
      if (name !== s.name && /[A-Z]/.test(s.name) && !/[a-z]/.test(s.name)) name = titleCase(name.toUpperCase()); // was ALL CAPS
      if (name !== s.name) patch.name = name;
      const key = `${category}|${name.trim().toLowerCase()}`;
      if (taken.has(key)) { dups.push(s); continue; }
      taken.add(key);
      changes.push({ s, patch });
    }
    return { affected, changes, dups, bad };
  };
  const applyRename = async () => {
    if (!manage) return;
    const to = tidyName(manageTo.trim());
    if (!to || to === manage.value) return;
    const { changes, dups, bad } = planRename(manage.field, manage.value, to);
    setManageBusy(true); setManageMsg('');
    let ok = 0, failed = 0, firstErr = '';
    for (const { s, patch } of changes) {
      try {
        const { seva } = await api.patch<{ seva: LalithaSeva }>(`/api/admin/sevas/${s.id}`, patch);
        setSevas(list => list.map(x => (x.id === s.id ? seva : x)));
        ok++;
      } catch (e) { failed++; firstErr ||= errMsg(e, 'failed'); }
    }
    setManageBusy(false);
    // Keep the open forms pointing at the new value.
    const from = manage.value;
    if (manage.field === 'category') { setNewSeva(n => (n.group === from ? { ...n, category: to, group: to } : n)); setBCat(c => (c === from ? to : c)); setEf(e => (e && e.category === from ? { ...e, category: to } : e)); }
    if (manage.field === 'kind') setNewSeva(n => (n.kind === from ? { ...n, kind: to } : n));
    if (manage.field === 'god') { setNewSeva(n => (n.god === from ? { ...n, god: to } : n)); setBGod(g => (g === from ? to : g)); setEf(e => (e && e.god === from ? { ...e, god: to } : e)); }
    const msg = `“${from}” → “${to}”: ${ok} seva${ok === 1 ? '' : 's'} updated`
      + (dups.length ? `, ${dups.length} skipped (a seva with that name already exists: ${dups.slice(0, 3).map(x => x.name).join(', ')}${dups.length > 3 ? '…' : ''})` : '')
      + (bad.length ? `, ${bad.length} skipped (name has no seva type to replace)` : '')
      + (failed ? `, ${failed} failed (${firstErr})` : '') + '.';
    if (failed || dups.length || bad.length) setManageMsg(msg); else { setManage(null); setBulkMsg(msg); }
  };
  const deleteUsers = async () => {
    if (!manage) return;
    const list = usersOf(manage.field, manage.value);
    if (!window.confirm(`Delete “${manage.value}” and its ${list.length} seva${list.length === 1 ? '' : 's'}?\n\nThey disappear from the website. Past bookings keep their details. To keep the sevas, move them instead.`)) return;
    setManageBusy(true); setManageMsg('');
    let ok = 0, failed = 0;
    for (const s of list) {
      try { await api.del(`/api/admin/sevas/${s.id}`); setSevas(l => l.filter(x => x.id !== s.id)); setSel(c => { const n = new Set(c); n.delete(s.id); return n; }); ok++; }
      catch { failed++; }
    }
    setManageBusy(false);
    const msg = `Deleted “${manage.value}”: ${ok} seva${ok === 1 ? '' : 's'} removed${failed ? `, ${failed} failed` : ''}.`;
    if (failed) setManageMsg(msg); else { setManage(null); setBulkMsg(msg); }
  };
  const manageOptions = (f: ManageField) => (f === 'category' ? allCategories
    : f === 'kind' ? [...new Set<string>([...GOD_SEVAS, ...sevas.map(x => godOf.get(x.id)!.seva)])].sort((a, b) => a.localeCompare(b))
      : allGods);
  /** Pencil / bin handlers for a dropdown; the bin only for roles that may delete sevas. */
  const manageProps = (f: ManageField) => ({ onEdit: openManage(f, 'edit'), onDelete: canDelete ? openManage(f, 'delete') : undefined });

  return (
    <div className="space-y-4">
      {/* Search and Add */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-cream/30" />
          <input className={`${fieldCls} pl-9`} style={fieldStyle} placeholder="Search sevas…" value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }} />
        </div>
        <button type="button" onClick={() => setAdding(a => !a)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase">
          <Plus size={14} /> {adding ? 'Cancel' : 'New'}
        </button>
      </div>

      {/* Filters: stacked on phones, two columns on tablets, one row on desktops */}
      <div className="grid gap-2.5 sm:gap-3 grid-cols-2 lg:grid-cols-3">
        <label className="block min-w-0">
          <span className="block font-ui text-[10px] tracking-[0.15em] uppercase text-warm-cream/50 mb-1">Category</span>
          <select value={groupFilter} onChange={e => { setGroupFilter(e.target.value); setKindFilter('all'); setGodFilter('all'); setPage(1); }}
            className={`${fieldCls} py-2 pr-8 w-full truncate text-[13px] sm:text-sm [&>option]:bg-white`} style={fieldStyle}>
            <option value="all">All Categories ({sevas.length})</option>
            {allCategories.map(g => <option key={g} value={g}>{g} ({sevas.filter(x => sevaGroup(x) === g).length})</option>)}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="block font-ui text-[10px] tracking-[0.15em] uppercase text-warm-cream/50 mb-1">Seva</span>
          <select value={kindFilter} onChange={e => { setKindFilter(e.target.value); setGodFilter('all'); setPage(1); }}
            className={`${fieldCls} py-2 pr-8 w-full truncate text-[13px] sm:text-sm [&>option]:bg-white`} style={fieldStyle}>
            <option value="all">All Sevas</option>
            {kindsInScope.map(k => <option key={k} value={k}>{k}</option>)}
          </select>
        </label>
        <label className="block min-w-0 col-span-2 lg:col-span-1">
          <span className="block font-ui text-[10px] tracking-[0.15em] uppercase text-warm-cream/50 mb-1">{godLabel(groupFilter)}</span>
          <select value={godFilter} onChange={e => { setGodFilter(e.target.value); setPage(1); }}
            className={`${fieldCls} py-2 pr-8 w-full truncate text-[13px] sm:text-sm [&>option]:bg-white`} style={fieldStyle}>
            <option value="all">{kindFilter === 'all' ? (groupFilter === 'Gurus' ? 'All Gurus' : 'All Gods') : `All for ${kindFilter}`} ({godsInScope.length})</option>
            {godsInScope.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-warm-cream/40">
          {visible.length} of {sevas.length} sevas match
        </span>
        {unsaved > 0 && (
          <span className="text-xs text-amber-700 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5">
            {unsaved} unsaved change{unsaved === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{error}</div>}

      {adding && (
        <form onSubmit={addSeva} className="rounded-2xl border p-4 space-y-4" style={{ borderColor: 'var(--at-gold-border)', background: 'var(--at-gold-hint)' }}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Category *</label>
              <ComboBox ariaLabel="Category" value={newSeva.category} options={allCategories} placeholder="Search or add a category" newLabel="Add category" format={tidyName} {...manageProps('category')}
                onChange={v => setNewSeva(n => ({ ...n, category: v, group: v, kind: '', god: '', subcategory: '', name: nameTouched ? n.name : '' }))} />
            </div>
            <div>
              <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Seva *</label>
              <ComboBox ariaLabel="Seva type" value={newSeva.kind} options={kindsIn(sevas, newSeva.group)} {...manageProps('kind')}
                placeholder="Archana, Pooja, Abhishekam…" newLabel="Add seva type" format={tidyName}
                onChange={v => setNewSeva(n => ({ ...n, kind: v, name: nameTouched ? n.name : [n.god, v].filter(Boolean).join(' ') }))} />
            </div>
            <div>
              <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">{godLabel(newSeva.group)} <span className="normal-case tracking-normal text-warm-cream/40">(leave empty for general sevas)</span></label>
              <ComboBox ariaLabel="God, goddess or guru" value={newSeva.god} {...manageProps('god')}
                options={[...new Set(sevas.filter(x => sevaGroup(x) === newSeva.group).map(x => godOf.get(x.id)!.god).filter(Boolean))].sort((a, b) => a.localeCompare(b))}
                placeholder={newSeva.group === 'Gurus' ? 'Search or add a Guru' : 'Search or add a God / Goddess'} newLabel={newSeva.group === 'Gurus' ? 'Add Guru' : 'Add God / Goddess'} format={tidyName}
                onChange={v => setNewSeva(n => ({ ...n, god: v, name: nameTouched ? n.name : [v, n.kind].filter(Boolean).join(' ') }))} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Seva name * <span className="normal-case tracking-normal text-warm-cream/40">(filled in from God + seva; edit if needed)</span></label>
              <input aria-label="Seva name" required className={fieldCls} style={fieldStyle} placeholder="e.g. Sri Shiva Abhishekam"
                value={newSeva.name} onChange={e => { setNameTouched(true); setNewSeva(n => ({ ...n, name: e.target.value })); }} />
            </div>
          </div>
          {/* Prices */}
          <div>
            <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-2">Prices (enter at least one)</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(k => (
                <div key={k}>
                  <span className="block text-[9px] text-warm-cream/40 mb-1 capitalize">{k}</span>
                  <input
                    aria-label={`${k} price`}
                    type="number"
                    min="0"
                    step="1"
                    className={fieldCls}
                    style={fieldStyle}
                    placeholder="₹"
                    value={newSeva[k]}
                    onChange={e => setNewSeva(n => ({ ...n, [k]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
          </div>
          {/* Submit */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="px-4 py-2 rounded-lg border text-warm-cream/60 text-xs font-ui tracking-widest uppercase hover:text-warm-cream"
              style={{ borderColor: 'var(--at-border)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingId === -1}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase"
            >
              {savingId === -1 ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Add Seva
            </button>
          </div>
        </form>
      )}


      {bulkMsg && <div role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800">{bulkMsg}</div>}
      {sel.size > 0 && (
        <div className="rounded-2xl border p-4 space-y-3" style={{ borderColor: 'var(--at-gold-border)', background: 'var(--at-gold-hint)' }}>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <p className="text-sm font-semibold text-warm-cream"><span className="tabular-nums">{sel.size}</span> selected</p>
            <button type="button" onClick={() => setSel(new Set(visible.map(s => s.id)))} className="text-[#8a6d12] hover:underline">Select all {visible.length} matching</button>
            <button type="button" onClick={() => setSel(new Set())} className="text-red-700 hover:underline">Clear selection</button>
            {bulkBusy && <span className="inline-flex items-center gap-1.5 text-warm-cream/60"><Loader2 size={13} className="animate-spin" /> Working…</span>}
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {/* Amounts */}
            <div className="space-y-1.5">
              <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/60">Change amounts</p>
              <div className="flex flex-wrap gap-2">
                <select aria-label="Plan" value={bp.plan} onChange={e => setBp(b => ({ ...b, plan: e.target.value }))} className={`${fieldCls} !w-auto py-1.5`} style={fieldStyle}>
                  <option value="all">All existing plans</option>
                  {FREQUENCIES.map(f => <option key={f.key} value={f.key}>{f.label} only</option>)}
                </select>
                <select aria-label="Change type" value={bp.mode} onChange={e => setBp(b => ({ ...b, mode: e.target.value }))} className={`${fieldCls} !w-auto py-1.5`} style={fieldStyle}>
                  <option value="set">Set to ₹</option>
                  <option value="up">Increase by %</option>
                  <option value="down">Decrease by %</option>
                </select>
                <input aria-label="Amount" type="number" min="0" className={`${fieldCls} !w-24 py-1.5`} style={fieldStyle} value={bp.value} onChange={e => setBp(b => ({ ...b, value: e.target.value }))} />
                <button type="button" disabled={bulkBusy} onClick={bulkPrice} className="px-3 py-1.5 rounded-lg bg-sacred-red text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">Apply</button>
              </div>
            </div>
            {/* Visibility */}
            <div className="space-y-1.5">
              <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/60">Visibility</p>
              <div className="flex gap-2">
                <button type="button" disabled={bulkBusy} onClick={() => void bulkPatch('Shown', s => (s.is_active ? null : { is_active: true }))} className="px-3 py-1.5 rounded-lg border text-xs text-warm-cream disabled:opacity-40" style={fieldStyle}>Show on website</button>
                <button type="button" disabled={bulkBusy} onClick={() => void bulkPatch('Hidden', s => (s.is_active ? { is_active: false } : null))} className="px-3 py-1.5 rounded-lg border text-xs text-warm-cream disabled:opacity-40" style={fieldStyle}>Hide</button>
              </div>
            </div>
            {/* God mapping */}
            <div className="space-y-1.5">
              <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/60">Map God / Goddess</p>
              <div className="flex flex-wrap gap-2">
                <ComboBox className="w-64" ariaLabel="God or goddess" value={bGod} options={allGods} {...manageProps('god')} placeholder="Search or add a God / Goddess" newLabel="Add God / Goddess" format={tidyName} onChange={setBGod} />
                <button type="button" disabled={bulkBusy || !bGod.trim()} onClick={() => void bulkPatch('God mapped', () => ({ god: bGod.trim() })).then(() => setBGod(''))} className="px-3 py-1.5 rounded-lg bg-sacred-red text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">Map</button>
                <button type="button" disabled={bulkBusy} onClick={() => void bulkPatch('Mapping reset', () => ({ god: '' }))} className="px-3 py-1.5 rounded-lg border text-xs text-warm-cream/70 disabled:opacity-40" style={fieldStyle} title="Go back to working the God out from the seva name">Reset to automatic</button>
              </div>
            </div>
            {/* Category */}
            <div className="space-y-1.5">
              <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/60">Move to category</p>
              <div className="flex flex-wrap gap-2">
                <ComboBox className="w-64" ariaLabel="Category" value={bCat} {...manageProps('category')} options={allCategories.map(c => ({ value: c, label: tidyCategory(c) }))} placeholder="Search or add a category" newLabel="Add category" format={tidyName} onChange={setBCat} />
                <button type="button" disabled={bulkBusy || !bCat.trim()} onClick={() => void bulkPatch('Moved', s => (s.category === bCat.trim() ? null : { category: bCat.trim() })).then(() => setBCat(''))} className="px-3 py-1.5 rounded-lg bg-sacred-red text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">Move</button>
              </div>
            </div>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <div className="space-y-1.5">
              <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/60">Letter case</p>
              <button type="button" disabled={bulkBusy} onClick={() => void bulkPatch('Names tidied', x => { const t = tidyName(x.name); return t !== x.name ? { name: t } : null; })} className="px-3 py-1.5 rounded-lg border text-xs text-warm-cream disabled:opacity-40" style={fieldStyle} title="ALL CAPS names become Title Case">Tidy names to Title Case</button>
            </div>
          </div>
          {canDelete && (
            <div className="flex justify-end">
              <button type="button" disabled={bulkBusy} onClick={bulkDelete} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">
                <Trash2 size={13} /> Delete selected
              </button>
            </div>
          )}
        </div>
      )}

      {manage && (() => {
        const users = usersOf(manage.field, manage.value);
        const to = tidyName(manageTo.trim());
        const plan = to && to !== manage.value ? planRename(manage.field, manage.value, to) : null;
        const merging = !!to && to !== manage.value && manageOptions(manage.field).includes(to);
        const label = FIELD_LABEL[manage.field];
        const del = manage.mode === 'delete';
        return (
          <div role="dialog" aria-modal="true" aria-label={del ? `Delete ${label}` : `Rename ${label}`} onClick={() => !manageBusy && setManage(null)}
            className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-3">
            <div onClick={e => e.stopPropagation()} className="w-full max-w-lg rounded-2xl shadow-2xl" style={{ background: 'var(--at-bg)' }}>
              <div className="flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: 'var(--at-border-dim)' }}>
                {del ? <Trash2 size={16} className="text-red-600" /> : <Pencil size={16} className="text-sacred-red" />}
                <p className="font-serif text-lg text-warm-cream">{del ? 'Delete' : 'Rename'} {label}</p>
                <button type="button" onClick={() => setManage(null)} disabled={manageBusy} aria-label="Close" className="ml-auto p-1.5 rounded-lg text-warm-cream/50 hover:text-warm-cream"><X size={18} /></button>
              </div>
              <div className="px-5 py-4 space-y-4 text-sm">
                <p className="text-warm-cream/70">
                  <span className="font-semibold text-warm-cream">“{manage.value}”</span> is used by {users.length} seva{users.length === 1 ? '' : 's'}
                  {users.length > 0 && <>: {users.slice(0, 4).map(x => tidyName(x.name)).join(', ')}{users.length > 4 ? ` and ${users.length - 4} more` : ''}</>}.
                </p>

                <div className="space-y-1.5">
                  <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/60">{del ? `Move its sevas to another ${label}` : 'New name'}</p>
                  {del ? (
                    <ComboBox ariaLabel={`Move to ${label}`} value={manageTo} onChange={setManageTo} options={manageOptions(manage.field).filter(o => o !== manage.value)}
                      placeholder={`Choose a ${label}`} newLabel="Use" format={tidyName} />
                  ) : (
                    <input autoFocus className={fieldCls} style={fieldStyle} value={manageTo} onChange={e => setManageTo(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void applyRename(); } }} />
                  )}
                  {merging && <p className="text-xs text-[#8a6d12]">“{to}” already exists, so the two will be merged into one.</p>}
                  {manage.field === 'kind' && plan && plan.bad.length > 0 && (
                    <p className="text-xs text-amber-700">Seva types are read from the end of the seva name. “{to}” is not a recognised type, so {plan.bad.length} seva{plan.bad.length === 1 ? '' : 's'} would be skipped. Known types include {GOD_SEVAS.join(', ')}, Homam, Kalyanam and Vratam.</p>
                  )}
                  {plan && plan.dups.length > 0 && (
                    <p className="text-xs text-amber-700">{plan.dups.length} seva{plan.dups.length === 1 ? '' : 's'} will be skipped because a seva with the new name already exists in that category: {plan.dups.slice(0, 3).map(x => x.name).join(', ')}{plan.dups.length > 3 ? '…' : ''}. Delete the extra ones first if they are duplicates.</p>
                  )}
                  {plan && <p className="text-xs text-warm-cream/50">{plan.changes.length} seva{plan.changes.length === 1 ? '' : 's'} will be updated.</p>}
                </div>
                {manageMsg && <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800">{manageMsg}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-t" style={{ borderColor: 'var(--at-border-dim)' }}>
                {del && canDelete && users.length > 0 && (
                  <button type="button" disabled={manageBusy} onClick={() => void deleteUsers()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-500/40 text-red-700 text-xs font-ui tracking-widest uppercase hover:bg-red-50 disabled:opacity-40">
                    <Trash2 size={13} /> Delete the {users.length} seva{users.length === 1 ? '' : 's'}
                  </button>
                )}
                <button type="button" onClick={() => setManage(null)} disabled={manageBusy} className="ml-auto px-4 py-2 rounded-lg border text-xs font-ui tracking-widest uppercase text-warm-cream/70" style={fieldStyle}>Cancel</button>
                <button type="button" disabled={manageBusy || !plan || plan.changes.length === 0} onClick={() => void applyRename()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sacred-red text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">
                  {manageBusy ? <Loader2 size={13} className="animate-spin" /> : !del && <Save size={13} />} {del ? 'Move' : merging ? 'Merge' : 'Rename'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {ef && editId !== null && (
        <div role="dialog" aria-modal="true" aria-label="Edit seva details" onClick={() => !editBusy && setEditId(null)}
          className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-3">
          <div onClick={e => e.stopPropagation()} className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl shadow-2xl" style={{ background: 'var(--at-bg)' }}>
            <div className="flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: 'var(--at-border-dim)' }}>
              <Pencil size={16} className="text-sacred-red" />
              <p className="font-serif text-lg text-warm-cream">Edit seva details</p>
              <button type="button" onClick={() => setEditId(null)} aria-label="Close" className="ml-auto p-1.5 rounded-lg text-warm-cream/50 hover:text-warm-cream"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Seva name *
                <input className={`${fieldCls} mt-1`} style={fieldStyle} value={ef.name} onChange={e => setEf(f => f && ({ ...f, name: e.target.value }))} />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Category *</span>
                  <ComboBox ariaLabel="Category" value={ef.category} options={allCategories} {...manageProps('category')}
                    placeholder="Search or add a category" newLabel="Add category" format={tidyName} onChange={v => setEf(f => f && ({ ...f, category: v }))} />
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">God / Goddess / Guru <span className="normal-case tracking-normal text-warm-cream/40">(leave empty for general sevas)</span></span>
                  <ComboBox ariaLabel="God, goddess or guru" value={ef.god} options={allGods} {...manageProps('god')} placeholder="Search or add a God, Goddess or Guru" newLabel="Add" format={tidyName}
                    onChange={v => setEf(f => f && ({ ...f, god: v }))} />
                </div>
              </div>
              <div>
                <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1.5">Prices (₹) · leave a plan empty if it is not offered</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(k => (
                    <label key={k} className="block text-[9px] capitalize text-warm-cream/50">{k}
                      <input type="number" min="0" step="1" aria-label={`${k} price`} className={`${fieldCls} mt-1 text-right tabular-nums`} style={fieldStyle}
                        value={ef[k]} onChange={e => setEf(f => f && ({ ...f, [k]: e.target.value }))} />
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1.5">Weekday prices (₹) · optional, replaces the daily price on that day (e.g. Friday)</span>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {[1, 2, 3, 4, 5, 6, 0].map(d => (
                    <label key={d} className="block text-[9px] text-warm-cream/50">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]}
                      <input type="number" min="0" step="1" aria-label={`${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]} price`}
                        className={`${fieldCls} mt-1 px-2 text-right tabular-nums`} style={fieldStyle} placeholder={ef.daily || '—'}
                        value={ef.dayPrices[String(d)] ?? ''} onChange={e => setEf(f => f && ({ ...f, dayPrices: { ...f.dayPrices, [String(d)]: e.target.value } }))} />
                    </label>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-warm-cream cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-[#A02D23]" checked={ef.is_active} onChange={e => setEf(f => f && ({ ...f, is_active: e.target.checked }))} />
                Show on the website and booking form
              </label>
              {editErr && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{editErr}</p>}
            </div>
            <div className="flex justify-end gap-3 px-5 py-3 border-t" style={{ borderColor: 'var(--at-border-dim)' }}>
              <button type="button" disabled={editBusy} onClick={() => setEditId(null)} className="px-4 py-2 rounded-lg border text-warm-cream/70 text-xs font-ui tracking-widest uppercase" style={fieldStyle}>Cancel</button>
              <button type="button" disabled={editBusy} onClick={saveEdit} className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase disabled:opacity-50">
                {editBusy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save changes
              </button>
            </div>
          </div>
        </div>
      )}

      <div id="seva-catalog-table" className="rounded-2xl border overflow-hidden scroll-mt-24" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
        ) : (() => {
          // Pieces shared by the wide table and the two-line rows on phones / tablets.
          const rowParts = (s: LalithaSeva) => {
            const d = drafts[s.id] ?? {};
            const dirty = Object.keys(d).length > 0;
            const editing = quickIds.has(s.id);
            const nSlots = (s.slot_ids ?? []).filter(id => slots.some(x => x.id === id)).length;
            const price = (f: (typeof FREQUENCIES)[number], cls = '') => {
              const key = `${f.key}_price` as const;
              const val = key in d ? d[key] : s[key];
              return editing ? (
                <input
                  type="number" min="0" step="1" inputMode="numeric" aria-label={`${s.name} ${f.label} price`}
                  className={`${fieldCls} py-1.5 text-right tabular-nums ${cls}`} style={fieldStyle}
                  value={val == null ? '' : String(val)}
                  onChange={e => setDraft(s.id, { [key]: toNum(e.target.value) })}
                  onKeyDown={e => { if (e.key === 'Enter') void save(s); else if (e.key === 'Escape') cancelQuick(s.id); }}
                />
              ) : (
                <span className={`block tabular-nums ${val == null ? 'text-warm-cream/30' : 'text-warm-cream/90'} ${cls}`}>{val == null ? '—' : formatINR(val)}</span>
              );
            };
            const name = (
              <>
                <p className={s.is_active ? 'text-warm-cream/90' : 'text-warm-cream/35 line-through'}>
                  {tidyName(s.name)}
                  {dupOf.get(s.id) && (
                    <span title={`Same seva also listed under: ${dupOf.get(s.id)!.join(', ')}`} className="ml-2 align-middle rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[9px] font-ui tracking-wider uppercase text-amber-800">
                      Also in {dupOf.get(s.id)!.length} other
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-warm-cream/45">
                  {godOf.get(s.id)?.god ? <span className="font-semibold text-sacred-red/80">{godOf.get(s.id)!.god}</span> : <span className="italic">General seva</span>}
                  {' · '}{godOf.get(s.id)?.seva}
                </p>
              </>
            );
            const schedule = (
              <button type="button" onClick={() => openSchedule(s)} aria-expanded={schedId === s.id}
                className={`text-left px-2.5 py-1.5 rounded-lg border text-[11px] leading-tight whitespace-nowrap ${schedId === s.id ? 'border-sacred-red text-sacred-red' : 'text-warm-cream/70 hover:text-warm-cream'}`}
                style={schedId === s.id ? undefined : { borderColor: 'var(--at-border-input)' }}>
                <span className="block font-medium">{daysLabel(s.available_days)}</span>
                <span className="block text-warm-cream/45">{nSlots ? `${nSlots} slot${nSlots === 1 ? '' : 's'}` : 'No slots'}</span>
              </button>
            );
            const active = (
              <button type="button" onClick={() => toggleActive(s)} disabled={savingId === s.id} className={`px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wider ${s.is_active ? 'border-emerald-500/30 text-emerald-700' : 'text-warm-cream/40'}`} style={s.is_active ? undefined : { borderColor: 'var(--at-border-scan)' }}>
                {s.is_active ? 'Active' : 'Hidden'}
              </button>
            );
            const actions = (
              <div className="inline-flex items-center gap-1.5">
                {editing ? (
                  <>
                    <button type="button" onClick={() => cancelQuick(s.id)} disabled={savingId === s.id} className="px-2.5 py-1.5 rounded-lg border text-xs text-warm-cream/70" style={fieldStyle}>Cancel</button>
                    <button type="button" disabled={!dirty || savingId === s.id} onClick={() => save(s)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sacred-red text-white text-xs disabled:opacity-40">
                      {savingId === s.id ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" title="Change the rates in this row" onClick={() => startQuick(s.id)} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-spiritual-gold/50 text-[#8a6d12] text-xs whitespace-nowrap hover:bg-spiritual-gold/10">
                      <IndianRupee size={13} /> <span className="hidden sm:inline">Quick edit</span><span className="sm:hidden">Rates</span>
                    </button>
                    <button type="button" title="Edit seva details" aria-label={`Edit ${s.name}`} onClick={() => openEdit(s)} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs text-warm-cream hover:border-spiritual-gold/60" style={fieldStyle}>
                      <Pencil size={13} /> <span className="hidden sm:inline">Edit</span>
                    </button>
                    {canDelete && (
                      <button type="button" title="Delete seva" aria-label={`Delete ${s.name}`} disabled={savingId === s.id} onClick={() => removeSeva(s)} className="p-1.5 rounded-lg border border-red-500/30 text-red-700 hover:bg-red-500/10 disabled:opacity-30">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </>
                )}
              </div>
            );
            const check = <input type="checkbox" aria-label={`Select ${s.name}`} className="w-4 h-4 accent-[#A02D23]" checked={sel.has(s.id)} onChange={() => toggleSel(s.id)} />;
            return { price, name, schedule, active, actions, check, editing };
          };

          const schedPanel = (s: LalithaSeva) => (
            <div className="grid gap-5 lg:grid-cols-[auto_1fr_auto] lg:items-start">
              <div>
                <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50 mb-1.5">Performed on</p>
                <WeekdayPicker value={sched.days} onChange={days => setSched(x => ({ ...x, days }))} />
                <p className="mt-1.5 text-[11px] text-warm-cream/45">Bookings are closed on the other days: devotees can only pick these days (daily, weekly, monthly and yearly).</p>
              </div>
              <div>
                <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50 mb-1.5">Time slots devotees can choose</p>
                {slots.length === 0 ? (
                  <p className="text-xs text-warm-cream/50">No slots yet. Create them in the <b>Time slots</b> tab.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {slots.map(sl => {
                      const on = sched.slot_ids.includes(sl.id);
                      return (
                        <button key={sl.id} type="button" aria-pressed={on}
                          onClick={() => setSched(x => ({ ...x, slot_ids: on ? x.slot_ids.filter(i => i !== sl.id) : [...x.slot_ids, sl.id] }))}
                          className={`px-3 py-1.5 rounded-lg border text-xs text-left ${on ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/70'} ${sl.is_active ? '' : 'opacity-60'}`}
                          style={on ? undefined : { borderColor: 'var(--at-border-input)' }}>
                          <span className="font-semibold tabular-nums">{fmtSlotTime(sl.time)}</span> {sl.name}
                          <span className={`block text-[10px] ${on ? 'text-white/75' : 'text-warm-cream/45'}`}>{sl.capacity}/day · {daysLabel(sl.available_days)}{sl.is_active ? '' : ' · hidden'}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                <p className="mt-1.5 text-[11px] text-warm-cream/45">No slots selected = devotees book without choosing a time.</p>
              </div>
              <div className="flex gap-2 lg:justify-end">
                <button type="button" onClick={() => setSchedId(null)} className="px-3 py-1.5 rounded-lg border text-xs text-warm-cream/60" style={{ borderColor: 'var(--at-border-input)' }}>Cancel</button>
                <button type="button" disabled={savingId === s.id} onClick={() => saveSchedule(s)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sacred-red text-white text-xs disabled:opacity-60">
                  {savingId === s.id ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save schedule
                </button>
              </div>
            </div>
          );

          return (
            <>
              {/* Phones and tablets: each seva on two lines */}
              <div className="xl:hidden">
                <div className="flex items-center gap-3 px-4 py-2.5 font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50" style={{ background: 'var(--at-table-head)' }}>
                  <input type="checkbox" aria-label="Select all on this page" className="w-4 h-4 accent-[#A02D23]" checked={pageAllOn} onChange={togglePage} />
                  Seva · rates (₹)
                </div>
                {pageRows.length === 0 && <p className="px-4 py-10 text-center text-sm text-warm-cream/40">No sevas match your search.</p>}
                {pageRows.map(s => {
                  const r = rowParts(s);
                  return (
                    <div key={s.id} className={`border-t px-4 py-3 ${sel.has(s.id) ? 'bg-sacred-red/5' : r.editing ? 'bg-spiritual-gold/[0.06]' : ''}`} style={{ borderColor: 'var(--at-border)' }}>
                      <div className="flex gap-3">
                        <span className="pt-0.5">{r.check}</span>
                        <div className="min-w-0 flex-1 space-y-2.5">
                          {/* Row 1: seva · active · actions */}
                          <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
                            <div className="min-w-0 flex-1 basis-56">{r.name}</div>
                            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{r.active}{r.actions}</div>
                          </div>
                          {/* Row 2: rates · schedule */}
                          <div className="flex flex-col sm:flex-row sm:items-end gap-x-3 gap-y-2">
                            <div className="grid grid-cols-4 gap-2 w-full sm:flex-1 sm:max-w-xl rounded-lg px-2.5 py-2 sm:p-0 bg-[var(--at-surface-2)] sm:bg-transparent">
                              {FREQUENCIES.map(f => (
                                <div key={f.key} className="min-w-0">
                                  <p className="font-ui text-[9px] tracking-[0.15em] uppercase text-warm-cream/45 mb-0.5">{f.label}</p>
                                  {r.price(f, r.editing ? '' : 'text-sm')}
                                </div>
                              ))}
                            </div>
                            <div className="sm:ml-auto">{r.schedule}</div>
                          </div>
                        </div>
                      </div>
                      {schedId === s.id && <div className="mt-3 rounded-xl p-4" style={{ background: 'var(--at-surface-2)' }}>{schedPanel(s)}</div>}
                    </div>
                  );
                })}
              </div>

              {/* Wide screens: full table */}
              <div className="hidden xl:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50" style={{ background: 'var(--at-table-head)' }}>
                      <th className="pl-4 pr-1 py-3 w-8"><input type="checkbox" aria-label="Select all on this page" className="w-4 h-4 accent-[#A02D23]" checked={pageAllOn} onChange={togglePage} /></th>
                      <th className="px-4 py-3">Seva</th>
                      {FREQUENCIES.map(f => <th key={f.key} className="px-2 py-3 w-28 text-right">{f.label} ₹</th>)}
                      <th className="px-4 py-3">Schedule</th>
                      <th className="px-4 py-3">Active</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.length === 0 && (
                      <tr><td colSpan={9} className="px-4 py-10 text-center text-sm text-warm-cream/40">No sevas match your search.</td></tr>
                    )}
                    {pageRows.map(s => {
                      const r = rowParts(s);
                      return (
                        <React.Fragment key={s.id}>
                          <tr className={`border-t ${sel.has(s.id) ? 'bg-sacred-red/5' : r.editing ? 'bg-spiritual-gold/[0.06]' : ''}`} style={{ borderColor: 'var(--at-border)' }}>
                            <td className="pl-4 pr-1 py-2.5">{r.check}</td>
                            <td className="px-4 py-2.5">{r.name}</td>
                            {FREQUENCIES.map(f => <td key={f.key} className="px-2 py-2.5 text-right">{r.price(f)}</td>)}
                            <td className="px-4 py-2.5">{r.schedule}</td>
                            <td className="px-4 py-2.5">{r.active}</td>
                            <td className="px-4 py-2.5 text-right">{r.actions}</td>
                          </tr>
                          {schedId === s.id && (
                            <tr style={{ background: 'var(--at-surface-2)' }}>
                              <td colSpan={9} className="px-4 py-4">{schedPanel(s)}</td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          );
        })()}
        {!loading && (
          <Pagination
            page={currentPage}
            pageCount={pageCount}
            total={visible.length}
            pageSize={pageSize}
            label="sevas"
            onPage={p => {
              setPage(p);
              const el = document.getElementById('seva-catalog-table');
              if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onPageSize={n => { setPageSize(n); setPage(1); }}
          />
        )}
      </div>
    </div>
  );
}

const isoDay2 = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function StaffRevenuePanel() {
  const [from, setFrom] = useState(isoDay2(0));
  const [to, setTo] = useState(isoDay2(0));
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<StaffRevenueRow[]>([]);
  const [totals, setTotals] = useState({ booking_count: 0, total_amount: 0, upi_amount: 0, cash_amount: 0, card_amount: 0, credit_amount: 0 });
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get<{ report: StaffRevenueRow[]; totals: typeof totals }>(`/api/admin/reports/staff-revenue?from=${from}&to=${to}`);
      setReport(data.report);
      setTotals(data.totals);
    } catch (e) {
      setError(errMsg(e, 'Could not load report.'));
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [from, to]);

  const preset = (fromOff: number, toOff: number) => { setFrom(isoDay2(fromOff)); setTo(isoDay2(toOff)); };
  /** Last N months: from the same day N months ago (day after, so 3 months = 3 full months) up to today. */
  const presetMonths = (n: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() - n);
    d.setDate(d.getDate() + 1);
    setFrom(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    setTo(isoDay2(0));
  };
  const chip = 'px-3 py-1.5 rounded-full border text-xs text-warm-cream/70 hover:text-warm-cream';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <BarChart3 size={20} className="text-sacred-red" />
        <div>
          <p className="font-serif text-xl text-warm-cream">Staff Revenue Report</p>
          <p className="text-xs text-warm-cream/50">View revenue collected by each staff member</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={chip} style={fieldStyle} onClick={() => preset(0, 0)}>Today</button>
        <button type="button" className={chip} style={fieldStyle} onClick={() => preset(-6, 0)}>Last 7 days</button>
        <button type="button" className={chip} style={fieldStyle} onClick={() => preset(-29, 0)}>Last 30 days</button>
        <button type="button" className={chip} style={fieldStyle} onClick={() => presetMonths(3)}>Last 3 months</button>
        <button type="button" className={chip} style={fieldStyle} onClick={() => presetMonths(12)}>Last 1 year</button>
      </div>

      <div className="grid grid-cols-[1fr_1fr_auto] sm:flex sm:flex-wrap items-end gap-3">
        <div className="min-w-0">
          <span className="block text-[10px] text-warm-cream/40 mb-1">From</span>
          <input type="date" className={`${fieldCls} sm:w-40`} style={fieldStyle} value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div className="min-w-0">
          <span className="block text-[10px] text-warm-cream/40 mb-1">To</span>
          <input type="date" className={`${fieldCls} sm:w-40`} style={fieldStyle} value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <button type="button" onClick={load} className="p-2.5 rounded-lg border text-warm-cream/60 hover:text-warm-cream" style={{ borderColor: 'var(--at-border-input)' }}>
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{error}</div>}

      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
        ) : report.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-warm-cream/40">No approved bookings in this period.</p>
        ) : (
          <>
          {/* Phones: one card per staff member, then the total */}
          <div className="md:hidden divide-y divide-[color:var(--at-border)]">
            {[...report.map(r => ({ ...r, isTotal: false })), { ...totals, staff: 'Total', isTotal: true }].map(r => (
              <div key={r.isTotal ? '__total' : r.staff} className="p-4 space-y-3" style={r.isTotal ? { background: 'var(--at-gold-hint)' } : undefined}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`break-all ${r.isTotal ? 'font-semibold text-[#8a6d12]' : 'text-warm-cream'}`}>{r.staff}</p>
                    <p className="text-[11px] text-warm-cream/50">{r.booking_count} booking{r.booking_count === 1 ? '' : 's'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50">Collected</p>
                    <p className={`text-lg font-semibold tabular-nums ${r.isTotal ? 'text-[#8a6d12]' : 'text-warm-cream'}`}>{formatINR(r.total_amount)}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-4 gap-2 text-center">
                  {([['UPI', r.upi_amount], ['Cash', r.cash_amount], ['Card', r.card_amount], ['Credit', r.credit_amount]] as const).map(([k, v]) => (
                    <div key={k} className="rounded-lg border px-1 py-2" style={{ borderColor: 'var(--at-border-input)' }}>
                      <dt className="font-ui text-[9px] tracking-[0.15em] uppercase text-warm-cream/50">{k}</dt>
                      <dd className={`mt-0.5 text-xs tabular-nums ${k === 'Credit' ? 'text-amber-700' : 'text-warm-cream/80'}`}>{formatINR(v)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <table className="hidden md:table w-full text-sm">
            <thead>
              <tr className="text-left font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50" style={{ background: 'var(--at-table-head)' }}>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3 text-right">Bookings</th>
                <th className="px-4 py-3 text-right">UPI</th>
                <th className="px-4 py-3 text-right">Cash</th>
                <th className="px-4 py-3 text-right">Card</th>
                <th className="px-4 py-3 text-right">Collected</th>
                <th className="px-4 py-3 text-right">On credit</th>
              </tr>
            </thead>
            <tbody>
              {report.map(r => (
                <tr key={r.staff} className="border-t" style={{ borderColor: 'var(--at-border)' }}>
                  <td className="px-4 py-3 text-warm-cream">{r.staff}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-warm-cream/70">{r.booking_count}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-warm-cream/70">{formatINR(r.upi_amount)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-warm-cream/70">{formatINR(r.cash_amount)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-warm-cream/70">{formatINR(r.card_amount)}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-warm-cream">{formatINR(r.total_amount)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-amber-700">{formatINR(r.credit_amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-semibold" style={{ borderColor: 'var(--at-border)', background: 'var(--at-gold-hint)' }}>
                <td className="px-4 py-3 text-[#8a6d12]">Total</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#8a6d12]">{totals.booking_count}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#8a6d12]">{formatINR(totals.upi_amount)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#8a6d12]">{formatINR(totals.cash_amount)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#8a6d12]">{formatINR(totals.card_amount)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#8a6d12]">{formatINR(totals.total_amount)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-amber-700">{formatINR(totals.credit_amount)}</td>
              </tr>
            </tfoot>
          </table>
          </>
        )}
      </div>
    </div>
  );
}

function AccountPanel({ profile }: { profile: Profile }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (next.length < 10) { setMsg({ ok: false, text: 'New password must be at least 10 characters.' }); return; }
    if (next !== confirm) { setMsg({ ok: false, text: 'New passwords do not match.' }); return; }
    setBusy(true);
    try {
      await api.post('/api/admin/password', { current, next });
      setMsg({ ok: true, text: 'Password changed. Other devices have been signed out.' });
      setCurrent(''); setNext(''); setConfirm('');
    } catch (err) {
      setMsg({ ok: false, text: errMsg(err, 'Could not change password.') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md rounded-2xl border p-6 space-y-4" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
      <div>
        <p className="font-serif text-xl text-warm-cream">Change password</p>
        <p className="text-xs text-warm-cream/45 mt-1">Signed in as <span className="text-warm-cream/80">{profile.username}</span></p>
      </div>
      {([
        ['Current password', current, setCurrent, 'current-password'],
        ['New password (min. 10 characters)', next, setNext, 'new-password'],
        ['Confirm new password', confirm, setConfirm, 'new-password'],
      ] as const).map(([label, value, set, ac]) => (
        <label key={label} className="block">
          <span className="block font-ui text-[9px] tracking-[0.2em] uppercase text-[#8a6d12] mb-1.5">{label}</span>
          <input type="password" required autoComplete={ac} className={fieldCls} style={fieldStyle} value={value} onChange={e => set(e.target.value)} />
        </label>
      ))}
      {msg && (
        <div role="status" className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${msg.ok ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700' : 'border-red-500/30 bg-red-500/10 text-red-700'}`}>
          {msg.ok ? <CheckCircle2 size={14} className="mt-0.5" /> : <AlertCircle size={14} className="mt-0.5" />} {msg.text}
        </div>
      )}
      <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white text-xs font-ui tracking-widest uppercase">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />} Update password
      </button>
    </form>
  );
}

function LalithaAdminDashboard({ profile, onLogout, onBack }: { profile: Profile; onLogout: () => void; onBack: () => void }) {
  const canManageUsers = profile.role === 'super_admin' || profile.role === 'admin';
  const can = (s: Section) =>
    s === 'account' ? true : s === 'users' ? canManageUsers : profile.permissions.includes(s as PageKey);
  const needsBookings = can('dashboard') || can('bookings');
  const firstSection = (['dashboard', 'scan', 'counter', 'donations', 'bookings', 'sevas', 'reports', 'users'] as Section[]).find(can) ?? 'account';
  const [section, setSection] = useState<Section>(firstSection);
  const [bookings, setBookings] = useState<LalithaBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'upi' | 'cash' | 'card' | 'credit'>('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'offline' | 'online'>('all');
  const [priestOpen, setPriestOpen] = useState(false);
  const [counterRefresh, setCounterRefresh] = useState(0);
  const printSettings = usePrintSettings();
  const [quickPrinting, setQuickPrinting] = useState(false);
  // One-click priest list (Print settings → Priest list → One click): today's confirmed + visited sevas.
  const printTodayPriestList = async () => {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const o: PriestListOptions = { from: today, to: today, statuses: ['approved', 'completed'], category: 'all', selectedSevas: [], languages: printSettings.priestLanguages };
    setQuickPrinting(true);
    try { await printPriestList(buildPriestRows(bookings, o), o, printSettings.priestFormat); } finally { setQuickPrinting(false); }
  };
  const [catalogTab, setCatalogTab] = useState<'list' | 'slots' | 'week'>('list');
  // Counter: "New ticket" form or the "Issued tickets" table. Both stay mounted so a half-filled
  // ticket (and the devotee-screen link) survive switching tabs.
  const [counterTab, setCounterTab] = useState<'new' | 'issued'>('new');
  const [issuedSinceView, setIssuedSinceView] = useState(0);

  const load = useCallback(async () => {
    if (!needsBookings) { setLoading(false); return; }
    setLoading(true);
    try {
      const { bookings: list } = await api.get<{ bookings: LalithaBooking[] }>('/api/admin/bookings');
      setBookings(list);
      setError('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) { onLogout(); return; }
      setError(errMsg(e, 'Could not load bookings.'));
    }
    setLoading(false);
  }, [onLogout, needsBookings]);

  useEffect(() => { load(); }, [load]);

  const deleteBooking = async (b: LalithaBooking) => {
    if (!window.confirm(`Permanently delete booking ${b.booking_ref} (${b.devotee_name}, ${formatINR(b.total_amount)})?\n\nIts visit history is deleted too. This cannot be undone.`)) return;
    setBusyId(b.id);
    try {
      await api.del(`/api/admin/bookings/${b.id}`);
      setBookings(list => list.filter(x => x.id !== b.id));
      setError('');
    } catch (e) {
      setError(`Delete failed: ${errMsg(e, 'please try again')}`);
    } finally {
      setBusyId(null);
    }
  };
  // Admins and super admins can delete bookings; staff cannot (the Worker enforces the same rule).
  const canDeleteBookings = canManageUsers;
  const onDelete = canDeleteBookings ? deleteBooking : undefined;

  const changeStatus = async (b: LalithaBooking, next: LalithaBooking['status']) => {
    let notes = b.admin_notes;
    if (next === 'rejected') {
      const reason = window.prompt(`Reason for rejecting ${b.booking_ref}? (optional)`, b.admin_notes ?? '');
      if (reason === null) return;
      notes = reason.trim() || null;
    }
    setBusyId(b.id);
    try {
      const { booking } = await api.patch<{ booking: LalithaBooking }>(`/api/admin/bookings/${b.id}`, { status: next, admin_notes: notes });
      setBookings(list => list.map(x => (x.id === b.id ? booking : x)));
    } catch (e) {
      setError(`Update failed: ${errMsg(e, 'please try again')}`);
    } finally {
      setBusyId(null);
    }
  };

  // ── Bulk actions (Bookings page). Each booking goes through the normal endpoint, four at a time,
  // so every server check (roles, approved_by tracking) still applies.
  const [bulkProgress, setBulkProgress] = useState('');
  const [notice, setNotice] = useState('');
  React.useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(t);
  }, [notice]);
  const runPool = async (list: LalithaBooking[], fn: (b: LalithaBooking) => Promise<void>) => {
    let next = 0;
    let done = 0;
    const failed: string[] = [];
    setBulkProgress(`0/${list.length}`);
    const worker = async () => {
      while (next < list.length) {
        const b = list[next++];
        try { await fn(b); } catch { failed.push(b.booking_ref); }
        done += 1;
        setBulkProgress(`${done}/${list.length}`);
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, list.length) }, worker));
    setBulkProgress('');
    return failed;
  };
  const STATUS_VERB: Record<LalithaBooking['status'], string> = { approved: 'Approve', completed: 'Mark completed', rejected: 'Reject', pending: 'Move back to pending' };
  const bulkStatus = async (list: LalithaBooking[], next: LalithaBooking['status']) => {
    if (list.length === 0) return false;
    let notes: string | null | undefined;
    if (next === 'rejected') {
      const reason = window.prompt(`Reject ${list.length} booking${list.length === 1 ? '' : 's'}?\nReason (optional, saved on each booking):`, '');
      if (reason === null) return false;
      notes = reason.trim() || null;
    } else if (!window.confirm(`${STATUS_VERB[next]}: ${list.length} booking${list.length === 1 ? '' : 's'}?`)) {
      return false;
    }
    const failed = await runPool(list, async b => {
      const body = next === 'rejected' ? { status: next, admin_notes: notes } : { status: next };
      const { booking } = await api.patch<{ booking: LalithaBooking }>(`/api/admin/bookings/${b.id}`, body);
      setBookings(all => all.map(x => (x.id === b.id ? { ...x, ...booking } : x)));
    });
    const ok = list.length - failed.length;
    setError(failed.length ? `${failed.length} booking${failed.length === 1 ? '' : 's'} could not be updated: ${failed.join(', ')}` : '');
    if (ok) setNotice(`${STATUS_VERB[next]}: ${ok} booking${ok === 1 ? '' : 's'} updated.`);
    return true;
  };
  const bulkDelete = async (list: LalithaBooking[]) => {
    if (list.length === 0) return false;
    const refs = list.slice(0, 8).map(b => b.booking_ref).join('\n');
    const more = list.length > 8 ? `\n…and ${list.length - 8} more` : '';
    if (!window.confirm(`Permanently delete ${list.length} booking${list.length === 1 ? '' : 's'}?\n\n${refs}${more}\n\nThis cannot be undone.`)) return false;
    const failed = await runPool(list, async b => {
      await api.del(`/api/admin/bookings/${b.id}`);
      setBookings(all => all.filter(x => x.id !== b.id));
    });
    const ok = list.length - failed.length;
    setError(failed.length ? `${failed.length} booking${failed.length === 1 ? '' : 's'} could not be deleted: ${failed.join(', ')}` : '');
    if (ok) setNotice(`Deleted ${ok} booking${ok === 1 ? '' : 's'}.`);
    return true;
  };

  // Every filter except status: the status tabs and stat cards count from this list.
  const baseFiltered = useMemo(() => bookings.filter(b => {
    if (categoryFilter !== 'all' && b.seva_category !== categoryFilter) return false;
    if (paymentFilter === 'credit' ? b.payment_status !== 'credit'
      : paymentFilter !== 'all' && (b.payment_status === 'credit' || b.payment_mode.toLowerCase() !== paymentFilter)) return false;
    if (modeFilter !== 'all' && (b.seva_mode ?? 'offline') !== modeFilter) return false;
    const day = b.created_at.slice(0, 10);
    if (from && day < from) return false;
    if (to && day > to) return false;
    if (search) {
      const q = search.toLowerCase();
      if (![b.devotee_name, b.mobile, b.booking_ref, b.seva_name, b.upi_reference ?? ''].some(v => v.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [bookings, categoryFilter, paymentFilter, modeFilter, search, from, to]);

  const filtered = useMemo(() => baseFiltered.filter(b => matchesStatus(b.status, status)), [baseFiltered, status]);

  const statusCounts = useMemo(() => {
    const c = { all: baseFiltered.length, active: 0, pending: 0, approved: 0, completed: 0, rejected: 0 } as Record<StatusFilter, number>;
    for (const b of baseFiltered) {
      c[b.status] += 1;
      if (b.status === 'pending' || b.status === 'approved') c.active += 1;
    }
    return c;
  }, [baseFiltered]);

  // Get unique categories from bookings for filter dropdown
  const bookingCategories = useMemo(() => {
    const cats = new Set(bookings.map(b => b.seva_category));
    return Array.from(cats).sort();
  }, [bookings]);

  // Stats for filtered results
  const filteredStats = useMemo(() => {
    const { pending, approved, completed, rejected } = statusCounts;
    const revenue = filtered.filter(b => b.status === 'approved' || b.status === 'completed').reduce((s, b) => s + Number(b.total_amount), 0);
    const avgAmount = filtered.length ? filtered.reduce((s, b) => s + Number(b.total_amount), 0) / filtered.length : 0;
    return { pending, approved, completed, rejected, revenue, avgAmount };
  }, [filtered, statusCounts]);

  const stats = useMemo(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const counted = bookings.filter(b => b.status === 'approved' || b.status === 'completed');
    const todayLive = bookings.filter(b => b.status !== 'rejected' && b.seva_dates.includes(today));
    const visitedOn = (b: LalithaBooking, d: string) => (b.visit_dates ?? '').split(',').includes(d);
    const visitsToday = todayLive.filter(b => b.seva_mode !== 'online');
    const allVisits = bookings.reduce((n, b) => n + (b.visit_dates ? b.visit_dates.split(',').filter(Boolean).length : 0), 0);
    return {
      footfall: {
        expected: visitsToday.length,
        arrived: visitsToday.filter(b => visitedOn(b, today)).length,
        online: todayLive.length - visitsToday.length,
        totalVisits: allVisits,
        onlineShare: bookings.length ? Math.round((bookings.filter(b => b.seva_mode === 'online').length / bookings.length) * 100) : 0,
      },
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'pending').length,
      approved: counted.length,
      revenue: counted.reduce((s, b) => s + Number(b.total_amount), 0),
      todaySevas: bookings.filter(b => b.status !== 'rejected' && b.seva_dates.includes(today)),
      today,
    };
  }, [bookings]);

  const exportCsv = (list: LalithaBooking[] = filtered) => {
    const blob = new Blob([`﻿${toCsv(list)}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lalitha-peetam-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const NAV = ([
    { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { key: 'scan', label: 'Scan QR', icon: <ScanLine size={18} /> },
    { key: 'counter', label: 'Counter', icon: <Ticket size={18} /> },
    { key: 'donations', label: 'Donations', icon: <HandHeart size={18} /> },
    { key: 'bookings', label: 'Seva Bookings', icon: <ClipboardList size={18} /> },
    { key: 'sevas', label: 'Seva Catalog', icon: <ScrollText size={18} /> },
    { key: 'reports', label: 'Reports', icon: <BarChart3 size={18} /> },
    { key: 'users', label: 'Users', icon: <Users size={18} /> },
    { key: 'account', label: 'Account', icon: <KeyRound size={18} /> },
  ] as { key: Section; label: string; icon: React.ReactNode }[]).filter(n => can(n.key));

  return (
    <AdminShell<Section>
      nav={NAV}
      section={section}
      onNavigate={setSection}
      scanKey="scan"
      primaryKeys={['dashboard', 'counter', 'bookings']}
      subtitle={(() => {
        // Show "Role · Name", or just the role when the name only repeats it (e.g. "Super Admin").
        const role = ROLE_LABELS[profile.role];
        const who = profile.name?.trim() || profile.username;
        const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
        return norm(who) === norm(role) ? role : `${role} · ${who}`;
      })()}
      onLogout={onLogout}
    >
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 pb-28 md:pb-8 space-y-6">
        {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{error}</div>}
        {notice && <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800"><CheckCircle2 size={14} /> {notice}</div>}

        {section === 'dashboard' && can('dashboard') && (
          <>
{can('scan') && (
            <button type="button" onClick={() => setSection('scan')} className="w-full flex items-center gap-4 rounded-2xl border border-sacred-red/30 bg-sacred-red/5 hover:bg-sacred-red/10 px-5 py-4 text-left transition-colors">
              <span className="w-11 h-11 grid place-items-center rounded-xl bg-sacred-red text-white"><ScanLine size={20} /></span>
              <span>
                <span className="block font-serif text-lg text-warm-cream">Scan a devotee's booking slip</span>
                <span className="block text-xs text-warm-cream/50">Open the camera, scan the QR code and mark the visit as completed.</span>
              </span>
            </button>
            )}

            {/* Footfall: in-person temple visits vs online sevas */}
            <div className="rounded-2xl border p-5" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
              <div className="flex items-center gap-2 mb-4">
                <Footprints size={16} className="text-sacred-red" />
                <p className="font-serif text-lg text-warm-cream">Today's footfall</p>
                <span className="ml-auto text-xs text-warm-cream/45">Temple visits only; online sevas need no visit</span>
              </div>
              <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="font-ui text-[9px] tracking-[0.25em] uppercase text-warm-cream/45">Expected visitors</p>
                  <p className="font-serif text-3xl text-warm-cream tabular-nums mt-1">{stats.footfall.expected}</p>
                  <p className="text-xs text-warm-cream/40">temple-visit bookings today</p>
                </div>
                <div>
                  <p className="font-ui text-[9px] tracking-[0.25em] uppercase text-warm-cream/45">Checked in</p>
                  <p className="font-serif text-3xl text-emerald-700 tabular-nums mt-1">{stats.footfall.arrived}<span className="text-base text-warm-cream/40"> / {stats.footfall.expected}</span></p>
                  <div className="mt-1.5 h-1.5 rounded-full bg-stone-200 overflow-hidden">
                    <div className="h-full bg-emerald-600 transition-all" style={{ width: `${stats.footfall.expected ? (stats.footfall.arrived / stats.footfall.expected) * 100 : 0}%` }} />
                  </div>
                </div>
                <div>
                  <p className="font-ui text-[9px] tracking-[0.25em] uppercase text-warm-cream/45">Online sevas today</p>
                  <p className="font-serif text-3xl text-sky-700 tabular-nums mt-1">{stats.footfall.online}</p>
                  <p className="text-xs text-warm-cream/40">performed on devotees' behalf</p>
                </div>
                <div>
                  <p className="font-ui text-[9px] tracking-[0.25em] uppercase text-warm-cream/45">All-time visits</p>
                  <p className="font-serif text-3xl text-warm-cream tabular-nums mt-1">{stats.footfall.totalVisits}</p>
                  <p className="text-xs text-warm-cream/40">{stats.footfall.onlineShare}% of bookings are online</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total bookings" value={stats.total} />
              <StatCard label="Pending approval" value={stats.pending} hint="Verify UTR, then approve" />
              <StatCard label="Approved" value={stats.approved} />
              <StatCard label="Approved amount" value={formatINR(stats.revenue)} />
            </div>

            <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
              <div className="px-5 py-4 flex items-center gap-2 border-b" style={{ borderColor: 'var(--at-border)' }}>
                <Flower2 size={15} className="text-sacred-red" />
                <p className="font-serif text-warm-cream">Today's sevas</p>
                <span className="text-xs text-warm-cream/40">{stats.todaySevas.length}</span>
                {printSettings.priestMode === 'auto' && (
                  <button type="button" onClick={printTodayPriestList} disabled={quickPrinting || stats.todaySevas.length === 0}
                    title={`Print today's priest list (${printSettings.priestFormat === 'thermal' ? thermalLabel(printSettings.thermalWidth) : 'A4'})`}
                    className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs disabled:opacity-40">
                    {quickPrinting ? <Loader2 size={13} className="animate-spin" /> : <Printer size={13} />} Print today
                  </button>
                )}
                <button type="button" onClick={() => setPriestOpen(true)} className={`${printSettings.priestMode === 'auto' ? '' : 'ml-auto '}inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs text-warm-cream/70 hover:text-warm-cream`} style={{ borderColor: 'var(--at-border-input)' }}>
                  <Printer size={13} /> Priest list
                </button>
              </div>
              <TodayPeopleList bookings={bookings} today={stats.today} languages={printSettings.priestLanguages} />
              {stats.todaySevas.length > 0 && (
                <details className="border-t group" style={{ borderColor: 'var(--at-border)' }}>
                  <summary className="px-5 py-3 cursor-pointer text-xs text-warm-cream/60 hover:text-warm-cream select-none">
                    Today's bookings ({stats.todaySevas.length}) · approve or manage
                  </summary>
                  <BookingsTable bookings={stats.todaySevas} onStatus={changeStatus} onDelete={onDelete} busyId={busyId} compact />
                </details>
              )}
            </div>

            <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
              <div className="px-5 py-4 flex items-center gap-2 border-b" style={{ borderColor: 'var(--at-border)' }}>
                <ClipboardList size={15} className="text-sacred-red" />
                <p className="font-serif text-warm-cream">Awaiting approval</p>
                {can('bookings') && <button type="button" onClick={() => { setStatus('pending'); setSection('bookings'); }} className="ml-auto text-xs text-[#8a6d12] hover:text-warm-cream">View all</button>}
              </div>
              {loading ? (
                <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
              ) : (
                <BookingsTable bookings={bookings.filter(b => b.status === 'pending').slice(0, 8)} onStatus={changeStatus} onDelete={onDelete} busyId={busyId} compact />
              )}
            </div>
          </>
        )}

        {section === 'bookings' && can('bookings') && (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
              {([
                { key: 'all', label: 'Total', value: statusCounts.all, color: 'text-warm-cream', bar: 'bg-stone-400' },
                { key: 'pending', label: 'Pending', value: filteredStats.pending, color: 'text-amber-600', bar: 'bg-amber-500' },
                { key: 'approved', label: 'Approved', value: filteredStats.approved, color: 'text-emerald-600', bar: 'bg-emerald-500' },
                { key: 'completed', label: 'Completed', value: filteredStats.completed, color: 'text-sky-600', bar: 'bg-sky-500' },
                { key: 'rejected', label: 'Rejected', value: filteredStats.rejected, color: 'text-red-600', bar: 'bg-red-500' },
              ] as { key: StatusFilter; label: string; value: number; color: string; bar: string }[]).map(c => {
                const on = status === c.key;
                return (
                  <button key={c.key} type="button" aria-pressed={on} onClick={() => setStatus(c.key)}
                    className={`relative overflow-hidden text-left rounded-xl border px-4 py-3.5 transition-shadow hover:shadow-sm ${on ? 'ring-2 ring-sacred-red/40' : ''}`}
                    style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
                    <span className={`absolute inset-y-0 left-0 w-1 ${c.bar}`} />
                    <p className="text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">{c.label}</p>
                    <p className={`mt-1 text-2xl font-bold tabular-nums ${c.color}`}>{c.value}</p>
                  </button>
                );
              })}
              <div className="relative overflow-hidden rounded-xl border px-4 py-3.5" style={{ borderColor: 'var(--at-gold-border)', background: 'var(--at-gold-hint)' }}>
                <span className="absolute inset-y-0 left-0 w-1 bg-spiritual-gold" />
                <p className="text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Revenue</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-[#8a6d12]">{formatINR(filteredStats.revenue)}</p>
              </div>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border p-4 space-y-3" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
              <div className="grid gap-2.5 sm:gap-3 grid-cols-2 md:grid-cols-3 xl:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
                <div className="relative col-span-2 md:col-span-3 xl:col-span-1">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-cream/40" />
                  <input aria-label="Search bookings" className={`${fieldCls} h-10 pl-9`} style={fieldStyle} placeholder="Search name, mobile, ref, seva or UTR" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select aria-label="Category" className={`${fieldCls} h-10 pr-8 truncate text-[13px] sm:text-sm [&>option]:bg-white`} style={fieldStyle} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                  <option value="all">All categories</option>
                  {bookingCategories.map(c => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c] || c.replace(/\s*\(.*\)\s*$/, '')}</option>
                  ))}
                </select>
                <select aria-label="Payment" className={`${fieldCls} h-10 pr-8 truncate text-[13px] sm:text-sm [&>option]:bg-white`} style={fieldStyle} value={paymentFilter} onChange={e => setPaymentFilter(e.target.value as 'all' | 'upi' | 'cash' | 'card' | 'credit')}>
                  <option value="all">All payments</option>
                  <option value="upi">UPI</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="credit">Credit</option>
                </select>
                <select aria-label="Seva mode" className={`${fieldCls} h-10 pr-8 truncate text-[13px] sm:text-sm col-span-2 md:col-span-1 [&>option]:bg-white`} style={fieldStyle} value={modeFilter} onChange={e => setModeFilter(e.target.value as 'all' | 'offline' | 'online')}>
                  <option value="all">Visit + online</option>
                  <option value="offline">Temple visits</option>
                  <option value="online">Online sevas</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <DateRangePicker label="Booked" from={from} to={to} className="w-full sm:w-80"
                  onChange={r => { setFrom(r.from); setTo(r.to); }} />
                {(status !== 'all' || categoryFilter !== 'all' || paymentFilter !== 'all' || modeFilter !== 'all' || from || to || search) && (
                  <button type="button" onClick={() => { setStatus('all'); setCategoryFilter('all'); setPaymentFilter('all'); setModeFilter('all'); setFrom(''); setTo(''); setSearch(''); }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sacred-red hover:underline underline-offset-2">
                    <X size={13} /> Clear filters
                  </button>
                )}
                <div className="ml-auto flex items-center gap-2">
                  <button type="button" onClick={load} title="Refresh" aria-label="Refresh" className="h-10 w-10 grid place-items-center rounded-lg border text-warm-cream/60 hover:text-warm-cream" style={fieldStyle}>
                    <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                  </button>
                  <button type="button" onClick={() => setPriestOpen(true)} className="h-10 inline-flex items-center gap-2 px-3.5 rounded-lg border text-warm-cream text-xs font-semibold" style={fieldStyle}>
                    <Printer size={15} /> Priest list
                  </button>
                  <button type="button" onClick={() => exportCsv()} disabled={filtered.length === 0} className="h-10 inline-flex items-center gap-2 px-3.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] disabled:opacity-40 text-white text-xs font-semibold">
                    <Download size={15} /> Export CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Status tabs */}
            <div role="tablist" aria-label="Booking status" className="flex gap-1 overflow-x-auto border-b" style={{ borderColor: 'var(--at-border-dim)' }}>
              {STATUS_TABS.map(t => {
                const on = status === t.key;
                return (
                  <button key={t.key} type="button" role="tab" aria-selected={on} onClick={() => setStatus(t.key)}
                    className={`relative -mb-px inline-flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-sm border-b-2 transition-colors ${on ? 'border-sacred-red text-sacred-red font-semibold' : 'border-transparent text-warm-cream/55 hover:text-warm-cream'}`}>
                    {t.key !== 'all' && <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />}
                    {t.label}
                    <span className={`min-w-[1.5rem] rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${on ? 'bg-sacred-red text-white' : 'bg-black/5 text-warm-cream/60'}`}>
                      {statusCounts[t.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Results info */}
            <p className="text-xs text-warm-cream/40">
              {filtered.length} booking{filtered.length === 1 ? '' : 's'} · {formatINR(filtered.reduce((s, b) => s + Number(b.total_amount), 0))}
              {filteredStats.avgAmount > 0 && <> · avg {formatINR(Math.round(filteredStats.avgAmount))}</>}
              {' '}· click a row for details · tick rows for bulk actions
            </p>

            {/* Table */}
            <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
              {loading ? (
                <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
              ) : (
                <BookingsTable bookings={filtered} onStatus={changeStatus} onDelete={onDelete} busyId={busyId}
                  bulk={{ onStatus: bulkStatus, onDelete: canDeleteBookings ? bulkDelete : undefined, onExport: exportCsv, progress: bulkProgress }} />
              )}
            </div>
          </>
        )}

        {priestOpen && <PriestListDialog bookings={bookings} onClose={() => setPriestOpen(false)} />}

        {section === 'scan' && can('scan') && (
          <AdminScanPanel onUpdated={b => setBookings(list => list.map(x => (x.id === b.id ? { ...x, ...b } : x)))} />
        )}
        {section === 'counter' && can('counter') && (
          <div className="space-y-5">
            <div role="tablist" aria-label="Counter" className="flex w-full sm:w-fit gap-1 rounded-2xl border p-1"
              style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
              {([['new', 'New ticket', <Plus key="i" size={17} />], ['issued', 'Issued tickets', <ClipboardList key="i" size={17} />]] as const).map(([k, label, icon]) => {
                const on = counterTab === k;
                return (
                  <button key={k} type="button" role="tab" id={`counter-tab-${k}`} aria-selected={on} aria-controls={`counter-panel-${k}`}
                    onClick={() => { setCounterTab(k); if (k === 'issued') setIssuedSinceView(0); }}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-semibold transition-colors ${on ? 'bg-sacred-red text-white shadow-sm' : 'text-warm-cream/60 hover:text-warm-cream hover:bg-black/[0.03]'}`}>
                    {icon}{label}
                    {k === 'issued' && issuedSinceView > 0 && !on && (
                      <span className="min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-sacred-red text-white text-[11px] tabular-nums">{issuedSinceView}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div role="tabpanel" id="counter-panel-new" aria-labelledby="counter-tab-new" hidden={counterTab !== 'new'}>
              <AdminCounterPanel canCustomAmount={canManageUsers} canDeleteDevotees={canManageUsers}
                onCreated={b => { setBookings(list => [b, ...list]); setCounterRefresh(n => n + 1); setIssuedSinceView(n => n + 1); }} />
            </div>
            <div role="tabpanel" id="counter-panel-issued" aria-labelledby="counter-tab-issued" hidden={counterTab !== 'issued'}>
              <CounterTicketsList me={profile.username} refreshKey={counterRefresh} canClearCredit={canManageUsers}
                canDelete={canDeleteBookings} onDeleted={id => setBookings(list => list.filter(x => x.id !== id))} />
            </div>
          </div>
        )}
        {section === 'donations' && can('donations') && <AdminDonationsPanel canDelete={canManageUsers} />}
        {section === 'sevas' && can('sevas') && (
          <>
            <div className="flex rounded-xl border overflow-hidden w-fit" role="tablist" style={{ borderColor: 'var(--at-border-dim)' }}>
              {([['list', 'Sevas'], ['slots', 'Time slots'], ['week', 'Week view']] as const).map(([k, label]) => (
                <button key={k} type="button" role="tab" aria-selected={catalogTab === k} onClick={() => setCatalogTab(k)}
                  className={`px-4 py-2 font-ui text-[11px] tracking-widest uppercase ${catalogTab === k ? 'bg-sacred-red text-white' : 'text-warm-cream/60 hover:text-warm-cream'}`}>
                  {label}
                </button>
              ))}
            </div>
            {catalogTab === 'list' && <SevasManager canDelete={profile.role !== 'staff'} />}
            {catalogTab === 'slots' && <SlotsManager canDelete={profile.role !== 'staff'} />}
            {catalogTab === 'week' && <SlotWeekView />}
          </>
        )}
        {section === 'users' && canManageUsers && <AdminUsersPanel me={{ id: profile.id, role: profile.role }} />}
        {section === 'reports' && can('reports') && <StaffRevenuePanel />}
        {section === 'account' && (
          <AccountTabs
            canManageUsers={canManageUsers}
            panels={{
              password: <AccountPanel profile={profile} />,
              payment: <PaymentSettingsCard />,
              tickets: <TicketSettingsCard />,
              printing: <PrintSettingsCard />,
            }}
          />
        )}
      </main>
    </AdminShell>
  );
}

/** Account / settings page: one card at a time, chosen from a tab bar. */
function AccountTabs({ canManageUsers, panels }: {
  canManageUsers: boolean;
  panels: Record<'password' | 'payment' | 'tickets' | 'printing', React.ReactNode>;
}) {
  const tabs = ([
    ['password', 'Password', false],
    ['payment', 'Payment QR', true],
    ['tickets', 'Ticket numbering', true],
    ['printing', 'Printing', false],
  ] as const).filter(([, , adminOnly]) => !adminOnly || canManageUsers);
  const [tab, setTab] = useState<string>(() => {
    try { return sessionStorage.getItem('lp-account-tab') || 'password'; } catch { return 'password'; }
  });
  const active = tabs.some(([k]) => k === tab) ? tab : 'password';
  const pick = (k: string) => { setTab(k); try { sessionStorage.setItem('lp-account-tab', k); } catch { /* ignore */ } };
  return (
    <div className="w-full max-w-2xl space-y-5">
      <div role="tablist" aria-label="Settings" className="flex w-full overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--at-border-dim)' }}>
        {tabs.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={active === k} onClick={() => pick(k)}
            className={`flex-1 whitespace-nowrap px-4 py-2.5 font-ui text-[11px] tracking-widest uppercase ${active === k ? 'bg-sacred-red text-white' : 'text-warm-cream/60 hover:text-warm-cream'}`}>
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="[&>section]:max-w-none [&>*]:w-full [&>*]:max-w-none">{panels[active as keyof typeof panels]}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Entry: handles session + role check
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminPage({ onBack }: { onBack: () => void }) {
  const [state, setState] = useState<'checking' | 'login' | 'dashboard'>('checking');
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.get<{ user: Profile }>('/api/admin/me')
      .then(({ user }) => { if (!cancelled) { setProfile(user); setState('dashboard'); } })
      .catch(() => { if (!cancelled) setState('login'); });
    return () => { cancelled = true; };
  }, []);

  const logout = useCallback(async () => {
    await api.post('/api/admin/logout', {}).catch(() => {});
    setProfile(null);
    setState('login');
  }, []);

  return (
    <div data-admin-theme="light">
      <Helmet>
        <title>Admin · Sri Lalitha Peetam</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {state === 'checking' ? (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--at-bg)' }}>
          <Loader2 className="animate-spin text-warm-cream/40" />
        </div>
      ) : state === 'dashboard' && profile ? (
        <LalithaAdminDashboard profile={profile} onLogout={logout} onBack={onBack} />
      ) : (
        <LalithaAdminLogin
          onBack={onBack}
          onSuccess={p => { setProfile(p); setState('dashboard'); }}
        />
      )}
    </div>
  );
}
