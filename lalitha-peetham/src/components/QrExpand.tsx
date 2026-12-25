// UPI QR thumbnail with an expand button: opens the QR full screen so a devotee can scan it
// easily from a phone held at a distance (counter tablet or kiosk). Esc / tap outside closes it.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X } from 'lucide-react';

export default function QrExpand({ src, alt, amount, payee, upiId, className = '', style }: {
  src: string;
  alt: string;
  /** Shown big above the code, e.g. "₹1,116". */
  amount?: string;
  payee?: string;
  upiId?: string;
  /** Size / border classes of the thumbnail image. */
  className?: string;
  style?: React.CSSProperties;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Expand QR code" title="Expand QR code"
        className="group relative shrink-0 rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-sacred-red/30">
        <img src={src} alt={alt} className={className} style={style} />
        <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-[11px] font-semibold text-white shadow group-hover:bg-sacred-red">
          <Maximize2 size={12} /> Expand
        </span>
      </button>
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label="UPI QR code" onClick={() => setOpen(false)}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-4 bg-black/85 p-4">
          <button type="button" onClick={() => setOpen(false)} aria-label="Close"
            className="absolute top-4 right-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow">
            <X size={18} /> Close
          </button>
          {amount && <p className="text-3xl sm:text-4xl font-bold text-white tabular-nums">{amount}</p>}
          <img src={src} alt={alt} onClick={e => e.stopPropagation()}
            className="w-[min(85vw,70vh,560px)] aspect-square rounded-2xl bg-white p-3 shadow-2xl [image-rendering:pixelated]" />
          {(payee || upiId) && (
            <div className="text-center" onClick={e => e.stopPropagation()}>
              {payee && <p className="text-lg font-semibold text-white">{payee}</p>}
              {upiId && <p className="font-mono text-sm text-white/75 break-all">{upiId}</p>}
            </div>
          )}
          <p className="text-sm text-white/60">Scan with any UPI app · tap outside to close</p>
        </div>,
        document.body,
      )}
    </>
  );
}
