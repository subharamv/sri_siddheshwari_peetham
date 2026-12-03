import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'motion/react';
import { ChevronRight, Handshake, HeartHandshake, Home, Lock, Sparkles } from 'lucide-react';
import SiteHeaderV2 from '../components/SiteHeaderV2';
import { SiteFooter } from './HomePage';
import cloveLogo from '../assets/team/clove-technologies.webp';
import vitalLogo from '../assets/team/vital-infraa.webp';
import siddharthImg from '../assets/team/siddharth-kamasani.webp';
import yuvaImg from '../assets/team/yuva-subharam.webp';
import prasadImg from '../assets/team/prasad-kanakamedala.webp';

// ── Edit this block to update the page. ──
const COMPANY = {
  name: 'Clove Technologies Private Limited',
  url: 'https://www.clovetech.com',
  about: 'Clove Technologies is a BIM, MEP and GeoBIM services company based in Hyderabad.',
};

type Person = { name: string; role: string; org: string; blurb: string; img: string; pos?: string; plain?: boolean; logo?: string; logoAlt?: string };

const LEAD: Person = {
  name: 'Siddharth Kamasani',
  role: 'Project Lead',
  org: 'Head of Operations, Clove Technologies',
  blurb: 'Leads this contribution on behalf of Clove Technologies, a BIM, MEP and GeoBIM services company based in Hyderabad.',
  img: siddharthImg,
  pos: 'object-[50%_45%]',
  logo: cloveLogo,
  logoAlt: 'Clove Technologies',
};
const DEVELOPER: Person = {
  name: 'Yuva Subharam Vasamsetti',
  role: 'Developer',
  org: 'Clove Technologies',
  blurb: 'Designed and developed the Sri Lalitha Peetam website and its booking and admin systems.',
  img: yuvaImg,
  pos: 'object-top',
  plain: true,
  logo: cloveLogo,
  logoAlt: 'Clove Technologies',
};
const SPONSOR: Person = {
  name: 'Prasad Kanakamedala',
  role: 'Sponsor',
  org: 'Managing Director, VITAL Infraa Private Limited',
  blurb: 'VITAL Infraa is an energy and infrastructure company in India, based in Hyderabad.',
  img: prasadImg,
  pos: 'object-[50%_12%]',
  logo: vitalLogo,
  logoAlt: 'VITAL Infraa',
};

const BUILT = [
  'Online seva booking with UPI payment and downloadable QR slips',
  'Counter tickets for the temple office: card, cash and UPI',
  'Admin console with roles, seva and slot management, reports and QR check-in',
  'Devotee-facing display screen for the counter',
  'Telugu and English with a built-in language switcher',
  'Devotional experience: mantra strip, Sri Chakra header, temple music',
];

/** Both partner logos sit in identical tiles so they always read at the same size. */
function LogoTile({ src, alt, size = 'lg' }: { src: string; alt: string; size?: 'lg' | 'sm' }) {
  return (
    <span className={`inline-grid place-items-center overflow-hidden rounded-2xl bg-white border border-stone-200 shadow-sm ${size === 'lg' ? 'w-40 h-20 sm:w-52 sm:h-24' : 'w-28 h-14'}`}>
      <img src={src} alt={alt} className={`w-full h-full object-contain ${size === 'lg' ? 'p-4' : 'p-2.5'}`} />
    </span>
  );
}

function PersonCard({ p, featured = false, delay = 0 }: { p: Person; featured?: boolean; delay?: number }) {
  return (
    <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55, delay }}
      className={`relative overflow-hidden rounded-3xl bg-white border shadow-[0_14px_40px_-22px_rgba(120,53,15,0.45)] ${featured ? 'border-spiritual-gold/60' : 'border-stone-200/80'}`}>
      <div className={`relative aspect-[4/4.3] overflow-hidden ${p.plain ? 'bg-white' : 'bg-stone-100'}`}>
        <img src={p.img} alt={p.name} loading="lazy"
          className={`w-full h-full ${p.plain ? 'object-contain object-bottom pt-4' : `object-cover ${p.pos ?? 'object-top'}`}`} />
        <span className="absolute top-3 left-3 rounded-full bg-gradient-to-b from-[#b8342a] to-[#8a1f17] text-white border border-spiritual-gold/70 px-3 py-1 font-ui text-[10px] font-semibold tracking-[0.18em] uppercase shadow-md">{p.role}</span>
      </div>
      <div className="p-5 sm:p-6">
        <h3 className="font-serif text-2xl font-bold leading-tight">{p.name}</h3>
        <p className="mt-1 font-ui text-[11px] font-semibold tracking-[0.1em] text-sacred-red">{p.org}</p>
        <p className="mt-3 text-sm text-stone-600 leading-relaxed">{p.blurb}</p>
        {p.logo && <div className="mt-4"><LogoTile src={p.logo} alt={p.logoAlt ?? ''} size="sm" /></div>}
      </div>
    </motion.article>
  );
}

// Temporary soft lock: the page asks for a PIN before showing the details.
// It only hides the page from casual visitors (the PIN ships in the site code), so keep nothing secret here.
const PAGE_PIN = '2025';
const UNLOCK_KEY = 'lp-dev-unlocked';

function PinGate({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === PAGE_PIN) {
      try { sessionStorage.setItem(UNLOCK_KEY, '1'); } catch { /* storage blocked */ }
      onUnlock();
    } else { setWrong(true); setPin(''); }
  };
  return (
    <div className="bg-cream text-ink min-h-screen">
      <SiteHeaderV2 />
      <Helmet><title>Locked · Sri Lalitha Peetam</title><meta name="robots" content="noindex" /></Helmet>
      <main className="min-h-screen grid place-items-center px-4 pt-32 pb-16">
        <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white border border-stone-200 p-8 text-center shadow-[0_18px_40px_-20px_rgba(120,53,15,0.35)]">
          <span className="mx-auto grid w-14 h-14 place-items-center rounded-2xl bg-sacred-red text-white"><Lock size={24} /></span>
          <h1 className="mt-4 font-serif text-2xl font-bold">This page is locked</h1>
          <p className="mt-1 text-sm text-stone-500">Enter the PIN to view the details.</p>
          <input autoFocus inputMode="numeric" type="password" maxLength={8} value={pin} aria-label="PIN"
            onChange={e => { setPin(e.target.value.replace(/\D/g, '')); setWrong(false); }}
            className={`mt-5 w-full rounded-xl border px-4 py-3 text-center text-2xl tracking-[0.5em] font-semibold focus:outline-none focus:ring-4 ${wrong ? 'border-red-400 focus:ring-red-100' : 'border-stone-300 focus:border-sacred-red/60 focus:ring-sacred-red/10'}`} />
          {wrong && <p role="alert" className="mt-2 text-xs text-red-600">Wrong PIN. Please try again.</p>}
          <button type="submit" disabled={!pin}
            className="mt-5 w-full rounded-full bg-gradient-to-b from-[#b8342a] to-[#8a1f17] py-3 font-ui text-[12px] font-semibold tracking-[0.16em] uppercase text-white disabled:opacity-40">
            Unlock
          </button>
        </form>
      </main>
    </div>
  );
}

export default function DeveloperPage() {
  const [unlocked, setUnlocked] = useState(() => { try { return sessionStorage.getItem(UNLOCK_KEY) === '1'; } catch { return false; } });
  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />;
  return (
    <div className="bg-cream text-ink min-h-screen">
      <SiteHeaderV2 />
      <Helmet>
        <title>CSR — Clove Technologies × Sri Lalitha Peetam</title>
        <meta name="description" content="Sri Lalitha Peetam's website is a CSR contribution by Clove Technologies." />
        <meta name="robots" content="noindex" />
      </Helmet>

      {/* Hero */}
      <section className="relative overflow-hidden pt-36 md:pt-40 pb-12 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.28),transparent_60%)]">
        <div className="max-w-5xl mx-auto px-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-ui text-[11px] tracking-wide text-stone-500">
            <a href="/" className="inline-flex items-center gap-1 hover:text-sacred-red"><Home size={12} /> Home</a>
            <ChevronRight size={12} /><span className="text-sacred-red font-semibold">CSR</span>
          </nav>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="mt-8 rounded-[32px] bg-white border border-spiritual-gold/40 shadow-[0_20px_50px_-24px_rgba(120,53,15,0.4)] p-8 sm:p-12 text-center">
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <a href={COMPANY.url} target="_blank" rel="noopener noreferrer" aria-label={COMPANY.name}>
                <LogoTile src={cloveLogo} alt="Clove Technologies" />
              </a>
              <span aria-hidden className="font-serif text-3xl text-spiritual-gold">×</span>
              <LogoTile src={vitalLogo} alt="VITAL Infraa" />
            </div>
            <p className="mt-7 inline-flex items-center gap-2 rounded-full bg-sacred-red/8 text-sacred-red px-3.5 py-1.5 font-ui text-[10px] font-semibold tracking-[0.25em] uppercase">
              <HeartHandshake size={14} /> Corporate Social Responsibility
            </p>
            <h1 className="mt-4 font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">A CSR contribution to Sri Lalitha Peetam</h1>
            <p className="mt-4 text-stone-600 leading-relaxed max-w-2xl mx-auto">
              This website, with its online seva booking, temple counter and admin systems, was developed by {COMPANY.name} as a
              CSR contribution to the Peetam, with VITAL Infraa Private Limited as sponsor. {COMPANY.about}
            </p>
          </motion.div>
        </div>
      </section>

      {/* People */}
      <main className="max-w-6xl mx-auto px-4 pb-20">
        <p className="font-ui text-[10px] font-semibold tracking-[0.3em] uppercase text-[#8a6d12] mb-4 flex items-center gap-2"><Handshake size={14} /> The team behind it</p>
        <div className="grid gap-5 md:grid-cols-3">
          <PersonCard p={LEAD} featured />
          <PersonCard p={SPONSOR} delay={0.05} />
          <PersonCard p={DEVELOPER} delay={0.1} />
        </div>

        <section className="mt-10 rounded-3xl bg-white border border-stone-200/80 p-7 sm:p-8 shadow-[0_8px_24px_-14px_rgba(120,53,15,0.2)]">
          <h2 className="font-serif text-2xl font-bold flex items-center gap-2"><Sparkles size={18} className="text-spiritual-gold" /> Built for Sri Lalitha Peetam</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {BUILT.map(b => (
              <li key={b} className="flex items-start gap-3 text-sm text-stone-700 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sacred-red shrink-0" />{b}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
