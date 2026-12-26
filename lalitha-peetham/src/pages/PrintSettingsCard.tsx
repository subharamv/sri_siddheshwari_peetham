// Admin → Account → Print settings (every role: the settings belong to this device, not the user).
// Default paper for slips and the priest list, one-click vs choose-each-time, auto-print of
// counter tickets, and how to make Chrome print silently to the Windows default printer.
import { useEffect, useMemo, useState } from 'react';
import { Printer, CheckCircle2, Copy, Loader2, Zap, ListChecks } from 'lucide-react';
import {
  DEVICE_SLIP_FORMATS, PRIEST_FORMATS, savePrintSettings, usePrintSettings, type PrintMode, type PrintSettings,
} from '../printSettings';
import { printSlip, slipHtml } from '../slipPrint';
import { printPriestList, priestListThermalHtml, type PriestListOptions, type PriestRow } from '../priestList';
import type { SlipData } from '../slip';
import ThermalPreview, { ThermalWidthPicker } from '../components/ThermalPreview';

const fieldCls = 'w-full px-3 py-2 rounded-lg text-sm text-warm-cream/90 bg-white border focus:outline-none focus:border-spiritual-gold/50';
const fieldStyle = { borderColor: 'var(--at-border-input)' } as const;
const labelCls = 'block text-[10px] font-ui tracking-widest uppercase text-warm-cream/60';

const LANGS = [{ key: 'en', label: 'English' }, { key: 'te', label: 'తెలుగు' }, { key: 'hi', label: 'हिंदी' }] as const;
const KIOSK_CMD = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --kiosk-printing https://srilalithapeetam.com/admin';

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const SAMPLE_SLIP = (): SlipData => ({
  booking_ref: 'LP-TEST-0001', status: 'approved', devotee_name: 'Test Devotee', mobile: '9876543210',
  gotram: 'Bharadwaja', nakshatram: 'Rohini', family_members: 'Family member names',
  seva_name: 'Sample Seva (test print)', category: 'Test', seva_type: 'daily', seva_dates: [todayISO()],
  unit_price: 116, total_amount: 116, created_at: new Date().toISOString(), seva_mode: 'offline',
  payment_mode: 'cash', payment_status: 'paid', source: 'counter',
});

const SAMPLE_PRIEST_ROWS = (): PriestRow[] => ['Test Devotee', 'Second Devotee'].map((devotee, i) => ({
  date: todayISO(), seva: 'Sample Seva (test print)', category: 'Test', sevaType: 'daily', slot: '06:00 AM', online: false,
  devotee, gotram: 'Bharadwaja', nakshatram: 'Rohini', family: i === 0 ? 'Family member names' : '', mobile: '9876543210',
  ref: `LP-TEST-000${i + 1}`, status: 'approved', visited: false,
}));
const sampleOpts = (): PriestListOptions => ({ from: todayISO(), to: todayISO(), statuses: ['approved'], category: 'all', selectedSevas: [], languages: ['en'] });

function ModeToggle({ value, onChange }: { value: PrintMode; onChange: (m: PrintMode) => void }) {
  const opts: { key: PrintMode; label: string; Icon: typeof Zap }[] = [
    { key: 'auto', label: 'One click (default paper)', Icon: Zap },
    { key: 'ask', label: 'Ask paper each time', Icon: ListChecks },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {opts.map(({ key, label, Icon }) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}
          className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg border text-xs ${value === key ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/70'}`}
          style={value === key ? undefined : fieldStyle}>
          <Icon size={13} /> {label}
        </button>
      ))}
    </div>
  );
}

export default function PrintSettingsCard() {
  const s = usePrintSettings();
  const [testing, setTesting] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const set = (patch: Partial<PrintSettings>) => savePrintSettings({ ...s, ...patch });

  const test = async (kind: 'slip' | 'priest') => {
    setTesting(kind);
    try {
      if (kind === 'slip') await printSlip(SAMPLE_SLIP(), s.slipFormat);
      else await printPriestList(SAMPLE_PRIEST_ROWS(), sampleOpts(), s.priestFormat);
    } finally {
      setTesting(null);
    }
  };

  // Thermal previews at the chosen roll width (desktop only).
  const [slipPreview, setSlipPreview] = useState('');
  useEffect(() => {
    if (s.slipFormat !== 'thermal') return;
    let cancelled = false;
    slipHtml(SAMPLE_SLIP(), 'thermal', s.thermalWidth).then(h => { if (!cancelled) setSlipPreview(h); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [s.slipFormat, s.thermalWidth]);
  const priestPreview = useMemo(
    () => (s.priestFormat === 'thermal' ? priestListThermalHtml(SAMPLE_PRIEST_ROWS(), sampleOpts(), undefined, s.thermalWidth) : ''),
    [s.priestFormat, s.thermalWidth],
  );

  const copyCmd = async () => {
    try { await navigator.clipboard.writeText(KIOSK_CMD); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };

  const fmtBtn = (on: boolean) => `text-left px-3 py-2 rounded-lg border ${on ? 'border-sacred-red bg-sacred-red/5 ring-1 ring-sacred-red' : ''}`;

  return (
    <section className="w-full max-w-xl rounded-2xl border p-6 space-y-5" style={{ borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' }}>
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 shrink-0 grid place-items-center rounded-xl bg-sacred-red text-white"><Printer size={18} /></span>
        <div>
          <p className="font-serif text-xl text-warm-cream">Print settings</p>
          <p className="text-xs text-warm-cream/50">Saved on this computer only, so each counter can use its own printer. Changes apply immediately.</p>
        </div>
      </div>

      {/* Printer */}
      <label className={labelCls}>Printer for this computer
        <input className={`${fieldCls} mt-1`} style={fieldStyle} value={s.printerName} maxLength={80}
          placeholder="e.g. Counter thermal (POS-80)" onChange={e => set({ printerName: e.target.value })} />
        <span className="mt-1 block normal-case tracking-normal text-[11px] text-warm-cream/45">
          Shown on the counter as a reminder. A web page cannot choose the printer: the browser prints to the one selected in its print window (Chrome remembers the last one), or straight to the Windows default printer in one-click mode below.
        </span>
      </label>

      {/* Slips */}
      <div className="space-y-2.5 rounded-xl border p-4" style={{ borderColor: 'var(--at-border-dim)' }}>
        <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red">Booking slips &amp; counter tickets</p>
        <div className="grid gap-2 ">
          {DEVICE_SLIP_FORMATS.map(f => (
            <button key={f.key} type="button" aria-pressed={s.slipFormat === f.key} onClick={() => set({ slipFormat: f.key })}
              className={fmtBtn(s.slipFormat === f.key)} style={s.slipFormat === f.key ? undefined : fieldStyle}>
              <span className="block text-sm font-semibold text-warm-cream">{f.label}</span>
              <span className="block text-[10.5px] text-warm-cream/50">{f.hint}</span>
            </button>
          ))}
        </div>
        {s.slipFormat === 'thermal' && (
          <>
            <ThermalWidthPicker value={s.thermalWidth} onChange={w => set({ thermalWidth: w })} />
            {slipPreview && <ThermalPreview html={slipPreview} width={s.thermalWidth} maxHeight={480} />}
          </>
        )}
        <ModeToggle value={s.slipMode} onChange={m => set({ slipMode: m })} />
        <label className="flex items-center gap-2 text-sm text-warm-cream cursor-pointer">
          <input type="checkbox" className="w-4 h-4" checked={s.autoPrintTicket} onChange={e => set({ autoPrintTicket: e.target.checked })} />
          Print the counter ticket automatically when it is generated
        </label>
        <button type="button" disabled={!!testing} onClick={() => test('slip')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs text-warm-cream disabled:opacity-50" style={fieldStyle}>
          {testing === 'slip' ? <Loader2 size={13} className="animate-spin" /> : <Printer size={13} />} Test print slip
        </button>
      </div>

      {/* Priest list */}
      <div className="space-y-2.5 rounded-xl border p-4" style={{ borderColor: 'var(--at-border-dim)' }}>
        <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-sacred-red">Priest list</p>
        <div className="grid gap-2">
          {PRIEST_FORMATS.filter(f => f.key === 'thermal').map(f => (
            <button key={f.key} type="button" aria-pressed={s.priestFormat === f.key} onClick={() => set({ priestFormat: f.key })}
              className={fmtBtn(s.priestFormat === f.key)} style={s.priestFormat === f.key ? undefined : fieldStyle}>
              <span className="block text-sm font-semibold text-warm-cream">{f.label}</span>
              <span className="block text-[10.5px] text-warm-cream/50">{f.hint}</span>
            </button>
          ))}
        </div>
        {s.priestFormat === 'thermal' && (
          <>
            <ThermalWidthPicker value={s.thermalWidth} onChange={w => set({ thermalWidth: w })} />
            <ThermalPreview html={priestPreview} width={s.thermalWidth} maxHeight={420} />
          </>
        )}
        <ModeToggle value={s.priestMode} onChange={m => set({ priestMode: m })} />
        <p className="text-[11px] text-warm-cream/50">One click adds a <b>Print today</b> button next to Priest list in Bookings: today's confirmed and visited sevas, all categories.</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className={labelCls}>Languages</span>
          {LANGS.map(l => {
            const on = s.priestLanguages.includes(l.key);
            return (
              <button key={l.key} type="button" aria-pressed={on}
                onClick={() => {
                  const next = on ? s.priestLanguages.filter(x => x !== l.key) : [...s.priestLanguages, l.key];
                  set({ priestLanguages: next.length ? next : [l.key] });
                }}
                className={`px-2.5 py-1 rounded-full border text-xs ${on ? 'bg-sacred-red border-sacred-red text-white' : 'text-warm-cream/60'}`}
                style={on ? undefined : fieldStyle}>{l.label}</button>
            );
          })}
        </div>
        <button type="button" disabled={!!testing} onClick={() => test('priest')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs text-warm-cream disabled:opacity-50" style={fieldStyle}>
          {testing === 'priest' ? <Loader2 size={13} className="animate-spin" /> : <Printer size={13} />} Test print priest list
        </button>
      </div>

      <p className="rounded-xl border p-4 text-xs text-warm-cream/70" style={{ borderColor: 'var(--at-border-dim)' }}>
        <b className="text-warm-cream">Printing from a tablet:</b> in the print window choose the receipt printer, and set <b>Paper size</b> to the roll (80 mm or 58 mm) if it is listed. If only A4 is listed, leave it on A4: the receipt is enlarged to fill the roll.
      </p>

      {/* Silent printing */}
      <details className="rounded-xl border p-4 text-xs text-warm-cream/70" style={{ borderColor: 'var(--at-border-dim)' }}>
        <summary className="cursor-pointer font-semibold text-warm-cream">Skip the print window (true one-click printing)</summary>
        <ol className="mt-3 list-decimal pl-4 space-y-1.5">
          <li>In Windows <b>Settings → Bluetooth &amp; devices → Printers</b>, set this counter's printer as the <b>default printer</b> (turn off "Let Windows manage my default printer").</li>
          <li>For a thermal printer, open its <b>Printing preferences</b> and choose the roll paper that matches the width above (80 mm or 58 mm).</li>
          <li>Close Chrome completely, then start it with this shortcut (right-click desktop → New → Shortcut, paste):</li>
        </ol>
        <div className="mt-2 flex items-start gap-2">
          <code className="flex-1 break-all rounded-lg bg-stone-100 px-2 py-1.5 text-[11px] text-stone-800">{KIOSK_CMD}</code>
          <button type="button" onClick={copyCmd} className="shrink-0 inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[11px]" style={fieldStyle}>
            {copied ? <CheckCircle2 size={12} className="text-emerald-600" /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="mt-2">Chrome then prints straight to the default printer with no print window. Open the admin page only from that shortcut on the counter computer.</p>
      </details>
    </section>
  );
}
