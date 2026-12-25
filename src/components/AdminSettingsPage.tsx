import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import HeroSlidesEditor from './HeroSlidesEditor';
import { DEFAULT_SLIDES, HeroLayout as HeroStyle, HeroSlide } from '../lib/heroSlides';
import heroSwami from '../assets/home/hero-swami-logo.webp';

type Settings = { heroStyle: HeroStyle; heroSlides: HeroSlide[] | null };
type User = { name: string; email: string };

async function call<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method, credentials: 'same-origin',
    headers: data ? { 'content-type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(out.error ?? 'Something went wrong. Please try again.'), { status: res.status });
  return out as T;
}

const field = 'mt-1 block w-full min-h-12 rounded-lg border border-[#8A6A63] bg-white px-4 text-base text-[#2D0F0B]';
const primary = 'min-h-12 rounded-lg bg-[#A02D23] px-6 font-semibold text-white hover:bg-[#84231B] disabled:opacity-60';

const Shell = ({ children }: { children: ReactNode }) => (
  <main className="min-h-screen bg-[#FBF3E4] px-4 py-10 text-[#2D0F0B]">
    <Helmet><title>Site settings | Sri Siddheswari Peetham</title><meta name="robots" content="noindex, nofollow" /></Helmet>
    <div className="mx-auto max-w-4xl">{children}</div>
  </main>
);

/** Small picture of each homepage layout. */
const Preview = ({ kind }: { kind: HeroStyle }) => (
  <div aria-hidden="true" className="relative aspect-video overflow-hidden rounded-lg bg-neutral-950">
    <div className={`absolute inset-y-0 right-0 bg-cover bg-center ${kind === 'v1' ? 'left-0 opacity-50' : kind === 'v2' ? 'left-[42%]' : '!right-[42%] left-0'}`} style={{ backgroundImage: `url(${heroSwami})` }} />
    <div className={`absolute top-1/2 -translate-y-1/2 space-y-1.5 ${kind === 'v1' ? 'inset-x-[28%]' : kind === 'v2' ? 'left-[6%] w-[30%]' : 'right-[6%] w-[30%]'}`}>
      <div className="h-2.5 rounded bg-white" /><div className="mx-auto h-1.5 w-4/5 rounded bg-white/70" /><div className="mx-auto h-1.5 w-3/5 rounded bg-white/70" />
    </div>
    {kind === 'v3' && <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1"><i className="h-1.5 w-4 rounded-full bg-white" /><i className="h-1.5 w-1.5 rounded-full bg-white/60" /><i className="h-1.5 w-1.5 rounded-full bg-white/60" /></div>}
  </div>
);

const STYLES: { id: HeroStyle; title: string; note: string }[] = [
  { id: 'v1', title: 'V1: Centred (default)', note: 'Swami in the centre behind the text, with a dark overlay.' },
  { id: 'v2', title: 'V2: Side by side', note: 'Swami in full colour beside the text.' },
  { id: 'v3', title: 'V3: Carousel', note: 'Moving slides with your own pictures, text, colours and buttons.' },
];

export default function AdminSettingsPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [saved, setSaved] = useState<HeroStyle>('v1');
  const [choice, setChoice] = useState<HeroStyle>('v1');
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_SLIDES);
  const [savedSlides, setSavedSlides] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const loadSettings = async () => {
    const s = await call<Settings>('/settings');
    setSaved(s.heroStyle); setChoice(s.heroStyle);
    setSlides(s.heroSlides ?? DEFAULT_SLIDES); setSavedSlides(JSON.stringify(s.heroSlides));
  };
  useEffect(() => {
    call<{ user: User }>('/admin/me')
      .then(async r => { await loadSettings(); setUser(r.user); })
      .catch(() => setUser(null));
  }, []);

  /** Runs one action, showing its result or error under the forms. */
  const run = async (action: () => Promise<string | void>) => {
    setBusy(true); setMessage(null);
    try { const text = await action(); if (text) setMessage({ ok: true, text }); }
    catch (e) {
      if ((e as { status?: number }).status === 401 && user && (e as Error).message === 'Please sign in.') setUser(null);
      setMessage({ ok: false, text: (e as Error).message });
    } finally { setBusy(false); }
  };

  const signIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void run(async () => {
      const r = await call<{ user: User }>('/admin/login', 'POST', { email: f.get('email'), password: f.get('password') });
      await loadSettings(); setUser(r.user);
    });
  };
  const changePassword = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    void run(async () => {
      await call('/admin/password', 'POST', { current: f.get('current'), next: f.get('next') });
      form.reset(); return 'Password changed.';
    });
  };

  const status = <p role="status" className={`mt-4 min-h-6 font-semibold ${message?.ok ? 'text-[#1F6B3A]' : 'text-[#A02D23]'}`}>{message?.text}</p>;

  if (user === undefined) return <Shell><p>Loading…</p></Shell>;
  if (!user) return (
    <Shell>
      <form onSubmit={signIn} className="mx-auto max-w-md rounded-2xl bg-white p-6 sm:p-8">
        <h1 className="mb-6 font-serif text-3xl font-bold">Admin sign in</h1>
        <label className="mb-4 block font-semibold">Email<input name="email" type="email" autoComplete="username" required className={field} /></label>
        <label className="mb-6 block font-semibold">Password<input name="password" type="password" autoComplete="current-password" required className={field} /></label>
        <button disabled={busy} className={`${primary} w-full`}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {status}
      </form>
    </Shell>
  );

  const changed = choice !== saved || (choice === 'v3' && JSON.stringify(slides) !== savedSlides);
  return (
    <Shell>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="font-serif text-4xl font-bold">Site settings</h1><p className="mt-1">Signed in as {user.name || user.email}</p></div>
        <button disabled={busy} onClick={() => run(async () => { await call('/admin/logout', 'POST'); setUser(null); })} className="min-h-11 rounded-lg border border-[#A02D23] px-5 font-semibold text-[#A02D23]">Sign out</button>
      </header>

      <fieldset className="rounded-2xl bg-white p-6 sm:p-8">
        <legend className="float-left mb-2 font-serif text-2xl font-bold">Homepage top section</legend>
        <p className="clear-both mb-5">Choose how the top of the homepage looks. On phones, the picture is always above the text.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {STYLES.map(s => (
            <label key={s.id} className={`cursor-pointer rounded-xl border-2 p-3 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-[#A02D23] ${choice === s.id ? 'border-[#A02D23] bg-[#FBF3E4]' : 'border-[#D9C6BE]'}`}>
              <Preview kind={s.id} />
              <span className="mt-3 flex items-center gap-2 font-semibold">
                <input type="radio" name="hero" checked={choice === s.id} onChange={() => { setChoice(s.id); setMessage(null); }} className="h-5 w-5 accent-[#A02D23]" />{s.title}
              </span>
              <span className="mt-1 block text-sm">{s.note}</span>
            </label>
          ))}
        </div>
        {choice === 'v3' && <HeroSlidesEditor slides={slides} onChange={s => { setSlides(s); setMessage(null); }} />}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button disabled={busy || !changed} className={primary}
            onClick={() => run(async () => { 
              const r = await call<Settings>('/admin/settings', 'PATCH', choice === 'v3' ? { heroStyle: choice, heroSlides: slides } : { heroStyle: choice });
              setSaved(r.heroStyle); setSavedSlides(JSON.stringify(r.heroSlides)); if (r.heroSlides) setSlides(r.heroSlides);
              return 'Saved. The homepage now uses this layout.';
            })}>Save</button>
          {changed && <span>You have unsaved changes.</span>}
          <a href="/" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">Open homepage</a>
        </div>
      </fieldset>
      {status}

      <form onSubmit={changePassword} className="mt-6 rounded-2xl bg-white p-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl font-bold">Change password</h2>
        <input type="hidden" name="username" autoComplete="username" value={user.email} readOnly />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="font-semibold">Current password<input name="current" type="password" autoComplete="current-password" required className={field} /></label>
          <label className="font-semibold">New password (12 characters or more)<input name="next" type="password" autoComplete="new-password" minLength={12} required className={field} /></label>
        </div>
        <button disabled={busy} className={`${primary} mt-5`}>Change password</button>
      </form>
    </Shell>
  );
}
