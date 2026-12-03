/**
 * FeatureCarousel — large sliding story cards (Kartheeka Masam, festivals, pooja explainer,
 * Gow Seva, Annadhanam). Smooth CSS-transform slide, autoplay, swipe/drag, arrows and dots.
 * Each card has a CTA that goes to the relevant booking list.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Flame, CalendarDays, Flower2, Milk, Utensils, ArrowRight } from 'lucide-react';
import { navigateTo } from '../nav';
import deepmala from '../assets/web/deepmala.webp';
import alankaram from '../assets/peetham-alankaram.webp';
import kameswari from '../assets/lalitha-kameswari.webp';
import ashram from '../assets/peetham-ashram.webp';

// Drop photos into src/assets/gowseva/ (jpg, png or webp) and they appear in the Gow Seva card.
const GOWSEVA_PHOTOS = Object.values(
  import.meta.glob('../assets/gowseva/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' }),
) as string[];

type Slide = {
  key: string;
  tag: string;
  title: string;
  te: string;
  body: string;
  icon: ReactNode;
  img?: string;
  gallery?: string[];  // several photos shown as a collage
  bg: string;          // gradient used behind the image / as the artwork when there is no photo
  cta: string;
  to: string;
};

const SLIDES: Slide[] = [
  {
    key: 'kartheeka', tag: 'Kartheeka Masam', title: 'Deepotsavam in Kartheeka Masam', te: 'కార్తీక మాసం',
    body: 'The most auspicious month for lighting lamps. Devotees offer Akhanda Deepam and Kartheeka Deepa Pooja at the Peetam, and every evening is filled with the glow of hundreds of lamps for the Divine Mother.',
    icon: <Flame size={18} />, img: deepmala, bg: 'from-[#7a1f18] via-[#b8342a] to-[#d98a1c]', cta: 'Book Deepa Pooja', to: '/sevas?kind=pooja',
  },
  {
    key: 'festival', tag: 'Upcoming Festivals', title: 'Navaratri, Pournami & Guru Purnima', te: 'ఉత్సవాలు',
    body: 'Special alankaram, Chandi Homam and Lalitha Sahasranama Parayanam mark each festival day. Join as a participant or sponsor a seva in your family’s name.',
    icon: <CalendarDays size={18} />, img: alankaram, bg: 'from-[#6a1f48] via-[#a0396b] to-[#d98a1c]', cta: 'Book a Homam', to: '/sevas?kind=homam',
  },
  {
    key: 'pooja', tag: 'About the Pooja', title: 'Kumkuma Archana to Sri Lalitha', te: 'కుంకుమార్చన',
    body: 'The 1,000 divine names of the Mother are chanted while kumkuma is offered at Her feet. It is performed for peace, prosperity and the well-being of the family. The prasadam is given to the devotee after the pooja.',
    icon: <Flower2 size={18} />, img: kameswari, bg: 'from-[#8a2f0b] via-[#c2571a] to-[#e9b949]', cta: 'Book Archana', to: '/sevas?kind=pooja',
  },
  {
    key: 'gowseva', tag: 'Peetam Service', title: 'Gow Seva', te: 'గోసేవ',
    body: 'The Peetam looks after cows, providing fodder, shelter and veterinary care. Feeding a cow is considered one of the most meritorious acts, and your contribution goes directly towards their daily care.',
    icon: <Milk size={18} />, gallery: GOWSEVA_PHOTOS.slice(0, 3), bg: 'from-[#1b4d41] via-[#2f7d6b] to-[#8fbf6a]', cta: 'Contribute to Gow Seva', to: '/sevas?kinds=seva',
  },
  {
    key: 'annadhanam', tag: 'Peetam Service', title: 'Annadhanam', te: 'అన్నదానం',
    body: 'Annadhanam, the gift of food, is offered to devotees and those in need. Sponsor a meal or a full day of annadhanam on a special occasion in memory of your loved ones.',
    icon: <Utensils size={18} />, img: ashram, bg: 'from-[#9a5a0a] via-[#d98a1c] to-[#f0cf6b]', cta: 'Sponsor Annadhanam', to: '/sevas?kinds=seva',
  },
];

const SLIDE_MS = 6500;

export default function FeatureCarousel() {
  // Track is [clone of last, ...slides, clone of first]; pos 1..count are the real slides.
  // Sliding past either end lands on a clone, then jumps (without animation) to the real slide,
  // so the carousel always keeps moving in the same direction — it never rewinds.
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(true);
  const busy = useRef(false);
  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  const width = useRef(1);
  const count = SLIDES.length;

  const index = (pos - 1 + count) % count;

  const go = useCallback((d: number) => {
    if (busy.current) return;
    busy.current = true;
    setAnimate(true);
    setPos(p => p + d);
  }, []);

  const goTo = (i: number) => {
    if (busy.current || i === index) return;
    busy.current = true;
    setAnimate(true);
    setPos(i + 1);
  };

  const onTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    busy.current = false;
    if (pos === count + 1 || pos === 0) {
      setAnimate(false);
      setPos(pos === 0 ? count : 1);
    }
  };

  // re-enable the animation one frame after a silent jump
  useEffect(() => {
    if (animate) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    return () => cancelAnimationFrame(id);
  }, [animate]);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(1), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [paused, pos, go]);

  const track = [SLIDES[count - 1], ...SLIDES, SLIDES[0]];

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    start.current = e.clientX;
    width.current = e.currentTarget.clientWidth || 1;
    setPaused(true);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (start.current !== null) setDrag(e.clientX - start.current);
  };
  const onUp = () => {
    if (start.current === null) return;
    if (Math.abs(drag) > width.current * 0.15) go(drag < 0 ? 1 : -1);
    start.current = null;
    setDrag(0);
    setPaused(false);
  };

  const dragging = start.current !== null && drag !== 0;

  return (
    <section className="max-w-7xl mx-auto px-4 pt-6 pb-4" aria-roledescription="carousel" aria-label="Peetam highlights">
      <div
        className="relative rounded-[32px] overflow-hidden shadow-[0_18px_40px_-20px_rgba(120,53,15,0.45)] ring-1 ring-spiritual-gold/30 select-none touch-pan-y"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => { if (start.current === null) setPaused(false); }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div
          className="flex will-change-transform"
          style={{
            transform: `translate3d(calc(${-pos * 100}% + ${drag}px), 0, 0)`,
            transition: dragging || !animate ? 'none' : 'transform 700ms cubic-bezier(0.65, 0, 0.35, 1)',
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {track.map((s, t) => { const i = (t - 1 + count) % count; return (
            <article key={`${s.key}-${t}`} aria-hidden={t !== pos} className={`relative shrink-0 w-full min-h-[460px] md:min-h-[400px] bg-gradient-to-br ${s.bg} text-white`}>
              {s.img && (
                <img src={s.img} alt="" draggable={false} loading="eager"
                  className="feature-img absolute inset-y-0 right-0 w-full md:w-[62%] h-full object-cover object-center opacity-50 md:opacity-100" />
              )}
              {s.gallery && s.gallery.length > 0 && (
                <div className={`feature-img absolute inset-y-0 right-0 w-full md:w-[62%] h-full grid gap-1 opacity-50 md:opacity-100 ${s.gallery.length > 1 ? 'grid-cols-2' : ''}`}>
                  {s.gallery.map((g, gi) => (
                    <img key={g} src={g} alt="" draggable={false} loading="eager"
                      className={`w-full h-full object-cover ${s.gallery!.length === 3 && gi === 0 ? 'row-span-2' : ''}`} />
                  ))}
                </div>
              )}
              {/* mobile: darken the photo so text is readable */}
              <div className="md:hidden absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent" aria-hidden />
              {!s.img && !(s.gallery && s.gallery.length > 0) && (
                <div className="absolute -right-10 -bottom-10 opacity-15" aria-hidden>
                  <span className="block scale-[9] origin-bottom-right">{s.icon}</span>
                </div>
              )}
              <div className="relative h-full flex flex-col justify-end md:justify-center gap-4 p-7 pb-14 sm:p-10 sm:pb-14 md:py-12 md:pr-10 md:pl-24 md:w-1/2">
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 backdrop-blur px-3.5 py-1.5 font-ui text-[11px] font-semibold tracking-[0.2em] uppercase">
                  {s.icon}{s.tag}
                </span>
                <div>
                  <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight drop-shadow">{s.title}</h3>
                  <p className="mt-1 text-lg text-spiritual-gold/95">{s.te}</p>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-white/90 max-w-xl">{s.body}</p>
                <button type="button" tabIndex={t === pos ? 0 : -1}
                  onPointerDown={e => e.stopPropagation()}
                  onClick={() => navigateTo(s.to)}
                  className="mt-1 inline-flex w-fit items-center gap-2 rounded-full bg-white text-[#5a1a12] px-6 py-3 font-ui text-xs font-semibold tracking-widest uppercase shadow-lg hover:bg-spiritual-gold hover:text-white transition-colors">
                  {s.cta} <ArrowRight size={16} />
                </button>
              </div>
            </article>
          ); })}
        </div>

        <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => go(-1)} aria-label="Previous slide"
          className="hidden sm:grid absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-white"><ChevronLeft size={20} /></button>
        <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => go(1)} aria-label="Next slide"
          className="hidden sm:grid absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-white"><ChevronRight size={20} /></button>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 rounded-full bg-black/25 backdrop-blur px-3 py-2">
          {SLIDES.map((s, i) => (
            <button key={s.key} type="button" onPointerDown={e => e.stopPropagation()} onClick={() => goTo(i)} aria-label={`Go to ${s.title}`} aria-current={i === index}
              className={`h-2 rounded-full transition-all duration-500 ${i === index ? 'w-8 bg-spiritual-gold' : 'w-2 bg-white/60 hover:bg-white'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
