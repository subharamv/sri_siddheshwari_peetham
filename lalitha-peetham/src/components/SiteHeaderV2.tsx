/**
 * SiteHeaderV2 — devotional header for Sri Lalitha Peetam.
 *  • Kumkum-red mantra strip (scrolling beeja mantras, today's darshan timings, phone)
 *  • Cream main bar with a gold-ringed Ammavaru medallion circled by a slowly turning Sri Chakra
 *  • Temple-gopuram gold border, lamp (deepam) flicker
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Phone, X, Clock, MapPin } from 'lucide-react';
import ammavaruImg from '../assets/header-logo.webp';
import { TEMPLE } from '../data';
import Phrase from './Phrase';
import Deepam from './Deepam';
import LanguageSwitcher from './LanguageSwitcher';

const NAV_LEFT = [
  { href: '/#deities', label: 'Deities', te: 'దేవతలు' },
  { href: '/#gallery', label: 'Gallery', te: 'గ్యాలరీ' },
  { href: '/sevas', label: 'Sevas', te: 'సేవలు' },
];
const NAV_RIGHT = [
  { href: '/#timings', label: 'Timings', te: 'సమయాలు' },
  { href: '/#location', label: 'Location', te: 'చిరునామా' },
  { href: '/donate', label: 'Donate', te: 'విరాళం' },
  { href: '/my-bookings', label: 'My Bookings', te: 'నా బుకింగ్స్' },
];
const ALL_LINKS = [...NAV_LEFT, ...NAV_RIGHT];

const MANTRA = 'ॐ ऐं ह्रीं श्रीं  ·  శ్రీ మాత్రే నమః  ·  ॐ श्री ललिता त्रिपुरसुन्दर्यै नमः  ·  శ్రీ మాతా శరణం మమ  ·  ';

/** Eight-petal Sri Chakra-style ornament (nested triangles in a lotus ring). */
function SriChakra({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 16 });
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="0.7">
      <circle r="48" /><circle r="45" strokeDasharray="1 2.2" />
      {petals.map((_, i) => (
        <path key={i} transform={`rotate(${i * 22.5})`} d="M0 -45 C 5 -38, 5 -33, 0 -29 C -5 -33, -5 -38, 0 -45Z" />
      ))}
      <circle r="28" />
      <path d="M0 -24 L21 12 L-21 12Z" /><path d="M0 24 L21 -12 L-21 -12Z" />
      <path d="M0 -15 L13 8 L-13 8Z" /><path d="M0 15 L13 -8 L-13 -8Z" />
      <circle r="2" fill="currentColor" />
    </svg>
  );
}

/** Row of small temple-gopuram silhouettes used as the gold border under the header. */
function TempleBorder() {
  return (
    <div aria-hidden className="h-[10px] w-full text-spiritual-gold"
      style={{
        background: 'linear-gradient(90deg, transparent, #D4AF37 15%, #f6dd8a 50%, #D4AF37 85%, transparent) bottom/100% 2px no-repeat',
      }}>
      <svg width="100%" height="10" preserveAspectRatio="none">
        <defs>
          <pattern id="lp-gopuram" width="22" height="10" patternUnits="userSpaceOnUse">
            <path d="M3 10 L6 6 L8 6 L9 3 L11 0 L13 3 L14 6 L16 6 L19 10Z" fill="currentColor" opacity="0.55" />
          </pattern>
        </defs>
        <rect width="100%" height="10" fill="url(#lp-gopuram)" />
      </svg>
    </div>
  );
}

function todaysTimings() {
  return TEMPLE.timings.map(t => `${t.label} ${t.value}`).join('  ·  ');
}

export default function SiteHeaderV2() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkCls = 'group relative px-3 py-2 font-ui text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4a1b14] hover:text-sacred-red transition-colors';
  const NavLink = ({ l }: { l: typeof ALL_LINKS[number] }) => (
    <a href={l.href} className={linkCls}>
      <span className="block text-center">{l.label}</span>
      <span className="block text-center text-[10px] normal-case tracking-normal font-normal text-[#8a6d12] leading-tight">{l.te}</span>
      <span className="absolute left-3 right-3 -bottom-0.5 h-[2px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-spiritual-gold to-transparent transition-transform duration-300 group-hover:scale-x-100" />
    </a>
  );

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <style>{`
        @keyframes lp-eq { from { transform: scaleY(0.25) } to { transform: scaleY(1) } }
        @keyframes lp-glow { from { opacity: .6; transform: scale(.94) } to { opacity: 1; transform: scale(1.06) } }
        @keyframes lp-flame2 { 0% { transform: scale(1,1) rotate(-1.5deg) } 50% { transform: scale(.94,1.06) rotate(1.5deg) } 100% { transform: scale(1.03,.97) rotate(-.5deg) } }
        @keyframes lp-flame { from { transform: translateX(-50%) scale(1, 1) rotate(-2deg) } to { transform: translateX(-50%) scale(0.9, 1.12) rotate(2deg) } }
        @keyframes lp-spin { to { transform: rotate(360deg) } }
        @keyframes lp-mantra { to { transform: translateX(-50%) } }
        @media (prefers-reduced-motion: reduce) { .lp-anim { animation: none !important } }
      `}</style>

      {/* ── Mantra strip ───────────────────────────────────────────── */}
      <div className={`relative overflow-hidden bg-gradient-to-r from-[#4a0f0c] via-[#7a1f18] to-[#4a0f0c] text-[#f6dd8a] transition-[max-height,opacity] duration-300 ${scrolled ? 'max-h-0 opacity-0' : 'max-h-9 opacity-100'}`}>
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 font-ui text-[10.5px] tracking-wide shrink-0">
            <Clock size={12} /> <span className="truncate max-w-[330px]">{todaysTimings()}</span>
          </div>
          <div className="relative flex-1 overflow-hidden whitespace-nowrap [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
            <div className="lp-anim inline-block font-serif text-[15px] tracking-wider" style={{ animation: 'lp-mantra 40s linear infinite', width: 'max-content' }}>
              <span>{MANTRA.repeat(3)}</span><span>{MANTRA.repeat(3)}</span>
            </div>
          </div>
          <a href={`tel:${TEMPLE.phone.replace(/[^\d+]/g, '')}`} className="hidden sm:inline-flex items-center gap-1.5 font-ui text-[10.5px] font-medium shrink-0 hover:text-white">
            <Phone size={12} /> {TEMPLE.phone}
          </a>
        </div>
      </div>

      {/* ── Main bar ───────────────────────────────────────────────── */}
      <div className={`relative transition-all duration-300 bg-[linear-gradient(180deg,#fffdf8,#fbf1dd)] ${scrolled ? 'shadow-[0_10px_30px_-12px_rgba(90,20,10,0.45)]' : ''}`}>
        {/* soft haldi glow behind the medallion */}
        <div aria-hidden className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,175,55,0.28),transparent_55%)]" />
        <div className={`relative max-w-[88rem] mx-auto px-4 flex items-center gap-3 transition-all duration-300 ${scrolled ? 'h-[60px]' : 'h-[84px]'}`}>

          {/* Brand: Sri Chakra-ringed medallion + name */}
          <a href="/" aria-label={TEMPLE.name} className="flex items-center gap-3 min-w-0 shrink-0">
            <span className={`relative grid place-items-center shrink-0 transition-all duration-300 ${scrolled ? 'w-11 h-11' : 'w-[58px] h-[58px]'}`}>
              <SriChakra className="lp-anim absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] text-spiritual-gold/80" />
              <span aria-hidden className="absolute inset-0 rounded-full bg-gradient-to-br from-[#f6dd8a] via-spiritual-gold to-[#8a6d12]" />
              <img src={ammavaruImg} alt="" className="relative w-[calc(100%-6px)] h-[calc(100%-6px)] rounded-full object-cover object-[50%_35%] border-2 border-[#fffdf8]" />
            </span>
            <span className="min-w-0 ml-1">
              <span className="block font-serif text-[19px] sm:text-[21px] font-bold leading-tight text-[#4a1b14] truncate">{TEMPLE.name}</span>
              <span className="block text-[12px] text-sacred-red leading-tight truncate">{TEMPLE.teluguName}</span>
            </span>
          </a>
          <style>{`.lp-anim { animation: lp-spin 60s linear infinite }`}</style>

          <nav className="hidden lg:flex items-center justify-center flex-1 min-w-0" aria-label="Primary">
            {ALL_LINKS.map(l => <NavLink key={l.href} l={l} />)}
          </nav>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <a href="/book" className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-b from-[#b8342a] to-[#8a1f17] text-white border border-spiritual-gold/70 shadow-[0_6px_18px_-6px_rgba(160,45,35,0.7)] hover:brightness-110 font-ui text-[11px] font-semibold tracking-[0.15em] uppercase transition">
              <Deepam size={22} className="-my-1" /><Phrase k="bookSeva" />
            </a>
            <button type="button" onClick={() => setOpen(o => !o)} aria-label="Menu" aria-expanded={open}
              className="lg:hidden p-2 rounded-xl border border-spiritual-gold/50 bg-white text-[#4a1b14]">
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        <TempleBorder />
      </div>

      {/* ── Mobile drawer ──────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            className="lg:hidden bg-[#fffdf8] border-t border-spiritual-gold/40 px-4 py-4 shadow-xl max-h-[calc(100vh-110px)] overflow-y-auto">
            <div className="grid gap-1">
              {ALL_LINKS.map(l => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between px-3 py-3 rounded-lg font-ui text-xs font-semibold tracking-[0.15em] uppercase text-[#4a1b14] hover:bg-spiritual-gold/10">
                  {l.label}<span className="text-[11px] normal-case tracking-normal font-normal text-[#8a6d12]">{l.te}</span>
                </a>
              ))}
              <a href="/book" onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-sacred-red text-white font-ui text-xs font-semibold tracking-[0.15em] uppercase">
                <Phrase k="bookSeva" />
              </a>
            </div>
            <div className="mt-4 pt-4 border-t border-spiritual-gold/30 space-y-3">
              <p className="flex items-center gap-2 text-[11px] text-stone-600"><Clock size={12} />{todaysTimings()}</p>
              <p className="flex items-center gap-2 text-[11px] text-stone-600"><MapPin size={12} />{TEMPLE.addressLines.join(', ')}</p>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
