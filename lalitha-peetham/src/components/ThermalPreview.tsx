// Actual-size preview of a thermal receipt (desktop only), opened from a button so it doesn't
// take up room in the form. The printable HTML is shown in an iframe exactly as wide as the roll
// (CSS mm = real mm at 100% zoom), on a grey "counter" backdrop inside a popup.
import { useEffect, useRef, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { THERMAL_WIDTHS, type ThermalWidth } from '../printSettings';

/** 2-inch / 3-inch roll choice, shown whenever a thermal format is selected. */
export function ThermalWidthPicker({ value, onChange }: { value: ThermalWidth; onChange: (w: ThermalWidth) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-ui tracking-widest uppercase text-warm-cream/60">Thermal printer width</p>
      <div className="grid grid-cols-2 gap-2">
        {THERMAL_WIDTHS.map(w => {
          const on = value === w.key;
          return (
            <button key={w.key} type="button" aria-pressed={on} onClick={() => onChange(w.key)}
              className={`text-left px-3 py-2 rounded-lg border ${on ? 'border-sacred-red bg-sacred-red/5 ring-1 ring-sacred-red' : ''}`}
              style={on ? undefined : { borderColor: 'var(--at-border-input)' }}>
              <span className="block text-sm font-semibold text-warm-cream">{w.label}{w.key === 80 && <span className="ml-1.5 text-[10px] font-normal text-warm-cream/50">default</span>}</span>
              <span className="block text-[10.5px] text-warm-cream/50">{w.hint}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The receipt itself: an iframe sized to the roll width and fitted to the receipt's length. */
function ReceiptFrame({ html, width }: { html: string; width: ThermalWidth }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(300);

  // Fit the frame to the receipt's length once it (and its fonts / QR image) has laid out.
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let timers: number[] = [];
    const measure = () => {
      const doc = frame.contentDocument;
      if (doc?.body) setHeight(Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight));
    };
    const onLoad = () => {
      measure();
      timers = [300, 1000, 2000].map(t => window.setTimeout(measure, t));
    };
    frame.addEventListener('load', onLoad);
    return () => { frame.removeEventListener('load', onLoad); timers.forEach(clearTimeout); };
  }, [html]);

  return (
    <div className="mx-auto bg-white shadow-md" style={{ width: `${width}mm` }}>
      <iframe ref={ref} title="Thermal print preview" srcDoc={html} scrolling="no"
        className="block border-0 pointer-events-none" style={{ width: `${width}mm`, height }} />
    </div>
  );
}

export default function ThermalPreview({ html, width, note }: {
  html: string;
  width: ThermalWidth;
  /** Kept for existing callers; the popup sizes itself to the window. */
  maxHeight?: number;
  note?: string;
}) {
  const [open, setOpen] = useState(false);
  const size = `${width === 58 ? '2' : '3'} inch roll (${width} mm)`;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  return (
    <div className="hidden md:block">
      <button type="button" onClick={() => setOpen(true)} disabled={!html}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-ui tracking-widest uppercase text-warm-cream hover:border-spiritual-gold/50 disabled:opacity-40"
        style={{ borderColor: 'var(--at-border-input)' }}>
        <Eye size={14} /> Preview receipt
      </button>
      <p className="mt-1 text-[10.5px] text-warm-cream/50">{size}, actual size</p>
      {note && <p className="mt-1 text-[11px] text-warm-cream/50">{note}</p>}

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Thermal receipt preview" onClick={() => setOpen(false)}
          className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4">
          <div onClick={e => e.stopPropagation()} className="relative flex max-h-[90vh] flex-col rounded-2xl shadow-2xl"
            style={{ background: 'var(--at-bg)' }}>
            <div className="flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: 'var(--at-border-dim)' }}>
              <Eye size={15} className="text-sacred-red" />
              <p className="text-[11px] font-ui tracking-widest uppercase text-warm-cream/70">Preview · {size}, actual size</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close preview"
                className="ml-auto p-1.5 rounded-lg text-warm-cream/50 hover:text-warm-cream"><X size={18} /></button>
            </div>
            <div className="overflow-auto bg-stone-200/70 p-6 rounded-b-2xl">
              <ReceiptFrame html={html} width={width} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
