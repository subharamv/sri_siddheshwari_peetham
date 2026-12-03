// Admin dialog: choose a period and statuses, preview the devotee list, then print it for
// the priests or download it for Excel.
import { useEffect, useMemo, useState, useCallback } from 'react';
import { Printer, FileSpreadsheet, X, Users, Loader2 } from 'lucide-react';
import type { LalithaBooking } from '../data';
import { buildPriestRows, downloadPriestCsv, preTranslateRows, printPriestList, priestListThermalHtml, shortCategory, type PriestListOptions, type PrintLanguage } from '../priestList';
import { PRIEST_FORMATS, readPrintSettings, savePrintSettings, thermalLabel, usePrintSettings, type PriestFormat } from '../printSettings';
import ThermalPreview, { ThermalWidthPicker } from '../components/ThermalPreview';

const LANGUAGE_OPTIONS: { key: PrintLanguage; label: string; native: string }[] = [
  { key: 'en', label: 'English', native: 'English' },
  { key: 'te', label: 'Telugu', native: 'తెలుగు' },
  { key: 'hi', label: 'Hindi', native: 'हिंदी' },
];

const pad = (n: number) => String(n).padStart(2, '0');
const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const STATUS_OPTIONS: { key: LalithaBooking['status']; label: string }[] = [
  { key: 'approved', label: 'Confirmed' },
  { key: 'completed', label: 'Visited' },
  { key: 'pending', label: 'Payment pending' },
];

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;

export default function PriestListDialog({ bookings, onClose }: { bookings: LalithaBooking[]; onClose: () => void }) {
  // Paper format and languages start from this device's print settings.
  const [defaults] = useState(readPrintSettings);
  const [opts, setOpts] = useState<PriestListOptions>({
    from: isoDay(0), to: isoDay(0), statuses: ['approved', 'completed'], category: 'all', selectedSevas: [], languages: defaults.priestLanguages,
  });
  const [format, setFormat] = useState<PriestFormat>(defaults.priestFormat);
  const [printing, setPrinting] = useState(false);
  const settings = usePrintSettings();

  const handlePrint = useCallback(async () => {
    setPrinting(true);
    try {
      await printPriestList(buildPriestRows(bookings, opts), opts, format);
    } finally {
      setPrinting(false);
    }
  }, [bookings, opts, format]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const categories = useMemo(() => [...new Set(bookings.map(b => b.seva_category))].sort(), [bookings]);
  // Get sevas available based on current category filter and date range
  const availableSevas = useMemo(() => {
    const filtered = bookings.filter(b => {
      if (opts.category !== 'all' && b.seva_category !== opts.category) return false;
      return b.seva_dates.some(d => d >= opts.from && d <= opts.to);
    });
    return [...new Set(filtered.map(b => b.seva_name))].sort();
  }, [bookings, opts.category, opts.from, opts.to]);
  const rows = useMemo(() => buildPriestRows(bookings, opts), [bookings, opts]);
  const days = new Set(rows.map(r => r.date)).size;
  const sevaCount = new Set(rows.map(r => `${r.date}|${r.seva}`)).size;
  // Names translated the same way as printing (Google Translate), so the preview matches the print.
  const [translations, setTranslations] = useState<Map<string, Record<PrintLanguage, string>> | undefined>();
  const [translating, setTranslating] = useState(false);
  const needsTranslation = format === 'thermal' && rows.length > 0 && (opts.languages ?? ['en']).some(l => l !== 'en');
  useEffect(() => {
    if (!needsTranslation) { setTranslations(undefined); setTranslating(false); return; }
    let cancelled = false;
    setTranslating(true);
    const t = window.setTimeout(() => {
      preTranslateRows(rows, opts.languages ?? ['en'])
        .then(c => { if (!cancelled) setTranslations(c); })
        .catch(() => undefined)
        .finally(() => { if (!cancelled) setTranslating(false); });
    }, 300);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [needsTranslation, rows, opts.languages]);

  // Receipt preview at the device's roll width.
  const thermalHtml = useMemo(
    () => (format === 'thermal' && !(needsTranslation && translating) ? priestListThermalHtml(rows, opts, translations, settings.thermalWidth) : ''),
    [format, rows, opts, translations, translating, needsTranslation, settings.thermalWidth],
  );

  const preset = (from: number, to: number) => setOpts(o => ({ ...o, from: isoDay(from), to: isoDay(to) }));
  const chip = 'px-3 py-1.5 rounded-full border text-xs text-warm-cream/70 hover:text-warm-cream';

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose} role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="priest-title" onClick={e => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-bg)' }}>
        <div className="flex items-start gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--at-border)' }}>
          <span className="w-10 h-10 grid place-items-center rounded-xl bg-sacred-red text-white"><Users size={18} /></span>
          <div className="flex-1">
            <p id="priest-title" className="font-serif text-xl text-warm-cream">Priest list</p>
            <p className="text-xs text-warm-cream/50">Devotees for each seva and date: name, gotram, nakshatram and family members.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg text-warm-cream/50 hover:text-warm-cream"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chip} style={fieldStyle} onClick={() => preset(0, 0)}>Today</button>
            <button type="button" className={chip} style={fieldStyle} onClick={() => preset(1, 1)}>Tomorrow</button>
            <button type="button" className={chip} style={fieldStyle} onClick={() => preset(0, 6)}>Next 7 days</button>
            <button type="button" className={chip} style={fieldStyle} onClick={() => preset(0, 29)}>Next 30 days</button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">From
              <input type="date" className={`${fieldCls} mt-1`} style={fieldStyle} value={opts.from}
                onChange={e => setOpts(o => ({ ...o, from: e.target.value, to: e.target.value > o.to ? e.target.value : o.to }))} />
            </label>
            <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">To
              <input type="date" className={`${fieldCls} mt-1`} style={fieldStyle} value={opts.to} min={opts.from}
                onChange={e => setOpts(o => ({ ...o, to: e.target.value }))} />
            </label>
            <label className="block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Category
              <select className={`${fieldCls} mt-1 [&>option]:bg-white`} style={fieldStyle} value={opts.category}
                onChange={e => setOpts(o => ({ ...o, category: e.target.value, selectedSevas: [] }))}>
                <option value="all">All categories</option>
                {categories.map(c => <option key={c} value={c}>{shortCategory(c)}</option>)}
              </select>
            </label>
          </div>

          {/* Seva-level selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Select sevas to print</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setOpts(o => ({ ...o, selectedSevas: [...availableSevas] }))}
                  className="text-[10px] text-[#8a6d12] hover:text-warm-cream">Select all</button>
                <button type="button" onClick={() => setOpts(o => ({ ...o, selectedSevas: [] }))}
                  className="text-[10px] text-[#8a6d12] hover:text-warm-cream">Clear</button>
              </div>
            </div>
            <div className="max-h-32 overflow-y-auto rounded-lg border p-2 space-y-1" style={{ borderColor: 'var(--at-border-input)' }}>
              {availableSevas.length === 0 ? (
                <p className="text-xs text-warm-cream/40 text-center py-2">No sevas in this period</p>
              ) : (
                availableSevas.map(seva => {
                  const isSelected = opts.selectedSevas.length === 0 || opts.selectedSevas.includes(seva);
                  const isExplicit = opts.selectedSevas.includes(seva);
                  return (
                    <label key={seva} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={isExplicit}
                        onChange={e => setOpts(o => ({
                          ...o,
                          selectedSevas: e.target.checked
                            ? [...o.selectedSevas, seva]
                            : o.selectedSevas.filter(s => s !== seva)
                        }))}
                        className="rounded border-warm-cream/30" />
                      <span className={`text-xs ${isSelected ? 'text-warm-cream' : 'text-warm-cream/50'}`}>{seva}</span>
                    </label>
                  );
                })
              )}
            </div>
            <p className="text-[10px] text-warm-cream/40 mt-1">
              {opts.selectedSevas.length === 0
                ? `All ${availableSevas.length} sevas will be printed`
                : `${opts.selectedSevas.length} of ${availableSevas.length} sevas selected`}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1.5">Include bookings that are</p>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map(s => {
                const on = opts.statuses.includes(s.key);
                return (
                  <button key={s.key} type="button" aria-pressed={on}
                    onClick={() => setOpts(o => ({ ...o, statuses: on ? o.statuses.filter(x => x !== s.key) : [...o.statuses, s.key] }))}
                    className={`px-3 py-1.5 rounded-full border text-xs ${on ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/60'}`}
                    style={on ? undefined : fieldStyle}>
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language selection for print */}
          <div>
            <p className="text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1.5">Print language(s)</p>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_OPTIONS.map(l => {
                const on = opts.languages.includes(l.key);
                return (
                  <button key={l.key} type="button" aria-pressed={on}
                    onClick={() => setOpts(o => {
                      const next = on ? o.languages.filter(x => x !== l.key) : [...o.languages, l.key];
                      return { ...o, languages: next.length ? next : [l.key] }; // keep at least one
                    })}
                    className={`px-3 py-1.5 rounded-full border text-xs ${on ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/60'}`}
                    style={on ? undefined : fieldStyle}>
                    {l.label} <span className="opacity-70">({l.native})</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-warm-cream/40 mt-1">Headers and labels will appear in selected language(s)</p>
          </div>

          {/* Paper format */}
          <div>
            <p className="text-[10px] font-ui tracking-widest uppercase text-warm-cream/60 mb-1.5">Paper</p>
            <div className="flex flex-wrap gap-2">
              {PRIEST_FORMATS.map(f => (
                <button key={f.key} type="button" aria-pressed={format === f.key} onClick={() => setFormat(f.key)} title={f.hint}
                  className={`px-3 py-1.5 rounded-full border text-xs ${format === f.key ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/60'}`}
                  style={format === f.key ? undefined : fieldStyle}>
                  {f.label}{f.key === defaults.priestFormat && <span className="opacity-70"> · default</span>}
                </button>
              ))}
            </div>
            {format === 'thermal' && (
              <div className="mt-3 grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
                <ThermalWidthPicker value={settings.thermalWidth} onChange={w => savePrintSettings({ ...readPrintSettings(), thermalWidth: w })} />
                <ThermalPreview html={thermalHtml} width={settings.thermalWidth} maxHeight={420}
                  note={needsTranslation && translating ? 'Translating names…' : undefined} />
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
            <div className="px-4 py-2.5 text-xs text-warm-cream/60 border-b flex flex-wrap gap-x-4 gap-y-1" style={{ borderColor: 'var(--at-border)' }}>
              <span><b className="text-warm-cream tabular-nums">{rows.length}</b> devotee entries</span>
              <span><b className="text-warm-cream tabular-nums">{sevaCount}</b> seva slots</span>
              <span><b className="text-warm-cream tabular-nums">{days}</b> day{days === 1 ? '' : 's'}</span>
            </div>
            {rows.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-warm-cream/40">No sevas booked for this period with the selected statuses.</p>
            ) : (
              <div className="max-h-64 overflow-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0" style={{ background: 'var(--at-table-head)' }}>
                    <tr className="text-left font-ui text-[9px] tracking-[0.15em] uppercase text-warm-cream/50">
                      <th className="px-3 py-2">Date</th><th className="px-3 py-2">Seva</th><th className="px-3 py-2">Devotee</th>
                      <th className="px-3 py-2">Gotram</th><th className="px-3 py-2">Nakshatram</th><th className="px-3 py-2">Family</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 100).map((r, i) => (
                      <tr key={`${r.ref}-${r.date}-${i}`} className="border-t" style={{ borderColor: 'var(--at-border)' }}>
                        <td className="px-3 py-1.5 whitespace-nowrap text-warm-cream/70">{new Date(`${r.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td className="px-3 py-1.5 text-warm-cream/80">{r.seva}</td>
                        <td className="px-3 py-1.5 text-warm-cream">{r.devotee}{r.status === 'pending' && <span className="ml-1 text-amber-700">(pending)</span>}</td>
                        <td className="px-3 py-1.5 text-warm-cream/70">{r.gotram || '—'}</td>
                        <td className="px-3 py-1.5 text-warm-cream/70">{r.nakshatram || '—'}</td>
                        <td className="px-3 py-1.5 text-warm-cream/70">{r.family || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 100 && <p className="px-3 py-2 text-[11px] text-warm-cream/40">Preview shows the first 100 rows; the export includes all {rows.length}.</p>}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--at-border)' }}>
          <button type="button" disabled={rows.length === 0} onClick={() => downloadPriestCsv(rows, opts)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-warm-cream text-xs font-ui tracking-widest uppercase disabled:opacity-40" style={fieldStyle}>
            <FileSpreadsheet size={15} /> Excel (CSV)
          </button>
          <button type="button" disabled={rows.length === 0 || printing} onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] text-white text-xs font-ui tracking-widest uppercase disabled:opacity-40">
            {printing ? <Loader2 size={15} className="animate-spin" /> : <Printer size={15} />}
            {printing ? 'Preparing…' : format === 'thermal' ? `Print · ${thermalLabel(settings.thermalWidth)}` : 'Print / Save PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
