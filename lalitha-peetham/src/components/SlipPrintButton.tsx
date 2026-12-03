// "Print slip" button used everywhere a booking slip can be printed.
//   useDeviceSettings (admin pages): follows Admin → Account → Print settings. In "one click"
//     mode it prints straight away in the default format; the small arrow still opens the menu.
//   Otherwise (devotee pages): always shows the A4 / A5 / thermal menu.
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Loader2, Printer } from 'lucide-react';
import type { SlipData } from '../slip';
import { printSlip } from '../slipPrint';
import { DEVICE_SLIP_FORMATS, SLIP_FORMATS, thermalLabel, usePrintSettings, type SlipFormat } from '../printSettings';

export default function SlipPrintButton({
  slip, useDeviceSettings = false, label = 'Print slip', className = '', menuAlign = 'left', compact = false,
}: {
  slip: SlipData | (() => SlipData);
  useDeviceSettings?: boolean;
  label?: string;
  className?: string;
  menuAlign?: 'left' | 'right';
  /** Icon-only button (table rows). */
  compact?: boolean;
}) {
  const settings = usePrintSettings();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const oneClick = useDeviceSettings && settings.slipMode === 'auto';

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  const go = async (f: SlipFormat) => {
    setOpen(false);
    setBusy(true);
    setError('');
    try {
      await printSlip(typeof slip === 'function' ? slip() : slip, f);
    } catch {
      setError('Could not prepare the slip. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const fmtLabel = (f: SlipFormat) => (f === 'thermal' ? thermalLabel(settings.thermalWidth) : SLIP_FORMATS.find(x => x.key === f)?.label ?? '');
  const defaultLabel = fmtLabel(settings.slipFormat);
  const Icon = busy ? <Loader2 size={15} className="animate-spin" /> : <Printer size={15} />;

  return (
    <div ref={ref} className="relative inline-flex flex-col items-center">
      <div className="inline-flex">
        <button type="button" disabled={busy}
          onClick={() => (oneClick ? go(settings.slipFormat) : setOpen(o => !o))}
          title={oneClick ? `Print (${defaultLabel})` : label} aria-label={compact ? label : undefined}
          aria-haspopup={oneClick ? undefined : 'menu'} aria-expanded={oneClick ? undefined : open}
          className={`${className} ${oneClick ? 'rounded-r-none' : ''}`}>
          {Icon}{!compact && <span>{label}{oneClick ? ` · ${defaultLabel}` : ''}</span>}
          {!compact && !oneClick && <ChevronDown size={13} className="opacity-70" />}
        </button>
        {oneClick && (
          <button type="button" aria-label="Choose print format" aria-haspopup="menu" aria-expanded={open} disabled={busy}
            onClick={() => setOpen(o => !o)} className={`${className} rounded-l-none border-l border-l-white/30 !px-2`}>
            <ChevronDown size={13} />
          </button>
        )}
      </div>
      {open && (
        <div role="menu" className={`absolute top-full z-50 mt-1 w-60 rounded-xl border bg-white p-1 text-left shadow-xl ${menuAlign === 'right' ? 'right-0' : 'left-0'}`}
          style={{ borderColor: 'var(--at-border-dim, #e7e5e4)' }}>
          {(useDeviceSettings ? DEVICE_SLIP_FORMATS : SLIP_FORMATS).map(f => (
            <button key={f.key} type="button" role="menuitem" onClick={() => go(f.key)}
              className="w-full rounded-lg px-3 py-2 text-left hover:bg-stone-100">
              <span className="block text-sm font-semibold text-stone-800">
                {fmtLabel(f.key)}{useDeviceSettings && f.key === settings.slipFormat ? <span className="ml-1.5 text-[10px] font-normal text-emerald-700">default</span> : null}
              </span>
              <span className="block text-[11px] text-stone-500">{f.hint}</span>
            </button>
          ))}
        </div>
      )}
      {error && <p role="alert" className="mt-1 text-[11px] text-red-700">{error}</p>}
    </div>
  );
}
