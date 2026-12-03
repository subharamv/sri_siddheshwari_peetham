import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Helmet,
} from 'react-helmet-async';
import {
  motion,
  AnimatePresence,
} from 'motion/react';
import {
  Clock,
  CalendarDays,
  Sparkles,
  Flame,
  Flower2,
  Landmark,
  Newspaper,
  ChevronLeft,
  ChevronRight,
  Plus,
  Phone,
  Download,
  Globe,
  ArrowRight,
  Sun,
  Moon,
  MapPin,
  View,
} from 'lucide-react';
import QRCode from 'qrcode';
import {
  api,
} from '../api';
import {
  MAP_DIRECTIONS_URL,
  MAP_EMBED_URL,
  TEMPLE_ADDRESS,
  TEMPLE,
  TEMPLE_NEWS,
  UPCOMING_EVENTS,
  DEITIES,
  SHRINES,
  DEFAULT_SEVAS,
  type LalithaSeva,
} from '../data';
import ammavaruImg from '../assets/header-logo.webp';

import SlipPrintButton from '../components/SlipPrintButton';
import TitlePicker from '../components/TitlePicker';
import SavedDevoteeEditor from '../components/SavedDevoteeEditor';

import Phrase from '../components/Phrase';
import {
  smoothScrollTo,
} from '../smoothScroll';

import FeatureCarousel from '../components/FeatureCarousel';
import MultiDateCalendar from '../components/MultiDateCalendar';
import PeriodPicker from '../components/PeriodPicker';
import SlotPicker from '../components/SlotPicker';

import {
  HERO_SLIDES,
  DEITY_IMAGES,
  GALLERY_TOP,
  GALLERY_BOTTOM,
  type Pic,
} from '../media';

import SiteHeaderV2 from '../components/SiteHeaderV2';


import SevaQuickCards from '../components/SevaQuickCards';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fades + lifts its children in the first time they scroll into view. */
function Reveal({ children, delay = 0, className = '', y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

const scrollToId = (id: string) => smoothScrollTo(id);

// ─────────────────────────────────────────────────────────────────────────────
// Header / footer
// ─────────────────────────────────────────────────────────────────────────────
export function SiteFooter() {
  return (
    <footer className="bg-[#2a1410] text-white/80">
      <div className="max-w-7xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <img src={ammavaruImg} alt="" className="w-11 h-11 rounded-full object-cover object-[50%_35%] ring-2 ring-spiritual-gold/60" />
            <div>
              <p className="font-serif text-xl text-white">Sri Lalitha Peetam</p>
              <p className="text-sm text-spiritual-gold">{TEMPLE.teluguName}</p>
            </div>
          </div>
          <a href={TEMPLE.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white mt-4 flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-spiritual-gold" /><span>{TEMPLE.fullName}<br />{TEMPLE.addressLines.join(', ')}</span></a>
        </div>
        <div>
          <p className="font-ui text-[11px] font-semibold tracking-[0.25em] uppercase text-spiritual-gold mb-4">Temple Timings</p>
          {TEMPLE.timings.map(t => (
            <p key={t.label} className="text-sm text-white/70 flex items-center gap-2 mb-2"><Clock size={14} className="text-white/40" />{t.label}: {t.value}</p>
          ))}
        </div>
        <div>
          <p className="font-ui text-[11px] font-semibold tracking-[0.25em] uppercase text-spiritual-gold mb-4">Contact</p>
          <a href={`tel:${TEMPLE.phonePe}`} className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-white"><Phone size={14} /> {TEMPLE.phonePe}</a>
          <p className="mt-3"><a href={TEMPLE.calendarUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-spiritual-gold hover:text-white"><Download size={14} /> Download 2026 Calendar</a></p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/45">
          <p>© {new Date().getFullYear()} Sri Lalitha Peetam · {TEMPLE.quote}</p>
          <div className="flex items-center gap-4">
            <a href="/my-bookings" className="hover:text-white/80">My Bookings</a>
            <a href="/admin" className="hover:text-white/80">Admin</a>
          </div>
        </div>
        <p className="max-w-7xl mx-auto px-4 pb-5 text-xs text-white/45 text-center">
          Designed and developed by{' '}
          <a href="https://www.clovetech.com" target="_blank" rel="noopener noreferrer" className="text-spiritual-gold hover:text-white">Clove Technologies Private Limited</a>
        </p>
      </div>
    </footer>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Carousel primitives
// ─────────────────────────────────────────────────────────────────────────────

/** Full-bleed fading image carousel with autoplay, arrows and dots. */
function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = HERO_SLIDES.length;
  const go = useCallback((d: number) => setIndex(i => (i + d + count) % count), [count]);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(1), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [paused, go, index]);

  const slide = HERO_SLIDES[index];
  return (
    <div
      className="relative hero-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Images of the Divine Mother"
    >
      <div className="absolute -inset-3 rounded-[40px] bg-gradient-to-br from-spiritual-gold/30 via-sacred-red/10 to-transparent blur-xl opacity-70" aria-hidden />
      <div className="relative aspect-[4/5] rounded-[32px] overflow-hidden bg-cream ring-1 ring-spiritual-gold/30 shadow-2xl shadow-sacred-red/15">
        <AnimatePresence initial={false}>
          {/* Crossfade + slow "Ken Burns" zoom while each slide is on screen */}
          <motion.img
            key={slide.img}
            src={slide.img}
            alt={slide.cap}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1, transition: { opacity: { duration: 0.8 }, scale: { duration: SLIDE_MS / 1000 + 1, ease: 'linear' } } }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            className="absolute inset-0 w-full h-full object-cover object-top"
            style={{ imageRendering: 'auto', WebkitBackfaceVisibility: 'hidden', backfaceVisibility: 'hidden' }}
            loading="eager"
            decoding="async"
          />
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" aria-hidden />
        <AnimatePresence mode="wait">
          <motion.p
            key={slide.cap}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.5 }}
            className="absolute left-5 bottom-5 right-28 font-serif text-lg text-white drop-shadow"
          >
            {slide.cap}
          </motion.p>
        </AnimatePresence>

        <div className="absolute right-4 bottom-4 flex gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="w-9 h-9 grid place-items-center rounded-full bg-white/90 text-ink hover:bg-white shadow"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next image" className="w-9 h-9 grid place-items-center rounded-full bg-white/90 text-ink hover:bg-white shadow"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {HERO_SLIDES.map((s, i) => (
          <button
            key={s.cap}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show ${s.cap}`}
            aria-current={i === index}
            className={`relative h-2 rounded-full overflow-hidden transition-all ${i === index ? 'w-10 bg-sacred-red/20' : 'w-2 bg-stone-300 hover:bg-stone-400'}`}
          >
            {/* Active dot fills up as a timer for the current slide */}
            {i === index && (
              <motion.span
                key={`${index}-${paused}`}
                className="absolute inset-y-0 left-0 bg-sacred-red rounded-full"
                initial={{ width: paused ? '100%' : '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: paused ? 0 : SLIDE_MS / 1000, ease: 'linear' }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

const SLIDE_MS = 5000;

/**
 * Endless, smoothly auto-scrolling card track. Items are rendered twice and the scroll
 * position wraps by exactly one copy's width, so the loop has no visible jump.
 * Pauses on hover, focus and touch; arrows nudge it; respects reduced-motion.
 */
function LoopCarousel<T>({ items, render, label, speed = 45 }: {
  items: T[];
  render: (item: T, index: number) => React.ReactNode;
  label: string;
  speed?: number; // px per second
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const loopW = useRef(0);
  const hold = useRef(0); // >0 = paused (hover / touch / button nudge)

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const kids = el.children as HTMLCollectionOf<HTMLElement>;
      if (kids.length > items.length) loopW.current = kids[items.length].offsetLeft - kids[0].offsetLeft;
    };
    measure();
    window.addEventListener('resize', measure);
    const reduced = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(t - last, 64);
      last = t;
      const w = loopW.current;
      if (hold.current > 0 || reduced || !w) {
        pos.current = el.scrollLeft; // follow manual scrolling while paused
      } else {
        pos.current += (speed * dt) / 1000;
      }
      if (w) {
        if (pos.current >= w) pos.current -= w;
        if (pos.current < 0) pos.current += w;
        if (Math.abs(el.scrollLeft - pos.current) >= 0.5) el.scrollLeft = pos.current;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', measure); };
  }, [items.length, speed]);

  const pause = () => { hold.current += 1; };
  const resume = () => { hold.current = Math.max(0, hold.current - 1); };

  const nudge = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const card = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 300;
    pause();
    el.scrollBy({ left: dir * (card + 20), behavior: 'smooth' });
    window.setTimeout(resume, 900);
  };

  const btn = 'w-10 h-10 grid place-items-center rounded-full border border-stone-200 bg-white text-ink shadow-sm hover:border-sacred-red/40 hover:text-sacred-red hover:-translate-y-0.5 transition';
  return (
    <div aria-roledescription="carousel" aria-label={label}>
      <div className="flex justify-end gap-2 mb-4">
        <button type="button" className={btn} onClick={() => nudge(-1)} aria-label="Scroll left"><ChevronLeft size={18} /></button>
        <button type="button" className={btn} onClick={() => nudge(1)} aria-label="Scroll right"><ChevronRight size={18} /></button>
      </div>
      <div className="relative -mx-4">
        {/* soft fade at both edges */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-white to-transparent" aria-hidden />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-white to-transparent" aria-hidden />
        <div
          ref={ref}
          onMouseEnter={pause}
          onMouseLeave={resume}
          onFocus={pause}
          onBlur={resume}
          onTouchStart={pause}
          onTouchEnd={() => window.setTimeout(resume, 1500)}
          className="flex overflow-x-auto no-scrollbar pb-6 pt-2 px-4"
        >
          {[...items, ...items].map((it, i) => (
            <div key={i} className="shrink-0 pr-5" aria-hidden={i >= items.length || undefined}>
              {render(it, i % items.length)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Pure-CSS infinite marquee of photos; pauses on hover. GPU-accelerated for smooth scrolling. */
function PhotoMarquee({ pics, reverse = false, duration = 60 }: { pics: Pic[]; reverse?: boolean; duration?: number }) {
  // Triple the images to ensure seamless loop without gaps
  const tripled = [...pics, ...pics, ...pics];
  return (
    <div className="group relative overflow-hidden">
      <div
        className={`flex w-max will-change-transform ${reverse ? 'animate-[marquee-rev_var(--d)_linear_infinite]' : 'animate-[marquee_var(--d)_linear_infinite]'} group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused]`}
        style={{ '--d': `${duration}s`, backfaceVisibility: 'hidden', perspective: 1000 } as React.CSSProperties}
      >
        {tripled.map((p, i) => (
          <figure
            key={i}
            aria-hidden={i >= pics.length || undefined}
            className="relative mr-5 h-56 sm:h-64 w-auto shrink-0 overflow-hidden rounded-3xl bg-stone-100 shadow-[0_10px_30px_-12px_rgba(120,53,15,0.35)]"
          >
            <img src={p.img} alt={i < pics.length ? p.cap : ''} loading="eager" decoding="async" className="h-full w-auto max-w-none object-cover transition-transform duration-700 hover:scale-110" />
            <figcaption className="absolute inset-x-0 bottom-0 p-4 pt-10 bg-gradient-to-t from-black/70 to-transparent font-serif text-base text-white">{p.cap}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// Shared bits
// ─────────────────────────────────────────────────────────────────────────────
const cardCls = 'rounded-3xl bg-white border border-stone-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(120,53,15,0.12)]';

const SectionHeading = ({ eyebrow, title, icon, sub, center }: { eyebrow: React.ReactNode; title: React.ReactNode; icon: React.ReactNode; sub?: string; center?: boolean }) => (
  <Reveal className={`mb-10 ${center ? 'text-center mx-auto max-w-2xl' : ''}`}>
    <div className={`inline-flex items-center gap-2 rounded-full bg-sacred-red/8 text-sacred-red px-3.5 py-1.5 mb-4 ${center ? '' : ''}`}>
      {icon}
      <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase">{eyebrow}</p>
    </div>
    <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-ink">{title}</h2>
    {sub && <p className="mt-3 text-stone-600 leading-relaxed">{sub}</p>}
  </Reveal>
);

const IconBadge = ({ children, tone = 'red' }: { children: React.ReactNode; tone?: 'red' | 'gold' }) => (
  <span className={`w-11 h-11 shrink-0 grid place-items-center rounded-2xl ${tone === 'red' ? 'bg-sacred-red/10 text-sacred-red' : 'bg-spiritual-gold/15 text-[#8a6d12]'}`}>
    {children}
  </span>
);

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [sevas, setSevas] = useState<LalithaSeva[]>(DEFAULT_SEVAS);

  useEffect(() => {
    let cancelled = false;
    api.get<{ sevas: LalithaSeva[] }>('/api/sevas')
      .then(({ sevas: list }) => { if (!cancelled && list.length) setSevas(list); })
      .catch(() => { /* keep built-in catalog for display */ });
    return () => { cancelled = true; };
  }, []);

  const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

  return (
    <div id="top" className="relative bg-cream text-ink">
      <SiteHeaderV2 />
      <Helmet>
        <title>Sri Lalitha Peetam — Deities, Sevas & Online Booking</title>
        <meta name="description" content="Kurthalam Sri Lalitha Peetam — presiding deity Sri Lalitha Tripura Sundari. View deities, temple timings, the full seva list with prices, and book sevas online." />
      </Helmet>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(160,45,35,0.10),transparent_50%)] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" aria-hidden />
        <div className="relative max-w-7xl mx-auto px-4 pt-40 pb-16 md:pb-20">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] items-center">
            <div>
              <motion.span {...fadeUp} transition={{ duration: 0.7 }}
                className="inline-flex items-center gap-3 rounded-2xl border border-spiritual-gold/40 bg-white/70 pl-3.5 pr-5 py-2 font-ui text-[10px] font-semibold tracking-[0.22em] uppercase text-[#8a6d12] mb-5">
                <Sparkles size={15} className="shrink-0" />
                <span className="flex flex-col gap-0.5 leading-snug">
                  <span className="whitespace-nowrap">{TEMPLE.presidingDeity}</span>
                  <span className="whitespace-nowrap text-[#8a6d12]/70">Visakhapatnam, {TEMPLE.state}</span>
                </span>
              </motion.span>
              <motion.p {...fadeUp} transition={{ duration: 0.7, delay: 0.05 }} className="font-serif text-xl sm:text-2xl text-sacred-red mb-2">
                {TEMPLE.teluguName}
              </motion.p>
              <motion.h1 {...fadeUp} transition={{ duration: 0.7, delay: 0.1 }} className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05] text-ink">
                {TEMPLE.fullName}
              </motion.h1>
              <motion.p {...fadeUp} transition={{ duration: 0.7, delay: 0.2 }} className="mt-6 text-base md:text-lg text-stone-600 max-w-2xl leading-relaxed">
                A Peetam of the Divine Mother {TEMPLE.presidingDeity}. Daily Lalitha Sahasranama Parayanam,
                Sri Chakra Navavarana Archana and special homams every Friday are offered here, together with
                the shrines of Mani Dweepam, Vaikuntam and the Guru lineage.
              </motion.p>
              <p className="mt-5 font-serif italic text-xl text-sacred-red/80">“{TEMPLE.quote}”</p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="/book"
                  className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-sacred-red text-white font-ui text-xs font-semibold tracking-widest uppercase shadow-lg shadow-sacred-red/25 hover:bg-[#8a261e] transition-colors"
                >
                  <Flower2 size={16} /> <Phrase k="bookASeva" /> <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </a>
                <a
                  href={TEMPLE.tourUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-sacred-red/30 bg-sacred-red/5 text-sacred-red hover:bg-sacred-red hover:text-white transition-colors font-ui text-xs font-semibold tracking-widest uppercase shadow-sm"
                >
                  <View size={16} /> Virtual Tour
                </a>
                <a
                  href={TEMPLE.calendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-stone-300 bg-white text-ink hover:border-spiritual-gold hover:bg-spiritual-gold/10 transition-colors font-ui text-xs font-semibold tracking-widest uppercase shadow-sm"
                >
                  <Download size={16} className="text-[#8a6d12]" /> 2026 Calendar
                </a>
              </div>

              <div id="timings" className="mt-10 grid sm:grid-cols-2 gap-3 max-w-xl scroll-mt-24">
                {TEMPLE.timings.map((t, i) => (
                  <div key={t.label} className={`${cardCls} rounded-2xl p-4 flex items-center gap-3`}>
                    <IconBadge tone={i === 0 ? 'gold' : 'red'}>{i === 0 ? <Sun size={19} /> : <Moon size={19} />}</IconBadge>
                    <div className="min-w-0">
                      <p className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-stone-500">{t.label}</p>
                      <p className="text-sm font-medium text-ink whitespace-nowrap">{t.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.15 }}>
              <HeroCarousel />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Quick booking cards ───────────────────────────────────────── */}
      <SevaQuickCards sevas={sevas} links={{ tour: TEMPLE.tourUrl, calendar: TEMPLE.calendarUrl }} />

      {/* ── Highlights: Kartheeka Masam, festivals, pooja info, Gow Seva, Annadhanam ── */}
      <FeatureCarousel />

      {/* ── News & events ───────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 pt-4 pb-20 md:pb-24 grid gap-5 md:grid-cols-2">
        {[
          { title: 'Temple News', icon: <Newspaper size={20} />, items: TEMPLE_NEWS, itemIcon: <Sparkles size={15} />, tone: 'gold' as const },
          { title: 'Upcoming Events', icon: <CalendarDays size={20} />, items: UPCOMING_EVENTS, itemIcon: <Flame size={15} />, tone: 'red' as const },
        ].map((card, ci) => (
          <Reveal key={card.title} delay={ci * 0.1}>
          <div className={`${cardCls} p-6 sm:p-7 h-full`}>
            <div className="flex items-center gap-3 mb-5">
              <IconBadge tone={card.tone}>{card.icon}</IconBadge>
              <h3 className="font-serif text-2xl font-semibold text-ink">{card.title}</h3>
            </div>
            <ul className="space-y-2.5">
              {card.items.map(n => (
                <li key={n} className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm text-stone-700">
                  <span className={card.tone === 'red' ? 'text-sacred-red' : 'text-[#8a6d12]'}>{card.itemIcon}</span>{n}
                </li>
              ))}
            </ul>
          </div>
          </Reveal>
        ))}
      </section>

      {/* ── Deities ─────────────────────────────────────────────────────── */}
      <section id="deities" className="scroll-mt-16 bg-white border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-24">
          <SectionHeading
            eyebrow="దేవతలు · Deities"
            title="Deities of the Peetam"
            icon={<Sparkles size={14} />}
            sub="The Divine Mother is worshipped here together with the deities of the Mani Dweepam, Vaikuntam and Guru shrines."
          />

          <LoopCarousel
            label="Deities of the Peetam"
            items={DEITIES}
            render={(d, i) => {
              const pic = DEITY_IMAGES[d.name];
              const lead = i === 0;
              return (
                <article className={`group w-[270px] sm:w-[300px] h-full rounded-3xl overflow-hidden flex flex-col border transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-sacred-red/15 ${
                  lead ? 'bg-gradient-to-br from-sacred-red to-[#7a1f18] text-white border-transparent' : 'bg-cream border-stone-200'
                }`}>
                  <div className="relative h-60 overflow-hidden bg-stone-200">
                    {pic ? (
                      <img src={pic.img} alt={pic.cap} loading="lazy" style={{ objectPosition: pic.pos }}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-sacred-red"><Flower2 size={40} /></div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden />
                    <span className={`absolute left-4 bottom-4 w-10 h-10 grid place-items-center rounded-xl backdrop-blur ${lead ? 'bg-white/20 text-spiritual-gold' : 'bg-white/90 text-sacred-red'}`}>
                      {lead ? <Sparkles size={18} /> : <Flower2 size={18} />}
                    </span>
                    {lead && <span className="absolute right-4 top-4 rounded-full bg-spiritual-gold px-3 py-1 font-ui text-[9px] font-bold tracking-[0.2em] uppercase text-ink">Presiding</span>}
                  </div>
                  <div className="p-5 flex-1">
                    <p className={`font-serif text-xl font-semibold ${lead ? 'text-white' : 'text-ink'}`}>{d.name}</p>
                    <p className={`text-sm mt-0.5 ${lead ? 'text-spiritual-gold' : 'text-sacred-red/80'}`}>{d.telugu}</p>
                    <p className={`text-sm leading-relaxed mt-3 ${lead ? 'text-white/80' : 'text-stone-600'}`}>{d.note}</p>
                  </div>
                </article>
              );
            }}
          />

          <div className="mt-16">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-6">Shrines within the Peetam</h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SHRINES.map((s, i) => (
                <Reveal key={s.name} delay={i * 0.08}>
                <div className={`${cardCls} p-6 h-full hover:-translate-y-1 hover:shadow-xl transition duration-300`}>
                  <IconBadge><Landmark size={20} /></IconBadge>
                  <p className="font-serif text-xl font-semibold text-ink mt-4">{s.name}</p>
                  <p className="text-sm text-sacred-red/80 mt-0.5">{s.telugu}</p>
                  <p className="text-sm text-stone-600 leading-relaxed mt-3">{s.note}</p>
                </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Gallery ─────────────────────────────────────────────────────── */}
      <section id="gallery" className="scroll-mt-16 py-20 md:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeading
            center
            eyebrow="దర్శనం · Glimpses"
            title="Glimpses of the Peetam"
            icon={<Sparkles size={14} />}
            sub="Alankarams, deepa aradhana and the deities worshipped at the Peetam."
          />
        </div>
        <Reveal className="space-y-5">
          <PhotoMarquee pics={GALLERY_TOP} duration={55} />
          <PhotoMarquee pics={GALLERY_BOTTOM} reverse duration={65} />
        </Reveal>
      </section>

      {/* Location: address, timings and a live map */}
      <section id="location" className="scroll-mt-16 max-w-7xl mx-auto px-4 py-20 md:py-24">
        <SectionHeading
          center
          eyebrow="చిరునామా · Visit us"
          title="How to reach the Peetam"
          icon={<MapPin size={14} />}
          sub="Lalitha Nagar, Akkayapalem in Visakhapatnam. Tap Directions for a route from where you are."
        />
        <Reveal className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-stretch">
          <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex items-start gap-4">
              <span className="w-11 h-11 shrink-0 grid place-items-center rounded-2xl bg-sacred-red/10 text-sacred-red"><MapPin size={20} /></span>
              <div>
                <p className="font-serif text-2xl font-semibold text-ink">{TEMPLE.fullName}</p>
                <p className="text-sm text-stone-500 mt-0.5">{TEMPLE.teluguName}</p>
                <address className="not-italic mt-3 text-[15px] leading-relaxed text-stone-700">
                  {TEMPLE.addressLines.map(l => <span key={l} className="block">{l}</span>)}
                </address>
                <p className="mt-2 text-xs text-stone-500">Plus code <span className="font-mono text-stone-700">{TEMPLE.plusCode}</span></p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {TEMPLE.timings.map(t => (
                <div key={t.label} className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3">
                  {t.label === 'Morning' ? <Sun size={17} className="text-[#8a6d12]" /> : <Moon size={17} className="text-[#8a6d12]" />}
                  <div>
                    <p className="text-[11px] font-ui font-semibold tracking-widest uppercase text-stone-500">{t.label}</p>
                    <p className="text-sm font-semibold text-ink">{t.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <a href={`tel:${TEMPLE.phonePe}`} className="inline-flex items-center gap-2 text-sm text-stone-700 hover:text-sacred-red">
              <Phone size={16} className="text-sacred-red" /> {TEMPLE.phonePe}
            </a>
            <div className="mt-auto flex flex-wrap gap-3">
              <a href={MAP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sacred-red hover:bg-[#8a261e] text-white font-ui text-xs font-semibold tracking-widest uppercase shadow-lg shadow-sacred-red/20">
                <MapPin size={15} /> Directions
              </a>
              <a href={TEMPLE.mapsUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-stone-300 bg-white hover:border-sacred-red/40 hover:text-sacred-red font-ui text-xs font-semibold tracking-widest uppercase">
                <Globe size={15} /> Open in Google Maps
              </a>
            </div>
          </div>
          <div className="relative min-h-[320px] lg:min-h-[440px] overflow-hidden rounded-3xl border border-stone-200 bg-stone-100 shadow-sm">
            <iframe
              title={`Map: ${TEMPLE.fullName}, ${TEMPLE_ADDRESS}`}
              src={MAP_EMBED_URL}
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </Reveal>
      </section>

      <div className="py-14 text-center bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.2),transparent_70%)]">
        <Flower2 size={22} className="mx-auto text-sacred-red/60 mb-3" />
        <p className="font-serif text-3xl sm:text-4xl italic text-sacred-red">{TEMPLE.quote}</p>
      </div>
      <SiteFooter />
    </div>
  );
}
