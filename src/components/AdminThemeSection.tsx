import { FormEvent, useEffect, useState } from 'react';
import HeroSlidesEditor from './HeroSlidesEditor';
import { AdminProfile, call } from '../lib/adminApi';
import { DEFAULT_SLIDES, HeroLayout as HeroStyle, HeroSlide } from '../lib/heroSlides';
import heroSwami from '../assets/home/hero-swami-logo.webp';

type Settings = { heroStyle: HeroStyle; heroSlides: HeroSlide[] | null };
type Message = { ok: boolean; text: string } | null;

const field = 'mt-1 block w-full min-h-12 rounded-lg border border-[#8A6A63] bg-white px-4 text-base text-[#2D0F0B]';
const primary = 'min-h-12 rounded-lg bg-[#A02D23] px-6 font-semibold text-white hover:bg-[#84231B] disabled:opacity-60';
const panel = 'rounded-2xl bg-[#FDFBF7] p-5 text-[#2D0F0B] sm:p-8';
const Status = ({ message }: { message: Message }) => <p role="status" className={`mt-4 min-h-6 font-semibold ${message?.ok ? 'text-[#1F6B3A]' : 'text-[#A02D23]'}`}>{message?.text}</p>;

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

/** Homepage layout (V1, V2, V3) and the carousel slides. */
export default function AdminThemeSection() {
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<HeroStyle>('v1');
  const [choice, setChoice] = useState<HeroStyle>('v1');
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_SLIDES);
  const [savedSlides, setSavedSlides] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    call<Settings>('/settings').then(s => {
      setSaved(s.heroStyle); setChoice(s.heroStyle);
      setSlides(s.heroSlides ?? DEFAULT_SLIDES); setSavedSlides(JSON.stringify(s.heroSlides));
      setReady(true);
    }).catch(e => setMessage({ ok: false, text: e.message }));
  }, []);

  const save = async () => {
    setBusy(true); setMessage(null);
    try {
      const r = await call<Settings>('/admin/settings', 'PATCH', choice === 'v3' ? { heroStyle: choice, heroSlides: slides } : { heroStyle: choice });
      setSaved(r.heroStyle); setSavedSlides(JSON.stringify(r.heroSlides)); if (r.heroSlides) setSlides(r.heroSlides);
      setMessage({ ok: true, text: 'Saved. The homepage now uses this layout.' });
    } catch (e) { setMessage({ ok: false, text: (e as Error).message }); } finally { setBusy(false); }
  };
  const changed = choice !== saved || (choice === 'v3' && JSON.stringify(slides) !== savedSlides);

  return (
    <div className="max-w-5xl space-y-6">
      <h2 className="font-serif text-2xl font-bold text-warm-cream">Homepage theme</h2>
      <div className={panel}>
        <p className="mb-5">Choose how the top of the homepage looks. On phones, the picture is always above the text.</p>
        {ready && <>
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
            onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
          {changed && <span>You have unsaved changes.</span>}
          <a href="/" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">Open homepage</a>
        </div>
        </>}
        <Status message={message} />
      </div>
    </div>
  );
}

export function AdminPasswordSection({ profile }: { profile: AdminProfile }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    setBusy(true); setMessage(null);
    try {
      await call('/admin/password', 'POST', { current: f.get('current'), next: f.get('next') });
      form.reset(); setMessage({ ok: true, text: 'Password changed.' });
    } catch (err) { setMessage({ ok: false, text: (err as Error).message }); } finally { setBusy(false); }
  };
  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="font-serif text-2xl font-bold text-warm-cream">Change password</h2>
      <form onSubmit={submit} className={panel}>
        <input type="hidden" name="username" autoComplete="username" value={profile.email} readOnly />
        <label className="mb-4 block font-semibold">Current password<input name="current" type="password" autoComplete="current-password" required className={field} /></label>
        <label className="block font-semibold">New password (12 characters or more)<input name="next" type="password" autoComplete="new-password" minLength={12} required className={field} /></label>
        <button disabled={busy} className={`${primary} mt-5`}>{busy ? 'Saving…' : 'Change password'}</button>
        <Status message={message} />
      </form>
    </div>
  );
}
