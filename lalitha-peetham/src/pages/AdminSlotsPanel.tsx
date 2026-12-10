// Admin → Seva Catalog → "Time slots" and "Week view".
// Mirrors the main Siddheswari Peetham slot manager: time, name, capacity, weekdays, active.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, Save, Trash2, X, Pencil, ChevronLeft, ChevronRight, RefreshCw, AlertCircle, Search, Link2 } from 'lucide-react';
import { api, ApiError } from '../api';
import { splitSeva } from '../sevaUtils';
import { WEEKDAY_SHORT, ALL_DAYS, fmtSlotTime, type SevaSlot, type LalithaSeva } from '../data';

const shortCat = (c: string) => c.replace(/\s*\(.*\)\s*$/, '');

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const panel = { borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' } as const;
const errMsg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

/** Seven toggle chips Sun–Sat. */
export function WeekdayPicker({ value, onChange, disabled, size = 'md' }: {
  value: number[]; onChange: (days: number[]) => void; disabled?: boolean; size?: 'sm' | 'md';
}) {
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Weekdays">
      {ALL_DAYS.map(d => {
        const on = value.includes(d);
        return (
          <button
            key={d}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            onClick={() => {
              const next = on ? value.filter(x => x !== d) : [...value, d].sort();
              if (next.length) onChange(next); // at least one day must stay selected
            }}
            className={`${size === 'sm' ? 'w-9 h-7 text-[10px]' : 'w-11 h-8 text-xs'} rounded-md border font-medium transition-colors disabled:opacity-50 ${
              on ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/50 hover:text-warm-cream'
            }`}
            style={on ? undefined : fieldStyle}
          >
            {WEEKDAY_SHORT[d]}
          </button>
        );
      })}
    </div>
  );
}

/** Linked sevas: a compact summary that opens a popup with search + Category / God filters. */
function SevaPicker({ sevas, value, onChange }: { sevas: LalithaSeva[]; value: number[]; onChange: (ids: number[]) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [god, setGod] = useState('all');
  const [onlyChosen, setOnlyChosen] = useState(false);
  const chosen = useMemo(() => new Set(value), [value]);
  const split = useMemo(() => new Map(sevas.map(s => [s.id, splitSeva(s)])), [sevas]);
  const categories = useMemo(() => [...new Set(sevas.map(s => s.category))], [sevas]);
  const gods = useMemo(
    () => [...new Set(sevas.filter(s => cat === 'all' || s.category === cat).map(s => split.get(s.id)!.god))].sort((x, y) => x.localeCompare(y)),
    [sevas, cat, split],
  );
  const list = sevas.filter(s => {
    const g = split.get(s.id)!;
    return (cat === 'all' || s.category === cat) && (god === 'all' || g.god === god) && (!onlyChosen || chosen.has(s.id))
      && (!q || `${s.name} ${g.god} ${s.category}`.toLowerCase().includes(q.toLowerCase()));
  });
  // category → god → sevas
  const tree = new Map<string, Map<string, LalithaSeva[]>>();
  list.forEach(s => {
    const g = split.get(s.id)!.god;
    const m = tree.get(s.category) ?? new Map<string, LalithaSeva[]>();
    m.set(g, [...(m.get(g) ?? []), s]);
    tree.set(s.category, m);
  });
  const toggle = (id: number) => onChange(chosen.has(id) ? value.filter(x => x !== id) : [...value, id]);
  const setMany = (items: LalithaSeva[], on: boolean) => {
    const ids = new Set(value);
    items.forEach(s => (on ? ids.add(s.id) : ids.delete(s.id)));
    onChange([...ids]);
  };
  const allShown = list.length > 0 && list.every(s => chosen.has(s.id));
  const chosenSevas = sevas.filter(s => chosen.has(s.id));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  const sel = 'px-2.5 py-1.5 rounded-lg text-xs text-warm-cream/90 bg-white border focus:outline-none [&>option]:bg-white';
  return (
    <div className="rounded-xl border bg-white p-3" style={fieldStyle}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-warm-cream"><b className="tabular-nums">{value.length}</b> {value.length === 1 ? 'seva' : 'sevas'} linked</p>
        {value.length > 0 && <button type="button" onClick={() => onChange([])} className="text-[11px] text-red-700 hover:underline">Clear</button>}
        <button type="button" onClick={() => setOpen(true)}
          className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sacred-red text-white text-xs font-ui tracking-widest uppercase hover:bg-[#8a261e]">
          <Plus size={13} /> {value.length ? 'Edit sevas' : 'Choose sevas'}
        </button>
      </div>
      {chosenSevas.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {chosenSevas.slice(0, 8).map(s => (
            <span key={s.id} className="inline-flex items-center gap-1 rounded-full border border-sacred-red/30 bg-sacred-red/5 pl-2.5 pr-1 py-0.5 text-[11px] text-warm-cream">
              {s.name}
              <button type="button" aria-label={`Remove ${s.name}`} onClick={() => toggle(s.id)} className="rounded-full p-0.5 hover:bg-sacred-red/10"><X size={11} /></button>
            </span>
          ))}
          {chosenSevas.length > 8 && <span className="px-1 py-0.5 text-[11px] text-warm-cream/50">+{chosenSevas.length - 8} more</span>}
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Choose linked sevas" onClick={() => setOpen(false)}
          className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-3">
          <div onClick={e => e.stopPropagation()} className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl shadow-2xl" style={{ background: 'var(--at-bg)' }}>
            <div className="flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: 'var(--at-border-dim)' }}>
              <p className="font-serif text-lg text-warm-cream">Choose sevas for this slot</p>
              <span className="text-xs text-warm-cream/50 tabular-nums">{value.length} selected</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="ml-auto p-1.5 rounded-lg text-warm-cream/50 hover:text-warm-cream"><X size={18} /></button>
            </div>
            <div className="space-y-2 px-5 py-3 border-b" style={{ borderColor: 'var(--at-border-dim)' }}>
              <div className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2" style={fieldStyle}>
                <Search size={14} className="text-warm-cream/40" />
                <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search seva, God or category…" className="flex-1 min-w-0 bg-transparent text-sm text-warm-cream focus:outline-none" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select value={cat} onChange={e => { setCat(e.target.value); setGod('all'); }} className={sel} style={fieldStyle} aria-label="Category">
                  <option value="all">All categories</option>
                  {categories.map(c => <option key={c} value={c}>{shortCat(c)}</option>)}
                </select>
                <select value={god} onChange={e => setGod(e.target.value)} className={sel} style={fieldStyle} aria-label="God">
                  <option value="all">All Gods</option>
                  {gods.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs text-warm-cream/70 cursor-pointer">
                  <input type="checkbox" checked={onlyChosen} onChange={e => setOnlyChosen(e.target.checked)} /> Selected only
                </label>
                <button type="button" disabled={list.length === 0} onClick={() => setMany(list, !allShown)} className="ml-auto text-xs text-[#8a6d12] hover:underline disabled:opacity-40">
                  {allShown ? 'Unselect' : 'Select'} all shown ({list.length})
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-3 space-y-4">
              {[...tree].map(([c, gm]) => (
                <section key={c}>
                  <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red mb-1.5">{shortCat(c)}</p>
                  <div className="space-y-2">
                    {[...gm].map(([g, items]) => (
                      <div key={g} className="rounded-xl border bg-white p-2.5" style={{ borderColor: 'var(--at-border-dim)' }}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-semibold text-warm-cream">{g}</p>
                          <button type="button" onClick={() => setMany(items, !items.every(s => chosen.has(s.id)))} className="text-[10px] text-[#8a6d12] hover:underline">
                            {items.every(s => chosen.has(s.id)) ? 'Unselect all' : 'Select all'}
                          </button>
                        </div>
                        <div className="grid gap-x-3 sm:grid-cols-2">
                          {items.map(s => (
                            <label key={s.id} className={`flex items-center gap-2 py-1 text-xs cursor-pointer ${s.is_active === false ? 'opacity-60' : ''}`}>
                              <input type="checkbox" className="w-3.5 h-3.5 accent-[#A02D23]" checked={chosen.has(s.id)} onChange={() => toggle(s.id)} />
                              <span className="text-warm-cream/90">{s.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
              {list.length === 0 && <p className="py-6 text-center text-xs text-warm-cream/40">No sevas match.</p>}
            </div>
            <div className="flex justify-end px-5 py-3 border-t" style={{ borderColor: 'var(--at-border-dim)' }}>
              <button type="button" onClick={() => setOpen(false)} className="px-5 py-2 rounded-lg bg-sacred-red text-white text-xs font-ui tracking-widest uppercase hover:bg-[#8a261e]">Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type Draft = { time: string; name: string; capacity: string; available_days: number[]; is_active: boolean; seva_ids: number[] };
const blank: Draft = { time: '', name: '', capacity: '50', available_days: [...ALL_DAYS], is_active: true, seva_ids: [] };

export function SlotsManager({ canDelete }: { canDelete: boolean }) {
  const [slots, setSlots] = useState<SevaSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editId, setEditId] = useState<number | null>(null);
  const [edit, setEdit] = useState<Draft>(blank);
  const [sevas, setSevas] = useState<LalithaSeva[]>([]);
  const sevaName = useMemo(() => new Map(sevas.map(s => [s.id, s.name])), [sevas]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sl, sv] = await Promise.all([
        api.get<{ slots: SevaSlot[] }>('/api/admin/slots'),
        api.get<{ sevas: LalithaSeva[] }>('/api/admin/sevas'),
      ]);
      setSlots(sl.slots);
      setSevas(sv.sevas);
      setError('');
    } catch (e) { setError(errMsg(e, 'Could not load slots.')); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const body = (d: Draft) => ({
    time: d.time, name: d.name.trim(), capacity: Number(d.capacity), available_days: d.available_days, is_active: d.is_active, seva_ids: d.seva_ids,
  });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(-1);
    try {
      const { slot } = await api.post<{ slot: SevaSlot }>('/api/admin/slots', body(draft));
      setSlots(l => [...l, slot]);
      setDraft(blank);
      setAdding(false);
      setError('');
    } catch (err) { setError(errMsg(err, 'Could not add the slot.')); }
    setBusy(null);
  };

  const patch = async (s: SevaSlot, b: Record<string, unknown>) => {
    setBusy(s.id);
    try {
      const { slot } = await api.patch<{ slot: SevaSlot }>(`/api/admin/slots/${s.id}`, b);
      setSlots(l => l.map(x => (x.id === s.id ? { ...x, ...slot } : x)));
      setError('');
      return true;
    } catch (err) { setError(errMsg(err, 'Update failed.')); return false; }
    finally { setBusy(null); }
  };

  const remove = async (s: SevaSlot) => {
    const n = s.seva_ids?.length ?? 0;
    const used = n ? `\n\nIt is linked to ${n} seva${n === 1 ? '' : 's'}; they will no longer offer this slot.` : '';
    if (!window.confirm(`Delete the ${fmtSlotTime(s.time)} ${s.name} slot?${used}\n\nExisting bookings keep their slot details.`)) return;
    setBusy(s.id);
    try {
      await api.del(`/api/admin/slots/${s.id}`);
      setSlots(l => l.filter(x => x.id !== s.id));
    } catch (err) { setError(errMsg(err, 'Delete failed.')); }
    setBusy(null);
  };

  const formFields = (d: Draft, set: (fn: (d: Draft) => Draft) => void) => (
    <div className="grid gap-3 sm:grid-cols-[120px_1fr_120px]">
      <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Time *
        <input type="time" required className={`${fieldCls} mt-1`} style={fieldStyle} value={d.time} onChange={e => set(x => ({ ...x, time: e.target.value }))} />
      </label>
      <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Slot name *
        <input required className={`${fieldCls} mt-1`} style={fieldStyle} placeholder="e.g. Morning Abhishekam" value={d.name} onChange={e => set(x => ({ ...x, name: e.target.value }))} />
      </label>
      <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Capacity / day *
        <input type="number" min={1} required className={`${fieldCls} mt-1`} style={fieldStyle} value={d.capacity} onChange={e => set(x => ({ ...x, capacity: e.target.value }))} />
      </label>
      <div className="sm:col-span-3">
        <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Available on</span>
        <WeekdayPicker value={d.available_days} onChange={available_days => set(x => ({ ...x, available_days }))} />
      </div>
      <div className="sm:col-span-3">
        <span className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1">Linked sevas (devotees booking these sevas choose this slot)</span>
        <SevaPicker sevas={sevas} value={d.seva_ids} onChange={seva_ids => set(x => ({ ...x, seva_ids }))} />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex-1 min-w-[220px] text-xs text-warm-cream/50">
          Slots are the times a seva can be booked for. Each has a daily capacity, the weekdays it runs, and the sevas it belongs to. You can also link slots from each seva's <b>Schedule</b> button.
        </p>
        <button type="button" onClick={load} aria-label="Refresh" className="p-2.5 rounded-lg border text-warm-cream/60 hover:text-warm-cream" style={fieldStyle}><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
        <button type="button" onClick={() => setAdding(a => !a)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase">
          {adding ? <X size={14} /> : <Plus size={14} />} {adding ? 'Cancel' : 'Add slot'}
        </button>
      </div>

      {error && <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700"><AlertCircle size={14} /> {error}</div>}

      {!loading && sevas.length > 0 && slots.length > 0 && (() => {
        const linked = new Set(slots.flatMap(s => s.seva_ids ?? []));
        const free = sevas.filter(s => s.is_active !== false && !linked.has(s.id)).length;
        return free > 0 ? (
          <p className="text-xs text-warm-cream/50">{free} active seva{free === 1 ? ' has' : 's have'} no time slot, so devotees book {free === 1 ? 'it' : 'them'} without choosing a time.</p>
        ) : null;
      })()}

      {adding && (
        <form onSubmit={create} className="rounded-2xl border p-4 space-y-4" style={{ borderColor: 'var(--at-gold-border)', background: 'var(--at-gold-hint)' }}>
          {formFields(draft, fn => setDraft(fn))}
          <div className="flex justify-end">
            <button type="submit" disabled={busy === -1} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white text-xs font-ui tracking-widest uppercase">
              {busy === -1 ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Add slot
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border overflow-hidden" style={panel}>
        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
        ) : slots.length === 0 ? (
          <p className="py-10 text-center text-sm text-warm-cream/40">No slots yet. Add one to start taking slot bookings.</p>
        ) : (
          <ul className="divide-y" style={{ borderColor: 'var(--at-border)' }}>
            {slots.map(s => (
              <li key={s.id} className={`p-4 ${s.is_active ? '' : 'opacity-60'}`} style={{ borderColor: 'var(--at-border)' }}>
                {editId === s.id ? (
                  <div className="space-y-3">
                    {formFields(edit, fn => setEdit(fn))}
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditId(null)} className="px-3 py-1.5 rounded-lg border text-xs text-warm-cream/60" style={fieldStyle}>Cancel</button>
                      <button type="button" disabled={busy === s.id} onClick={async () => { if (await patch(s, body(edit))) setEditId(null); }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sacred-red text-white text-xs disabled:opacity-60">
                        {busy === s.id ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-[minmax(0,1.2fr)_auto_auto_auto] md:items-center">
                    <div className="min-w-0">
                      <p className="text-warm-cream"><span className="font-semibold tabular-nums">{fmtSlotTime(s.time)}</span> · {s.name}</p>
                      <p className="text-xs text-warm-cream/45">Up to {s.capacity} booking{s.capacity === 1 ? '' : 's'} per day</p>
                      <div className="flex flex-wrap items-center gap-1 mt-1.5">
                        <Link2 size={12} className="text-warm-cream/40" />
                        {(s.seva_ids ?? []).length === 0 ? (
                          <span className="text-[11px] text-amber-700">Not linked to any seva yet</span>
                        ) : (
                          <>
                            {(s.seva_ids ?? []).slice(0, 4).map(id => (
                              <span key={id} className="px-2 py-0.5 rounded-full border text-[11px] text-warm-cream/70" style={fieldStyle}>{sevaName.get(id) ?? `#${id}`}</span>
                            ))}
                            {(s.seva_ids ?? []).length > 4 && <span className="text-[11px] text-warm-cream/50">+{(s.seva_ids ?? []).length - 4} more</span>}
                          </>
                        )}
                      </div>
                    </div>
                    <WeekdayPicker size="sm" value={s.available_days} disabled={busy === s.id} onChange={available_days => void patch(s, { available_days })} />
                    <button type="button" onClick={() => void patch(s, { is_active: !s.is_active })} disabled={busy === s.id}
                      className={`px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wider ${s.is_active ? 'border-emerald-500/30 text-emerald-700' : 'text-warm-cream/40'}`}
                      style={s.is_active ? undefined : fieldStyle}>
                      {s.is_active ? 'Active' : 'Hidden'}
                    </button>
                    <div className="flex items-center gap-1.5 md:justify-end">
                      {busy === s.id ? <Loader2 size={15} className="animate-spin text-warm-cream/50" /> : (
                        <>
                          <button type="button" title="Edit" aria-label={`Edit ${s.name}`} onClick={() => { setEditId(s.id); setEdit({ time: s.time, name: s.name, capacity: String(s.capacity), available_days: s.available_days, is_active: s.is_active, seva_ids: s.seva_ids ?? [] }); }}
                            className="p-1.5 rounded-lg border text-warm-cream/60 hover:text-warm-cream" style={fieldStyle}><Pencil size={14} /></button>
                          {canDelete && (
                            <button type="button" title="Delete" aria-label={`Delete ${s.name}`} onClick={() => void remove(s)}
                              className="p-1.5 rounded-lg border border-red-500/30 text-red-700 hover:bg-red-500/10"><Trash2 size={14} /></button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ── Week view ────────────────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const weekStart = (d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() - x.getDay()); return iso(x); };
const shift = (s: string, days: number) => { const d = new Date(`${s}T00:00:00`); d.setDate(d.getDate() + days); return iso(d); };

export function SlotWeekView() {
  const [start, setStart] = useState(weekStart());
  const [sevaId, setSevaId] = useState<number | 'all'>('all');
  const [sevas, setSevas] = useState<LalithaSeva[]>([]);
  const [slots, setSlots] = useState<SevaSlot[]>([]);
  const [data, setData] = useState<{ days: string[]; counts: Record<string, { total: number; pending: number }> } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setData(null);
    Promise.all([
      api.get<{ slots: SevaSlot[] }>('/api/admin/slots'),
      api.get<{ days: string[]; counts: Record<string, { total: number; pending: number }> }>(
        `/api/admin/slots/week?start=${start}${sevaId === 'all' ? '' : `&seva_id=${sevaId}`}`),
    ]).then(([s, w]) => { if (!cancelled) { setSlots(s.slots); setData(w); setError(''); } })
      .catch(e => { if (!cancelled) setError(errMsg(e, 'Could not load the week.')); });
    return () => { cancelled = true; };
  }, [start, sevaId]);

  useEffect(() => {
    api.get<{ sevas: LalithaSeva[] }>('/api/admin/sevas').then(r => setSevas(r.sevas)).catch(() => {});
  }, []);

  const today = iso(new Date());
  const rows = useMemo(() => {
    const shown = sevaId === 'all' ? slots : slots.filter(s => (s.seva_ids ?? []).includes(sevaId));
    return [
      ...shown.map(s => ({ key: String(s.id), slot: s as SevaSlot | null })),
      { key: 'none', slot: null as SevaSlot | null },
      { key: 'online', slot: null as SevaSlot | null },
    ];
  }, [slots, sevaId]);
  const sevaGroups = useMemo(() => {
    const g = new Map<string, LalithaSeva[]>();
    sevas.forEach(s => g.set(s.category, [...(g.get(s.category) ?? []), s]));
    return [...g];
  }, [sevas]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setStart(s => shift(s, -7))} aria-label="Previous week" className="p-2 rounded-lg border text-warm-cream/70" style={fieldStyle}><ChevronLeft size={15} /></button>
        <input type="date" value={start} onChange={e => e.target.value && setStart(weekStart(new Date(`${e.target.value}T00:00:00`)))}
          className="px-3 py-2 rounded-lg border text-sm text-warm-cream bg-white" style={fieldStyle} aria-label="Week starting" />
        <button type="button" onClick={() => setStart(s => shift(s, 7))} aria-label="Next week" className="p-2 rounded-lg border text-warm-cream/70" style={fieldStyle}><ChevronRight size={15} /></button>
        <button type="button" onClick={() => setStart(weekStart())} className="px-3 py-2 rounded-lg border text-xs text-warm-cream/70" style={fieldStyle}>This week</button>
        <select aria-label="Seva" value={sevaId} onChange={e => setSevaId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="px-3 py-2 rounded-lg border text-sm text-warm-cream bg-white max-w-[260px] [&>option]:bg-white" style={fieldStyle}>
          <option value="all">All sevas</option>
          {sevaGroups.map(([cat, list]) => (
            <optgroup key={cat} label={shortCat(cat)}>
              {list.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </optgroup>
          ))}
        </select>
        <p className="ml-auto text-xs text-warm-cream/45">Booked / capacity per day. Grey = slot doesn't run that day.</p>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700">{error}</div>}

      <div className="rounded-2xl border overflow-x-auto" style={panel}>
        {!data ? (
          <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-warm-cream/40" /></div>
        ) : (
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr style={{ background: 'var(--at-table-head)' }}>
                <th className="sticky left-0 z-10 px-3 py-2.5 text-left font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50 min-w-[8.5rem] sm:min-w-[11rem]" style={{ background: 'var(--at-table-head)' }}>Slot</th>
                {data.days.map(d => {
                  const dt = new Date(`${d}T00:00:00`);
                  return (
                    <th key={d} className={`px-2 py-2.5 text-center whitespace-nowrap min-w-[4.5rem] ${d === today ? 'text-sacred-red' : 'text-warm-cream/60'}`}>
                      <span className="block font-ui text-[9px] tracking-[0.2em] uppercase">{WEEKDAY_SHORT[dt.getDay()]}</span>
                      <span className="block text-sm font-semibold tabular-nums">{dt.getDate()} {dt.toLocaleDateString('en-IN', { month: 'short' })}</span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ key, slot }) => (
                <tr key={key} className="border-t" style={{ borderColor: 'var(--at-border)' }}>
                  <td className="sticky left-0 z-10 px-3 py-2.5 align-top shadow-[1px_0_0_var(--at-border)]" style={{ background: 'var(--at-card-bg)' }}>
                    {slot ? (
                      <>
                        <p className="text-warm-cream font-semibold tabular-nums">{fmtSlotTime(slot.time)}</p>
                        <p className="text-xs text-warm-cream/50">{slot.name}{slot.is_active ? '' : ' (hidden)'}</p>
                      </>
                    ) : key === 'online' ? (
                      <>
                        <p className="text-sky-700">Online sevas</p>
                        <p className="text-xs text-warm-cream/40">performed on devotees' behalf · no visit</p>
                      </>
                    ) : (
                      <>
                        <p className="text-warm-cream/70">Temple visits, no slot</p>
                        <p className="text-xs text-warm-cream/40">sevas without time slots</p>
                      </>
                    )}
                  </td>
                  {data.days.map(d => {
                    const c = data.counts[`${key}|${d}`] ?? { total: 0, pending: 0 };
                    const runs = !slot || slot.available_days.includes(new Date(`${d}T00:00:00`).getDay());
                    const pct = slot ? c.total / slot.capacity : 0;
                    const tone = !runs ? 'bg-stone-100 text-stone-400'
                      : !slot ? (c.total ? 'bg-sky-500/10 text-sky-800' : 'text-warm-cream/30')
                        : pct >= 1 ? 'bg-red-500/15 text-red-700' : pct >= 0.8 ? 'bg-amber-500/15 text-amber-800' : c.total ? 'bg-emerald-500/10 text-emerald-800' : 'text-warm-cream/40';
                    return (
                      <td key={d} className="px-1.5 py-1.5">
                        <div className={`rounded-lg px-2 py-2 text-center ${tone}`}>
                          {runs ? (
                            <>
                              <p className="font-semibold tabular-nums whitespace-nowrap">{c.total}{slot ? <span className="font-normal opacity-60"> / {slot.capacity}</span> : ''}</p>
                              {c.pending > 0 && <p className="text-[10px] opacity-80">{c.pending} pending</p>}
                            </>
                          ) : <p className="text-[11px]">Closed</p>}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
