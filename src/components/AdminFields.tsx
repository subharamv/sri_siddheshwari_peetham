import { InputHTMLAttributes, ReactNode, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Form pieces shared by the admin sign-in and Settings. Colours follow the dashboard's dark or light theme.
export const fieldClass = 'block w-full min-h-12 rounded-lg border border-warm-cream/30 bg-warm-cream/5 px-4 text-base text-warm-cream focus:border-spiritual-gold focus:outline-2 focus:outline-spiritual-gold';
export const primaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#A02D23] px-6 font-semibold text-white transition-colors hover:bg-[#B8382D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spiritual-gold disabled:opacity-70';
export const quietButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-warm-cream/30 px-4 font-semibold text-warm-cream transition-colors hover:bg-warm-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spiritual-gold disabled:opacity-70';
export const panelClass = 'rounded-2xl border border-warm-cream/15 bg-warm-cream/[0.04] p-5 text-warm-cream sm:p-7';

export type Message = { ok: boolean; text: string } | null;
export const Status = ({ message }: { message: Message }) => (
  <div role="status">{message && <p className={`mt-4 rounded-lg border px-4 py-3 font-semibold ${message.ok ? 'border-[var(--at-ok)] text-[var(--at-ok)]' : 'border-[var(--at-bad)] text-[var(--at-bad)]'}`}>{message.text}</p>}</div>
);

const ShowButton = ({ show, what, onClick }: { show: boolean; what: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} aria-label={`${show ? 'Hide' : 'Show'} ${what}`}
    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-warm-cream/80 hover:text-warm-cream focus-visible:outline-2 focus-visible:outline-spiritual-gold">
    {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}{show ? 'Hide' : 'Show'}
  </button>
);

export const Field = ({ label, hint, children }: { label: string; hint?: string; children: (id: string, hintId?: string) => ReactNode }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {children(id, hint ? `${id}-hint` : undefined)}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-warm-cream/75">{hint}</p>}
    </div>
  );
};

/** Password box with a Show / Hide button. */
export function PasswordField({ label, hint, ...input }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} hint={hint}>{(id, hintId) => (
      <div className="relative">
        <input id={id} aria-describedby={hintId} {...input} type={show ? 'text' : 'password'} className={`${fieldClass} !pr-24`} />
        <span className="absolute inset-y-0 right-0.5 flex items-center"><ShowButton show={show} what={label.toLowerCase()} onClick={() => setShow(v => !v)} /></span>
      </div>
    )}</Field>
  );
}

/** Six boxes for a PIN. One real input lies over them, so typing, pasting and screen readers work normally. */
export function PinField({ label, hint, value, onChange, onComplete, autoFocus, disabled }: {
  label: string; hint?: string; value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; autoFocus?: boolean; disabled?: boolean;
}) {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);
  const id = useId();
  return (
    <div>
      <div className="flex min-h-11 items-center justify-between">
        <label htmlFor={id} className="font-semibold">{label}</label>
        <ShowButton show={show} what="PIN" onClick={() => setShow(v => !v)} />
      </div>
      <div className="relative">
        <input id={id} value={value} disabled={disabled} autoFocus={autoFocus} inputMode="numeric" autoComplete="off" aria-describedby={hint ? `${id}-hint` : undefined}
          type={show ? 'text' : 'password'} data-1p-ignore data-lpignore="true"
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); onChange(v); if (v.length === 6 && value.length < 6) onComplete?.(v); }}
          className="absolute inset-0 z-10 h-full w-full cursor-text text-base opacity-0" />
        <div aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={`flex h-13 items-center justify-center rounded-lg border bg-warm-cream/5 text-2xl font-semibold text-warm-cream ${focused && i === Math.min(value.length, 5) ? 'border-spiritual-gold outline-2 outline-spiritual-gold' : 'border-warm-cream/30'}`}>
              {value[i] ? (show ? value[i] : '•') : ''}
            </span>
          ))}
        </div>
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-warm-cream/75">{hint}</p>}
    </div>
  );
}
