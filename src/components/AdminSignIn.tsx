import { FormEvent, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Grid3x3, KeyRound, LoaderCircle } from 'lucide-react';
import logo from '../assets/shared/logo1.webp';
import { Field, fieldClass, PasswordField, PinField, primaryButton, quietButton } from './AdminFields';
import { remember, remembered } from '../lib/adminApi';

type Details = { email: string; password: string } | { email: string; pin: string };

/** Dark Admin Portal sign-in. Opens with the PIN when the last person on this device has one. */
export default function AdminSignIn({ onSubmit, busy, error, onClearError }: { onSubmit: (d: Details) => Promise<void>; busy: boolean; error?: string; onClearError: () => void }) {
  const [last, setLast] = useState(remembered);
  const [byPin, setByPin] = useState(!!last?.pin);
  const [email, setEmail] = useState(last?.email ?? '');
  const [pin, setPin] = useState('');
  const known = byPin && last?.pin ? last : null;

  const sendPin = async (value: string) => { await onSubmit({ email, pin: value }); setPin(''); };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (byPin) { if (pin.length === 6) void sendPin(pin); }
    else void onSubmit({ email, password: String(new FormData(e.currentTarget).get('password')) });
  };
  const change = (toPin: boolean) => { setByPin(toPin); setPin(''); onClearError(); };
  const forget = () => { remember(null); setLast(null); setEmail(''); change(false); };

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-4 py-8 text-warm-cream"
      style={{ background: 'radial-gradient(circle at 50% 45%, rgba(160,45,35,0.22), transparent 420px), linear-gradient(135deg, #0d0806 0%, #1a0d08 40%, #0a0505 100%)' }}>
      <Helmet><title>Admin Portal | Sri Siddheswari Peetham</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <img src={logo} alt="" width={88} height={88} className="h-22 w-22 object-contain" />
      <h1 className="mt-4 text-center font-serif text-3xl">Sri Siddheswari Peetham</h1>
      <p className="mt-1 font-ui text-sm font-medium text-spiritual-gold">Admin Portal</p>

      <form onSubmit={submit} aria-busy={busy} className="mt-7 w-full max-w-sm rounded-2xl border border-sacred-red/50 bg-[#140c08]/90 p-6 sm:p-8">
        {known ? (
          <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sacred-red text-lg font-bold">{(known.name || known.email)[0].toUpperCase()}</span>
            <span className="min-w-0"><b className="block truncate">{known.name || 'Welcome back'}</b><span className="block truncate text-sm text-warm-cream/75">{known.email}</span></span>
          </div>
        ) : (
          <div className="mb-5"><Field label="Email">{id => <input id={id} type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className={fieldClass} />}</Field></div>
        )}
        {byPin
          ? <PinField key="pin" label="6-digit PIN" value={pin} onChange={setPin} autoFocus={!!known} disabled={busy}
              onComplete={v => { if (email.includes('@')) void sendPin(v); }} />
          : <PasswordField key="password" label="Password" name="password" autoComplete="current-password" required />}
        <div role="alert">
          {error && <p className="mt-4 rounded-lg border border-[#f87171]/40 bg-[#7f1d1d]/40 px-4 py-3 text-[#fecaca]">{error}</p>}
        </div>
        <button disabled={busy || (byPin && pin.length < 6)} className={`${primaryButton} mt-6 w-full`}>
          {busy && <LoaderCircle size={20} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}{busy ? 'Signing in…' : 'Sign in'}
        </button>
        <button type="button" disabled={busy} onClick={() => change(!byPin)} className={`${quietButton} mt-3 w-full`}>
          {byPin ? <><KeyRound size={18} aria-hidden="true" />Use password instead</> : <><Grid3x3 size={18} aria-hidden="true" />Use PIN instead</>}
        </button>
        <p className="mt-5 text-sm leading-relaxed text-warm-cream/75">
          {byPin ? 'Forgot your PIN? Sign in with your password, then set a new PIN in Settings.' : 'Forgot your password? Ask a super admin to set a new one.'}
        </p>
        {known && <button type="button" onClick={forget} className="mt-1 min-h-11 text-sm font-semibold underline underline-offset-4">Use another account</button>}
      </form>
      <a href="/" className="mt-5 inline-flex min-h-11 items-center gap-2 text-warm-cream/80 underline-offset-4 hover:text-warm-cream hover:underline"><ArrowLeft size={18} aria-hidden="true" />Back to website</a>
    </main>
  );
}
