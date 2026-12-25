/**
 * SevaQuickCards — "Book a Seva" tiles under the hero.
 * Desktop: a dashboard grid of big icon tiles (five seva groups + quick services).
 * Mobile: a swipe slider, big cards, two per view.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { navigateTo } from '../nav';
import { Flower2, Flame, Sparkles, Star, Users, Heart, Wheat, Milk, View, Download, Clock, MapPin, ArrowUpRight, HandHeart } from 'lucide-react';
import type { LalithaSeva } from '../data';
import { groupsIn, sevaGroup, splitSeva } from '../sevaUtils';

type Tile = { key: string; en: string; te?: string; icon: ReactNode; tone: string; sub?: string; onClick: () => void };

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

function Card({ t }: { t: Tile }) {
  return (
    <button type="button" onClick={t.onClick}
      className="group relative w-full h-full text-left rounded-3xl bg-white border border-spiritual-gold/30 p-4 sm:p-5 flex flex-col items-center gap-3 shadow-[0_8px_24px_-14px_rgba(120,53,15,0.35)] hover:-translate-y-1 hover:border-spiritual-gold hover:shadow-[0_18px_34px_-16px_rgba(160,45,35,0.45)] transition-all duration-300 overflow-hidden">
      <span aria-hidden className="absolute -right-5 -top-5 w-20 h-20 rounded-full grid place-items-center bg-spiritual-gold/10 group-hover:bg-spiritual-gold/20 transition-colors">
        <ArrowUpRight size={22} strokeWidth={2.25} className="hidden sm:block text-spiritual-gold opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300" />
      </span>
      <span className={`relative grid place-items-center w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-2xl bg-gradient-to-br ${t.tone} text-white shadow-lg ring-2 ring-spiritual-gold/50 ring-offset-2 ring-offset-white group-hover:scale-105 transition-transform`}>
        {t.icon}
      </span>
      <span className="relative min-w-0 text-center">
        <span className="block font-serif text-[19px] sm:text-[19px] font-bold leading-tight text-[#3a1a12]">{t.en}</span>
        {t.te && <span className="block mt-0.5 text-[12px] text-sacred-red/80 leading-snug">{t.te}</span>}
        {t.sub && <span className="block mt-1.5 font-ui text-[10px] font-medium tracking-[0.14em] uppercase text-stone-500">{t.sub}</span>}
      </span>
    </button>
  );
}

const plural = (n: number) => `${n} ${n === 1 ? 'seva' : 'sevas'}`;

export default function SevaQuickCards({ sevas, links }: {
  sevas: LalithaSeva[];
  links: { tour: string; calendar: string };
}) {
  const ic = (I: typeof Star) => <I size={30} strokeWidth={1.6} />;
  const to = (url: string) => () => navigateTo(url);
  const godCount = new Set(sevas.map(s => splitSeva(s).god).filter(Boolean)).size;

  // One tile per category, straight from the catalog (so a category the admin adds appears here too).
  const META: Record<string, { te: string; icon: typeof Star; tone: string }> = {
    'Poojas & Abhishekams': { te: 'పూజలు & అభిషేకాలు', icon: Flower2, tone: 'from-[#b8342a] to-[#7a1f18]' },
    Gurus: { te: 'గురువులు', icon: Users, tone: 'from-[#d98a1c] to-[#9a5a0a]' },
    Homams: { te: 'హోమాలు', icon: Flame, tone: 'from-[#c2571a] to-[#8a2f0b]' },
    'Kalyanams & Vratams': { te: 'కళ్యాణాలు & వ్రతాలు', icon: Heart, tone: 'from-[#a0396b] to-[#6a1f48]' },
    'Anna Prasadam': { te: 'అన్నప్రసాదం', icon: Wheat, tone: 'from-[#9a6b12] to-[#6b4708]' },
    'Go Seva': { te: 'గోసేవ', icon: Milk, tone: 'from-[#2f7d6b] to-[#1b4d41]' },
    'Special Sevas': { te: 'ప్రత్యేక సేవలు', icon: Sparkles, tone: 'from-[#5b5bb5] to-[#33337d]' },
  };
  const groups: Tile[] = groupsIn(sevas).map(g => {
    const m = META[g] ?? { te: '', icon: Star, tone: 'from-[#8a1f17] to-[#4a0f0c]' };
    return {
      key: g, en: g, te: m.te || undefined, icon: ic(m.icon), tone: m.tone,
      sub: plural(sevas.filter(x => sevaGroup(x) === g).length), onClick: to(`/sevas?group=${encodeURIComponent(g)}`),
    };
  });
  const services: Tile[] = [
    { key: 'gods', en: 'Gods & Goddesses', te: 'దేవతలు', icon: ic(Sparkles), tone: 'from-[#d98a1c] to-[#9a5a0a]', sub: `${godCount} deities`, onClick: to('/sevas?focus=gods') },
    { key: 'donate', en: 'Donate', te: 'విరాళాలు', icon: ic(HandHeart), tone: 'from-[#c0392b] to-[#7a1f18]', sub: 'Anna Prasadam · Goseva', onClick: to('/donate') },
    { key: 'mine', en: 'My Bookings', te: 'నా బుకింగ్స్', icon: ic(Star), tone: 'from-[#8a1f17] to-[#4a0f0c]', sub: 'Slips & status', onClick: to('/my-bookings') },
    { key: 'tour', en: 'Virtual Tour', te: 'వర్చువల్ టూర్', icon: ic(View), tone: 'from-[#5b5bb5] to-[#33337d]', sub: 'Walk the Peetam', onClick: () => window.open(links.tour, '_blank', 'noopener') },
    { key: 'cal', en: '2026 Calendar', te: 'క్యాలెండర్', icon: ic(Download), tone: 'from-[#b8860b] to-[#7a5a06]', sub: 'Download PDF', onClick: () => window.open(links.calendar, '_blank', 'noopener') },
    { key: 'time', en: 'Darshan Timings', te: 'దర్శన సమయాలు', icon: ic(Clock), tone: 'from-[#c2571a] to-[#8a2f0b]', sub: 'Morning & evening', onClick: () => go('timings') },
    { key: 'loc', en: 'Location', te: 'చిరునామా', icon: ic(MapPin), tone: 'from-[#a0396b] to-[#6a1f48]', sub: 'Get directions', onClick: () => go('location') },
  ];
  const tiles = [...groups, ...services];

  // Mobile slider: two cards per page, auto-advances, dots show/select the page.
  const PER_PAGE = 2;
  const pages = Math.ceil(tiles.length / PER_PAGE);
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [hold, setHold] = useState(false);

  const scrollToPage = useCallback((p: number) => {
    const el = trackRef.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const target = el?.children[p * PER_PAGE] as HTMLElement | undefined;
    if (!el || !first || !target) return;
    el.scrollTo({ left: target.offsetLeft - first.offsetLeft, behavior: 'smooth' });
  }, []);

  const onTrackScroll = () => {
    const el = trackRef.current;
    const a = el?.children[0] as HTMLElement | undefined;
    const b = el?.children[1] as HTMLElement | undefined;
    if (!el || !a || !b) return;
    const step = b.offsetLeft - a.offsetLeft;
    setPage(Math.min(pages - 1, Math.max(0, Math.round(el.scrollLeft / step / PER_PAGE))));
  };

  useEffect(() => {
    if (hold) return;
    const t = window.setTimeout(() => scrollToPage((page + 1) % pages), 3500);
    return () => window.clearTimeout(t);
  }, [hold, page, pages, scrollToPage]);

  // pause while the user is touching/hovering, resume shortly after
  const holdFor = useRef<number | undefined>(undefined);
  const pause = () => { window.clearTimeout(holdFor.current); setHold(true); };
  const resume = () => { window.clearTimeout(holdFor.current); holdFor.current = window.setTimeout(() => setHold(false), 4000); };
  useEffect(() => () => window.clearTimeout(holdFor.current), []);

  return (
    <section aria-labelledby="quick-book" className="relative bg-gradient-to-b from-cream to-white border-t border-spiritual-gold/30">
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-8 md:mb-10">
          <p className="font-ui text-[10px] font-semibold tracking-[0.3em] uppercase text-[#8a6d12]">Seva · Darshan · Services</p>
          <h2 id="quick-book" className="mt-2 font-serif text-3xl md:text-4xl font-bold text-ink">Book a Seva</h2>
          <div className="mt-3 flex items-center justify-center gap-3 text-spiritual-gold" aria-hidden>
            <span className="h-px w-14 bg-gradient-to-r from-transparent to-spiritual-gold" /><Flower2 size={16} /><span className="h-px w-14 bg-gradient-to-l from-transparent to-spiritual-gold" />
          </div>
        </div>

        {/* Mobile: slider, two big cards per view */}
        <div ref={trackRef} onScroll={onTrackScroll}
          onTouchStart={pause} onTouchEnd={resume} onMouseEnter={pause} onMouseLeave={resume}
          className="md:hidden -mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 scroll-px-4">
          {tiles.map(t => (
            <div key={t.key} className="snap-start shrink-0 basis-[calc(50%-6px)] min-h-[210px]"><Card t={t} /></div>
          ))}
        </div>
        <div className="md:hidden flex justify-center gap-2" role="tablist" aria-label="Seva card pages">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === page} aria-label={`Page ${i + 1} of ${pages}`}
              onClick={() => { pause(); scrollToPage(i); resume(); }}
              className={`h-2 rounded-full transition-all duration-300 ${i === page ? 'w-7 bg-sacred-red' : 'w-2 bg-stone-300 hover:bg-stone-400'}`} />
          ))}
        </div>

        {/* Desktop: dashboard grid */}
        <div className="hidden md:grid grid-cols-4 lg:grid-cols-7 gap-4">
          {tiles.map(t => <Card key={t.key} t={t} />)}
        </div>
      </div>
    </section>
  );
}
