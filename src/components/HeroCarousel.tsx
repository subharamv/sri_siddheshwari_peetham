import { CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { GradientStyle, HeroSlide, imageSrc } from '../lib/heroSlides';

const AUTOPLAY_MS = 7000;

/** How far the picture melts into the slide's colours. `dir` points from the picture to the text. */
const fade = (g: GradientStyle, dir: string) => ({
  full: `linear-gradient(${dir}, rgba(0,0,0,0.85), transparent 96%)`,
  half: `linear-gradient(${dir}, black 50%, transparent 98%)`,
  minimal: `linear-gradient(${dir}, black 82%, transparent)`,
  none: 'none',
}[g]);
const fadeBehindText: Record<GradientStyle, string> = {
  full: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3))',
  half: 'radial-gradient(ellipse at center, rgba(0,0,0,0.25) 30%, black 90%)',
  minimal: 'linear-gradient(rgba(0,0,0,0.65), rgba(0,0,0,0.65))',
  none: 'none',
};

const SIDE = {
  left: { image: '@5xl:left-0 @5xl:right-auto @5xl:w-[58%]', text: '@5xl:ml-auto @5xl:w-[45%] @5xl:pr-[5cqw] @5xl:text-left @5xl:items-start' },
  right: { image: '@5xl:right-0 @5xl:left-auto @5xl:w-[58%]', text: '@5xl:mr-auto @5xl:w-[45%] @5xl:pl-[5cqw] @5xl:text-left @5xl:items-start' },
  full: { image: '@5xl:inset-x-0 @5xl:w-full', text: '@5xl:mx-auto @5xl:w-[60%]' },
};

function Slide({ slide: s, active, first }: { slide: HeroSlide; active: boolean; first: boolean }) {
  const wide = s.side === 'full' ? fadeBehindText[s.gradient] : fade(s.gradient, s.side === 'left' ? 'to right' : 'to left');
  const Title = first ? 'h1' : 'h2';
  const cta: CSSProperties =
    s.ctaStyle === 'solid' ? { background: s.ctaColor, color: s.ctaTextColor }
    : s.ctaStyle === 'outline' ? { border: `2px solid ${s.ctaColor}`, color: s.ctaColor }
    : { color: s.ctaColor, textDecoration: 'underline', textUnderlineOffset: '6px', paddingInline: 0 };
  return (
    <div
      role="group" aria-roledescription="slide" aria-hidden={!active} inert={!active}
      className={`relative flex min-h-[inherit] transition-[opacity,visibility] duration-1000 ease-in-out motion-reduce:duration-0 ${active ? 'visible opacity-100' : 'invisible opacity-0'}`}
      style={{ background: `linear-gradient(135deg, ${s.color1}, ${s.color2})`, color: s.textColor }}
    >
      <div
        className={`absolute inset-x-0 top-0 h-[100cqw] overflow-hidden [mask-image:var(--phone)] @5xl:inset-y-0 @5xl:h-full @5xl:[mask-image:var(--wide)] ${SIDE[s.side].image}`}
        style={{ '--phone': fade(s.gradient, 'to bottom'), '--wide': wide } as CSSProperties}
      >
        <img
          src={imageSrc(s.image)} alt={s.imageAlt} draggable={false} loading={first ? 'eager' : 'lazy'}
          className={`h-full w-full object-cover transition-transform duration-[8000ms] ease-out motion-reduce:transform-none ${active ? 'scale-105' : 'scale-100'}`}
          style={{ objectPosition: s.focus }}
        />
      </div>
      <div className={`relative z-10 flex w-full flex-col items-center justify-center gap-5 px-6 pb-28 pt-[96cqw] text-center @5xl:px-0 @5xl:pb-24 @5xl:pt-28 ${SIDE[s.side].text}`}>
        {s.tagline && <p className="text-sm font-semibold tracking-wide opacity-90 @5xl:text-base">{s.tagline}</p>}
        {s.title && <Title className="text-balance font-serif text-4xl font-semibold leading-[1.1] @5xl:text-6xl">{s.title}</Title>}
        {s.description && <p className="max-w-xl text-lg leading-relaxed opacity-90">{s.description}</p>}
        {s.tags.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-2 @5xl:justify-start">
            {s.tags.map(t => <li key={t} className="rounded-full border border-current px-3 py-1 text-sm">{t}</li>)}
          </ul>
        )}
        {s.ctaOn && s.ctaLabel && (
          <a href={s.ctaHref} className="mt-2 inline-flex min-h-12 items-center rounded-lg px-7 text-base font-semibold transition-opacity hover:opacity-85" style={cta}>{s.ctaLabel}</a>
        )}
      </div>
    </div>
  );
}

/** Homepage hero style V3. Sizes follow its own width, so the admin preview matches the real page. */
export default function HeroCarousel({ slides, className = 'min-h-[100svh]', preview = false }: { slides: HeroSlide[]; className?: string; preview?: boolean }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [playing, setPlaying] = useState(() => !preview && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const touchX = useRef<number | null>(null);
  const count = slides.length, current = Math.min(index, count - 1);
  const go = useCallback((n: number) => setIndex((n + count) % count), [count]);

  useEffect(() => {
    if (!playing || held || count < 2) return;
    const timer = setTimeout(() => { if (!document.hidden) go(current + 1); }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [playing, held, count, current, go]);

  if (!count) return null;
  const button = 'h-11 w-11 place-items-center rounded-full border border-current bg-black/20 transition-colors hover:bg-black/40';
  return (
    <section
      aria-roledescription="carousel" aria-label="Highlights"
      className={`@container relative overflow-hidden ${className}`}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
      onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
        touchX.current = null;
        if (Math.abs(dx) > 50 && count > 1) go(current + (dx < 0 ? 1 : -1));
      }}
    >
      {!slides[0].title && !preview && <h1 className="sr-only">Sri Siddheswari Peetham, Courtallam</h1>}
      <div className="grid min-h-[inherit] [&>*]:[grid-area:1/1]">
        {slides.map((s, i) => <Slide key={s.id} slide={s} active={i === current} first={i === 0} />)}
      </div>
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-center gap-2" style={{ color: slides[current].textColor }}>
          <button type="button" aria-label="Previous slide" onClick={() => go(current - 1)} className={`hidden @lg:grid ${button}`}><ChevronLeft size={20} /></button>
          {slides.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Slide ${i + 1} of ${count}`} aria-current={i === current} onClick={() => go(i)} className="grid h-8 w-6 place-items-center">
              <span className={`block h-2.5 rounded-full bg-current transition-all ${i === current ? 'w-6' : 'w-2.5 opacity-50'}`} />
            </button>
          ))}
          <button type="button" aria-label="Next slide" onClick={() => go(current + 1)} className={`hidden @lg:grid ${button}`}><ChevronRight size={20} /></button>
          {!preview && <button type="button" aria-label={playing ? 'Pause slides' : 'Play slides'} onClick={() => setPlaying(p => !p)} className={`grid ${button}`}>{playing ? <Pause size={18} /> : <Play size={18} />}</button>}
        </div>
      )}
    </section>
  );
}
