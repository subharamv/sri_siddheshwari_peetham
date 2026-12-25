import { FormEvent, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, Lock, Mail } from 'lucide-react';
import logo from '../assets/shared/logo1.webp';

const input = 'block w-full min-h-12 rounded-lg border border-warm-cream/30 bg-warm-cream/5 pl-11 text-base text-warm-cream placeholder:text-warm-cream/50 focus:border-spiritual-gold focus:outline-2 focus:outline-spiritual-gold';

/** Dark Admin Portal sign-in screen. */
export default function AdminSignIn({ onSubmit, busy, error }: { onSubmit: (e: FormEvent<HTMLFormElement>) => void; busy: boolean; error?: string }) {
  const [show, setShow] = useState(false);
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-4 py-8 text-warm-cream"
      style={{ background: 'radial-gradient(circle at 50% 45%, rgba(160,45,35,0.22), transparent 420px), linear-gradient(135deg, #0d0806 0%, #1a0d08 40%, #0a0505 100%)' }}>
      <Helmet><title>Admin Portal | Sri Siddheswari Peetham</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <img src={logo} alt="" width={88} height={88} className="h-22 w-22 object-contain" />
      <h1 className="mt-4 text-center font-serif text-3xl">Sri Siddheswari Peetham</h1>
      <p className="mt-1 font-ui text-sm font-medium text-spiritual-gold">Admin Portal</p>

      <form onSubmit={onSubmit} aria-busy={busy} className="mt-7 w-full max-w-sm rounded-2xl border border-sacred-red/50 bg-[#140c08]/90 p-6 sm:p-8">
        <label htmlFor="admin-email" className="mb-1.5 block font-semibold">Email</label>
        <div className="relative">
          <Mail size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-cream/60" />
          <input id="admin-email" name="email" type="email" autoComplete="username" required className={`${input} pr-4`} />
        </div>
        <label htmlFor="admin-password" className="mb-1.5 mt-5 block font-semibold">Password</label>
        <div className="relative">
          <Lock size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-cream/60" />
          <input id="admin-password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required aria-describedby="admin-error" className={`${input} pr-13`} />
          <button type="button" onClick={() => setShow(v => !v)} aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-warm-cream/70 hover:text-warm-cream focus-visible:outline-2 focus-visible:outline-spiritual-gold">
            {show ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        </div>
        <div id="admin-error" role="alert">
          {error && <p className="mt-4 rounded-lg border border-[#f87171]/40 bg-[#7f1d1d]/40 px-4 py-3 text-[#fecaca]">{error}</p>}
        </div>
        <button disabled={busy} className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-sacred-red px-6 font-semibold text-white transition-colors hover:bg-[#B8382D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spiritual-gold disabled:opacity-70">
          {busy && <LoaderCircle size={20} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}{busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="mt-5 text-sm leading-relaxed text-warm-cream/70">Forgot your password? Ask the person who manages this website to reset it.</p>
      </form>
      <a href="/" className="mt-5 inline-flex min-h-11 items-center gap-2 text-warm-cream/80 underline-offset-4 hover:text-warm-cream hover:underline"><ArrowLeft size={18} aria-hidden="true" />Back to website</a>
    </main>
  );
}
