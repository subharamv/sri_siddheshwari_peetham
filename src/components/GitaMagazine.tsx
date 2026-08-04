import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, animate as fmAnimate } from 'motion/react';
import { gsap } from 'gsap';
import { X, ChevronLeft, ChevronRight, BookOpen, Loader2, Search, Play, Pause, ArrowLeft } from 'lucide-react';
import gitaBg from '../assets/gita-magazine/bhagavad-gita-21x9-2304x990.webp';

/* ── Types ─────────────────────────────────────────────────── */

interface GitaChapter {
  chapter_number: number;
  verses_count: number;
  name: string;
  translation: string;
  transliteration: string;
  meaning: { en: string; hi: string };
  summary: { en: string; hi: string };
}

interface GitaVerse {
  _id: string;
  chapter: number;
  verse: number;
  slok: string;
  transliteration: string;
  siva?: { author: string; et?: string; ec?: string };
  chinmay?: { author: string; hc?: string };
  purohit?: { author: string; et?: string };
  tej?: { author: string; ht?: string };
  san?: { author: string; et?: string };
  adi?: { author: string; et?: string };
  gambir?: { author: string; et?: string };
  rams?: { author: string; ht?: string; hc?: string };
  raman?: { author: string; sc?: string; et?: string };
  abhinav?: { author: string; sc?: string; et?: string };
  sankar?: { author: string; ht?: string; sc?: string; et?: string };
  jaya?: { author: string; sc?: string };
  vallabh?: { author: string; sc?: string };
  ms?: { author: string; sc?: string };
  srid?: { author: string; sc?: string };
  dhan?: { author: string; sc?: string };
  venkat?: { author: string; sc?: string };
  puru?: { author: string; sc?: string };
  neel?: { author: string; sc?: string };
  madhav?: { author: string; sc?: string };
  anand?: { author: string; sc?: string };
  prabhu?: { author: string; et?: string; ec?: string };
  sankara?: { author?: string; et?: string };
  madhusudan?: { author?: string; et?: string };
}

// Helper: get English translation from a verse object
function getEnglishTranslation(v: GitaVerse): string {
  return v.siva?.et || v.purohit?.et || v.prabhu?.et || v.san?.et || v.adi?.et || v.gambir?.et || v.raman?.et || v.abhinav?.et || v.sankar?.et || v.sankara?.et || v.madhusudan?.et || '';
}

function getEnglishCommentary(v: GitaVerse): string {
  return v.siva?.ec || v.prabhu?.ec || '';
}

/* ── Helpers ────────────────────────────────────────────────── */

const API_BASE = 'https://vedicscriptures.github.io';

async function fetchChapters(): Promise<GitaChapter[]> {
  const res = await fetch(`${API_BASE}/chapters`);
  if (!res.ok) throw new Error('Failed to fetch chapters');
  return res.json();
}

async function fetchVerse(ch: number, sl: number): Promise<GitaVerse> {
  const res = await fetch(`${API_BASE}/slok/${ch}/${sl}`);
  if (!res.ok) throw new Error(`Failed to fetch slok ${ch}.${sl}`);
  return res.json();
}

const CHAPTER_COLORS = [
  'from-amber-800/40 to-neutral-900', 'from-sacred-red/30 to-neutral-900',
  'from-emerald-800/30 to-neutral-900', 'from-blue-800/30 to-neutral-900',
  'from-purple-800/30 to-neutral-900', 'from-rose-800/30 to-neutral-900',
  'from-cyan-800/30 to-neutral-900', 'from-orange-800/30 to-neutral-900',
  'from-teal-800/30 to-neutral-900', 'from-pink-800/30 to-neutral-900',
  'from-indigo-800/30 to-neutral-900', 'from-lime-800/30 to-neutral-900',
  'from-violet-800/30 to-neutral-900', 'from-fuchsia-800/30 to-neutral-900',
  'from-yellow-800/30 to-neutral-900', 'from-red-800/30 to-neutral-900',
  'from-sky-800/30 to-neutral-900', 'from-stone-800/30 to-neutral-900',
];

const CHAPTER_EMOJIS = [
  '🙏', '📿', '⚔️', '🧠', '🕊️', '🧘', '🔍', '♾️', '👁️', '✨',
  '🌈', '💖', '🌿', '🔥', '🌊', '🎭', '🌅', '🕉️',
];

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: '1-30', label: '1–30 verses' },
  { value: '31-50', label: '31–50 verses' },
  { value: '51+', label: '51+ verses' },
];

const ITEMS_PER_PAGE = 9;

/* ── Particles ──────────────────────────────────────────────── */

function Particles() {
  const smallDots = Array.from({ length: 30 }, (_, i) => ({
    id: i, x: Math.random() * 100, delay: i * 0.1,
    size: 2 + Math.random() * 4, duration: 4 + Math.random() * 5,
  }));
  const largeDots = Array.from({ length: 10 }, (_, i) => ({
    id: 100 + i, x: Math.random() * 100, delay: i * 0.2,
    size: 6 + Math.random() * 6, duration: 8 + Math.random() * 6,
  }));
  const allDots = [...smallDots, ...largeDots];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Glow aura */}
      <motion.div
        className="absolute inset-0 opacity-30"
        animate={{ opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.2) 0%, transparent 60%)' }}
      />
      {allDots.map(p => (
        <motion.div
          key={p.id} className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            width: p.size, height: p.size,
            background: `radial-gradient(circle, rgba(212,175,55,${p.size > 6 ? 0.8 : 0.4}), transparent)`,
            boxShadow: p.size > 6 ? '0 0 14px rgba(212,175,55,0.6), 0 0 40px rgba(212,175,55,0.2)' : undefined,
          }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: ['0%', '115vh'], opacity: [0, 0.9, 0.5, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

/* ── Book Page Components ───────────────────────────────────── */

function LeftPage({ verse }: { verse: GitaVerse }) {
  const sanskritLines = verse.slok.split('\n').filter(Boolean);
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#1a1510] to-[#1a1510] p-6 md:p-8 lg:p-10 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <span className="font-ui text-[9px] tracking-widest uppercase text-sacred-red/50 font-semibold">
          Verse {verse.verse}
        </span>
      </div>
      <div className="flex-1 flex flex-col justify-center overflow-y-auto min-h-0">
        <div className="mb-4">
          <span className="text-spiritual-gold/20 text-xs font-serif block text-center mb-3">śrīmad bhagavad gītā</span>
          <div className="font-serif text-warm-cream/90 leading-relaxed space-y-2 text-center">
            {sanskritLines.map((line, i) => (
              <p key={i} className="text-[clamp(0.85rem,2vw,1.5rem)]" style={{ fontFamily: "'Noto Sans Devanagari', 'Cormorant Garamond', serif" }}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="text-center mt-2 shrink-0">
        <span className="text-spiritual-gold/8 text-lg font-serif">॥</span>
      </div>
    </div>
  );
}

function RightPage({ verse, pageNum, totalPages }: { verse: GitaVerse; pageNum: number; totalPages: number }) {
  const translitLines = verse.transliteration.split('\n').filter(Boolean);
  const translation = getEnglishTranslation(verse);
  const commentary = getEnglishCommentary(verse);

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#1a1510] to-[#1a1510] p-6 md:p-8 lg:p-10 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <span className="font-ui text-[9px] tracking-widest uppercase text-sacred-red/50 font-semibold">
          Chapter {verse.chapter}
        </span>
        <span className="font-ui text-[9px] tracking-wider text-warm-cream/15">
          {pageNum} / {totalPages}
        </span>
      </div>
      <div className="flex-1 flex flex-col justify-center overflow-y-auto min-h-0">
        {/* Transliteration */}
        <div className="mb-5">
          <span className="font-ui text-[8px] tracking-widest uppercase text-warm-cream/20 mb-2 block text-center">Transliteration</span>
          <div className="font-serif text-warm-cream/50 text-sm md:text-base italic leading-relaxed text-center">
            {translitLines.map((line, i) => <p key={i}>{line}</p>)}
          </div>
        </div>

        <div className="w-12 h-px bg-spiritual-gold/20 mx-auto mb-5 shrink-0" />

        {/* Translation */}
        {translation && (
          <div className="text-center">
            <span className="font-ui text-[8px] tracking-widest uppercase text-spiritual-gold/40 mb-2 block">
              Translation
            </span>
            <p className="font-sans text-warm-cream/70 text-sm md:text-base leading-relaxed max-w-md mx-auto">
              {translation}
            </p>
          </div>
        )}

        {/* Commentary */}
        {commentary && (
          <div className="mt-4 pt-4 border-t border-warm-cream/5 text-center">
            <span className="font-ui text-[7px] tracking-widest uppercase text-warm-cream/15 mb-1 block">Commentary</span>
            <p className="font-sans text-warm-cream/30 text-xs leading-relaxed max-w-sm mx-auto line-clamp-6">
              {commentary}
            </p>
          </div>
        )}
      </div>
      <div className="text-center mt-2 shrink-0">
        <span className="text-spiritual-gold/8 text-sm font-serif">ॐ</span>
      </div>
    </div>
  );
}

/* ── LoadingSpinner ─────────────────────────────────────────── */

function MobilePage({ verse, pageNum, totalPages, selectedChapter }: { verse: GitaVerse; pageNum: number; totalPages: number; selectedChapter: GitaChapter | null }) {
  const sanskritLines = verse.slok.split('\n').filter(Boolean);
  const translitLines = verse.transliteration.split('\n').filter(Boolean);
  const translation = getEnglishTranslation(verse);
  const commentary = getEnglishCommentary(verse);

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#1a1510] to-[#1a1510] p-5 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <span className="font-ui text-[10px] tracking-widest uppercase text-sacred-red/60 font-semibold">
          Verse {verse.verse}
        </span>
        {selectedChapter && (
          <span className="font-ui text-[9px] tracking-wider text-warm-cream/20">
            Ch.{selectedChapter.chapter_number} · {pageNum}/{totalPages}
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-center overflow-y-auto min-h-0">
        {/* Sanskrit */}
        <div className="mb-3 shrink-0">
          <div className="font-serif text-warm-cream/90 leading-relaxed space-y-1.5 text-center">
            {sanskritLines.map((line, i) => (
              <p key={i} className="text-[clamp(0.9rem,4.5vw,1.3rem)]" style={{ fontFamily: "'Noto Sans Devanagari', 'Cormorant Garamond', serif" }}>
                {line}
              </p>
            ))}
          </div>
        </div>

        <div className="w-10 h-px bg-spiritual-gold/15 mx-auto mb-3" />

        {/* Transliteration */}
        {translitLines.length > 0 && (
          <div className="mb-3">
            <div className="font-serif text-warm-cream/45 text-xs italic leading-relaxed text-center">
              {translitLines.map((line, i) => <p key={i}>{line}</p>)}
            </div>
          </div>
        )}

        {/* Translation */}
        {translation && (
          <div className="text-center mb-2">
            <p className="font-sans text-warm-cream/65 text-xs leading-relaxed max-w-xs mx-auto">
              {translation}
            </p>
          </div>
        )}

        {/* Commentary */}
        {commentary && (
          <div className="pt-2 border-t border-warm-cream/5 text-center">
            <p className="font-sans text-warm-cream/25 text-[11px] leading-relaxed line-clamp-4">
              {commentary}
            </p>
          </div>
        )}
      </div>

      <div className="text-center shrink-0 pt-1">
        <span className="text-spiritual-gold/15 text-xs font-serif">ॐ</span>
      </div>
    </div>
  );
}

function LoadingSpinner({ count = 18 }: { count?: number }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <Loader2 size={28} className="animate-spin text-spiritual-gold/60" />
      <p className="font-ui text-xs tracking-widest text-warm-cream/30 uppercase">Loading verses…</p>
      <div className="flex gap-1.5 flex-wrap justify-center max-w-[200px]">
        {Array.from({ length: Math.min(count, 50) }).map((_, i) => (
          <motion.div
            key={i} className="w-1 h-1 rounded-full bg-spiritual-gold/30"
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: 1.5, delay: i * 0.05, repeat: Infinity }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Main Component ─────────────────────────────────────────── */

interface GitaMagazineProps {
  onClose: () => void;
}

export default function GitaMagazine({ onClose }: GitaMagazineProps) {
  const [chapters, setChapters] = useState<GitaChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<GitaChapter | null>(null);
  const [verses, setVerses] = useState<GitaVerse[]>([]);
  const [loadingVerses, setLoadingVerses] = useState(false);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [verseFilter, setVerseFilter] = useState('all');
  const [chapterPage, setChapterPage] = useState(0);
  const [view, setView] = useState<'cover' | 'reading'>('cover');
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState<1 | -1>(1);
  const [autoFlip, setAutoFlip] = useState(false);
  const autoFlipRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const flippingRef = useRef(false);
  const spreadRef = useRef(currentSpread);
  useEffect(() => {
    spreadRef.current = currentSpread;
  });
  const versesRef = useRef(verses);
  useEffect(() => {
    versesRef.current = verses;
  });
  const flipAngle = useMotionValue(0);
  const dragStartX = useRef(0);
  const isDraggingRef = useRef(false);
  const [isMobile, setIsMobile] = useState(false);

  const coverScrollRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const readingHeaderRef = useRef<HTMLDivElement>(null);
  const readingBookRef = useRef<HTMLDivElement>(null);
  const readingBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ── GSAP mount entrance animation ──
  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Overlay: scale + fade in
    if (overlayRef.current) {
      gsap.set(overlayRef.current, { opacity: 0, scale: 0.92 });
      tl.to(overlayRef.current, { opacity: 1, scale: 1, duration: 0.6 }, 0);
    }

    // Close button: fly in from right
    if (closeBtnRef.current) {
      gsap.set(closeBtnRef.current, { opacity: 0, x: 30 });
      tl.to(closeBtnRef.current, { opacity: 1, x: 0, duration: 0.5 }, 0.15);
    }

    // Hero content: staggered entrance
    if (heroContentRef.current) {
      const heroChildren = heroContentRef.current.querySelectorAll('.gsap-hero-item');
      if (heroChildren.length > 0) {
        gsap.set(heroChildren, { opacity: 0, y: 28 });
        tl.to(heroChildren, {
          opacity: 1, y: 0, duration: 0.7,
          stagger: 0.1, ease: 'power2.out',
        }, 0.2);
      }
    }

    // Search bar: fade + slide up
    if (searchRef.current) {
      gsap.set(searchRef.current, { opacity: 0, y: 16 });
      tl.to(searchRef.current, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.6);
    }

    return () => { tl.kill(); };
  }, []);

  // ── View switch animation (cover ↔ reading) ──
  useEffect(() => {
    if (view === 'reading') {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (readingHeaderRef.current) {
        gsap.set(readingHeaderRef.current, { opacity: 0, y: -20 });
        tl.to(readingHeaderRef.current, { opacity: 1, y: 0, duration: 0.4 }, 0);
      }
      if (readingBookRef.current) {
        gsap.set(readingBookRef.current, { opacity: 0, y: 30, scale: 0.97 });
        tl.to(readingBookRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.5 }, 0.1);
      }
      if (readingBottomRef.current) {
        gsap.set(readingBottomRef.current, { opacity: 0, y: 20 });
        tl.to(readingBottomRef.current, { opacity: 1, y: 0, duration: 0.4 }, 0.25);
      }
      return () => { tl.kill(); };
    }
  }, [view]);

  // ── Chapter cards stagger animation when chapters load ──
  useEffect(() => {
    if (!loading && chapters.length > 0 && gridRef.current) {
      const cards = gridRef.current.querySelectorAll('.gsap-chapter-card');
      if (cards.length > 0) {
        gsap.set(cards, { opacity: 0, y: 24 });
        gsap.to(cards, {
          opacity: 1, y: 0, duration: 0.5,
          stagger: 0.04, ease: 'power2.out',
          delay: 0.15,
        });
      }
    }
  }, [loading, chapters]);

  // On Windows/Chrome, position:fixed containers don't receive native wheel
  // scroll — the browser routes the event to the document instead. We attach
  // a non-passive native listener directly on the cover scroll container and
  // call scrollBy() explicitly so the chapter list always scrolls correctly.
  useEffect(() => {
    const el = coverScrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const multiplier = e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 300 : 1;
      el.scrollBy({ top: e.deltaY * multiplier, behavior: 'auto' });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [view]); // re-attach when view toggles and the div remounts

  // Prevent any background element from scrolling while the magazine is open.
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => e.preventDefault();
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  // Lock body scroll on mount
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, []);

  // Fetch chapters
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setChapters(await fetchChapters());
      } catch {
        setError('Failed to load Gita chapters. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);



  // Filter chapters by search + verse count
  const filteredChapters = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return chapters.filter(ch => {
      // Search match
      if (searchQuery) {
        const matchesSearch =
          ch.name.toLowerCase().includes(q) ||
          ch.translation.toLowerCase().includes(q) ||
          ch.transliteration.toLowerCase().includes(q) ||
          ch.meaning.en.toLowerCase().includes(q) ||
          ch.chapter_number.toString().includes(q);
        if (!matchesSearch) return false;
      }
      // Verse count filter
      if (verseFilter === '1-30') return ch.verses_count <= 30;
      if (verseFilter === '31-50') return ch.verses_count >= 31 && ch.verses_count <= 50;
      if (verseFilter === '51+') return ch.verses_count >= 51;
      return true;
    });
  }, [chapters, searchQuery, verseFilter]);

  // Paginated slice
  const totalFilteredPages = Math.max(1, Math.ceil(filteredChapters.length / ITEMS_PER_PAGE));
  const safePage = Math.min(chapterPage, totalFilteredPages - 1);
  const paginatedChapters = useMemo(() =>
    filteredChapters.slice(safePage * ITEMS_PER_PAGE, (safePage + 1) * ITEMS_PER_PAGE),
    [filteredChapters, safePage]
  );

  // Reset page when filters change
  useEffect(() => { setChapterPage(0); }, [searchQuery, verseFilter]);

  // Select chapter & fetch verses
  const selectChapter = async (chapter: GitaChapter) => {
    setSelectedChapter(chapter);
    setLoadingVerses(true);
    setView('reading');
    setCurrentSpread(0);
    setVerses([]);
    try {
      const fetched: GitaVerse[] = [];
      const verseNumbers = Array.from({ length: chapter.verses_count }, (_, i) => i + 1);
      for (let i = 0; i < verseNumbers.length; i += 10) {
        const results = await Promise.allSettled(
          verseNumbers.slice(i, i + 10).map(v => fetchVerse(chapter.chapter_number, v))
        );
        for (const r of results) {
          if (r.status === 'fulfilled') fetched.push(r.value);
        }
      }
      if (fetched.length === 0) throw new Error('No verses could be loaded');
      setVerses(fetched);
    } catch {
      setError(`Failed to load verses for Chapter ${chapter.chapter_number}`);
    } finally {
      setLoadingVerses(false);
    }
  };

  const goBackToChapters = () => {
    setView('cover');
    setSelectedChapter(null);
    setVerses([]);
    setCurrentSpread(0);
    stopAutoFlip();
  };

  const totalSpreads = verses.length;
  const isFirst = currentSpread === 0;
  const isLast = currentSpread >= totalSpreads - 1;
  const currentVerse = verses[currentSpread];

  // ── 3D page turn using motion value ──
  const turnPage = useCallback((dir: 1 | -1) => {
    if (flippingRef.current) return;
    const next = spreadRef.current + dir;
    if (next < 0 || next >= versesRef.current.length) return;
    flippingRef.current = true;
    setIsFlipping(true);
    setFlipDir(dir);
    flipAngle.set(0);
    fmAnimate(flipAngle, dir === 1 ? -180 : 180, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        setCurrentSpread(next);
        setIsFlipping(false);
        flippingRef.current = false;
      },
    });
  }, [flipAngle]);

  const goNext = () => { stopAutoFlip(); turnPage(1); };
  const goPrev = () => { stopAutoFlip(); turnPage(-1); };

  // ── Drag-to-Flip (pointer events) ──
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (flippingRef.current || isFlipping) return;
    dragStartX.current = e.clientX;
    isDraggingRef.current = true;
  }, [isFlipping]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const deltaX = e.clientX - dragStartX.current;
    if (Math.abs(deltaX) >= 40) {
      if (deltaX < 0) turnPage(1);
      else turnPage(-1);
    }
  }, [turnPage]);

  // ── Auto flip ──
  const stopAutoFlip = useCallback(() => {
    if (autoFlipRef.current) { clearInterval(autoFlipRef.current); autoFlipRef.current = null; }
    setAutoFlip(false);
  }, []);

  const startAutoFlip = useCallback(() => {
    stopAutoFlip();
    setAutoFlip(true);
    autoFlipRef.current = setInterval(() => {
      if (spreadRef.current >= versesRef.current.length - 1) {
        stopAutoFlip();
        return;
      }
      turnPage(1);
    }, 5000);
  }, [stopAutoFlip, turnPage]);

  const toggleAutoFlip = () => {
    if (autoFlip) stopAutoFlip();
    else startAutoFlip();
  };

  useEffect(() => () => stopAutoFlip(), [stopAutoFlip]);

  // Keyboard
  const keyboardHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyboardHandlerRef.current = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
    else if (e.key === ' ') { e.preventDefault(); toggleAutoFlip(); }
    else if (e.key === 'Escape') {
      if (view === 'reading') goBackToChapters();
      else onClose();
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => keyboardHandlerRef.current(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);



  const totalChapters = chapters.length;

  // ── Render ────────────────────────────────────────────────────────

  return (
    <motion.div
      ref={overlayRef}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[300] flex flex-col"
      style={{ background: '#0a0806' }}
    >
      {/* Close button (always visible) */}
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        className="absolute top-[90px] md:top-10 right-3 md:right-5 z-[999] w-10 h-10 flex items-center justify-center rounded-full bg-[#A02D23] text-warm-cream hover:bg-red-700 active:bg-red-800 active:scale-90 transition-all shadow-lg shadow-black/40"
      >
        <X size={18} />
      </button>

      {/* ── COVER VIEW ── */}
      {view === 'cover' && (
        <div ref={coverScrollRef} className="flex-1 overflow-y-auto gita-magazine-scrollbar min-h-0">
          {/* Hero */}
          <div ref={heroRef} className="relative min-h-[50vh] flex items-center justify-center overflow-hidden border-b border-warm-cream/5">
            <Particles />
            {/* Background image */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${gitaBg}")` }}
            />
            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-[#0a0806]/60" />
            <div className="absolute inset-0 opacity-20" style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(212,175,55,0.15) 0%, transparent 70%)' }} />
            {/* Gradient shadow: strong at bottom, fades upward */}
            <div className="absolute inset-0 z-[5] pointer-events-none" style={{
              background: 'linear-gradient(0deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.25) 40%, transparent 70%)',
            }} />
            <div ref={heroContentRef} className="relative z-10 text-center px-4 py-20">
              <motion.div
                initial={{ opacity: 0, scale: 0.3, rotate: -6, y: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="mb-6"
                style={{ marginTop: '35px' }}
              >
                <motion.span
                  className="text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block"
                  animate={{ opacity: [0.25, 0.4, 0.25] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                >
                  ॐ
                </motion.span>
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
                className="font-serif text-5xl md:text-7xl font-bold text-warm-cream tracking-tight"
              >
                Bhagavad Gītā
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
                className="mt-4 font-serif text-xl md:text-2xl text-spiritual-gold/60 italic"
              >
                The Song of the Lord
              </motion.p>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
                className="mt-2 font-ui text-xs tracking-widest text-warm-cream/30 uppercase"
              >
                {totalChapters} Chapters · 700 Verses
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
                className="flex items-center justify-center gap-8 mt-8"
              >
                <div className="text-center">
                  <p className="font-serif text-3xl font-bold text-spiritual-gold">{totalChapters}</p>
                  <p className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/30 mt-1">Chapters</p>
                </div>
                <div className="w-px h-10 bg-warm-cream/10" />
                <div className="text-center">
                  <p className="font-serif text-3xl font-bold text-spiritual-gold">700</p>
                  <p className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/30 mt-1">Verses</p>
                </div>
                <div className="w-px h-10 bg-warm-cream/10" />
                <div className="text-center">
                  <p className="font-serif text-3xl font-bold text-spiritual-gold">18</p>
                  <p className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/30 mt-1">Yogas</p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Search */}
          <div ref={searchRef} className="max-w-2xl mx-auto px-4 pt-8 pb-4">
            <div className="relative">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-cream/30" />
              <input type="text" placeholder="Search chapters…" value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-warm-cream/5 border border-warm-cream/10 rounded-full py-3 pl-10 pr-4 text-sm text-warm-cream/80 placeholder-warm-cream/25 outline-none focus:border-spiritual-gold/40 transition-all"
              />
            </div>
          </div>

          {/* Loading / Error / Grid */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={24} className="animate-spin text-spiritual-gold/60" />
              <span className="ml-3 font-ui text-xs tracking-widest text-warm-cream/40 uppercase">Loading Gita…</span>
            </div>
          )}
          {error && !loading && (
            <div className="text-center py-20 px-4">
              <p className="text-sacred-red/70 font-serif text-lg mb-2">ॐ</p>
              <p className="text-warm-cream/50 text-sm">{error}</p>
              <button onClick={() => window.location.reload()}
                className="mt-4 px-6 py-2 rounded-full bg-sacred-red/20 text-sacred-red font-ui text-xs tracking-widest uppercase hover:bg-sacred-red/30 transition-all"
              >Retry</button>
            </div>
          )}
          {!loading && (
            <div className="max-w-6xl mx-auto px-4 pb-20">
              {/* Filter chips */}
              <div className="flex flex-wrap gap-2 mb-6 justify-center">
                {FILTER_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setVerseFilter(opt.value)}
                    className={`px-4 py-1.5 rounded-full border text-[11px] font-ui tracking-wider transition-all ${
                      verseFilter === opt.value
                        ? 'bg-spiritual-gold/20 border-spiritual-gold/40 text-spiritual-gold'
                        : 'bg-transparent border-warm-cream/10 text-warm-cream/40 hover:border-warm-cream/30 hover:text-warm-cream/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/20 mb-6 text-center">
                {searchQuery || verseFilter !== 'all'
                  ? `${filteredChapters.length} chapter${filteredChapters.length !== 1 ? 's' : ''} found`
                  : 'Select a chapter to begin reading'}
              </p>

              {/* Chapter grid */}
              <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedChapters.map((ch, idx) => (
                  <motion.button key={ch.chapter_number}
                    className="group relative text-left rounded-2xl border border-warm-cream/8 overflow-hidden hover:border-spiritual-gold/30 transition-all duration-300 bg-neutral-900/50"
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.03, 0.5) }}
                    onClick={() => selectChapter(ch)}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${CHAPTER_COLORS[(ch.chapter_number - 1) % CHAPTER_COLORS.length]} opacity-60 group-hover:opacity-100 transition-opacity duration-500`} />
                    <div className="relative z-10 p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl">{CHAPTER_EMOJIS[(ch.chapter_number - 1) % CHAPTER_EMOJIS.length]}</span>
                        <span className="font-ui text-[9px] tracking-widest uppercase text-spiritual-gold/60 bg-spiritual-gold/10 px-2.5 py-1 rounded-full border border-spiritual-gold/20">{ch.verses_count} verses</span>
                      </div>
                      <h3 className="font-serif text-lg font-bold text-warm-cream mb-1 group-hover:text-spiritual-gold transition-colors">
                        {ch.translation || `Chapter ${ch.chapter_number}`}
                      </h3>
                      <p className="font-serif text-sm text-warm-cream/50 italic mb-2 line-clamp-1">{ch.transliteration}</p>
                      <p className="font-sans text-xs text-warm-cream/40 leading-relaxed line-clamp-2">{ch.meaning.en}</p>
                      <div className="mt-3 pt-3 border-t border-warm-cream/5 flex items-center justify-between">
                        <span className="font-ui text-[10px] tracking-wider text-warm-cream/20">Chapter {ch.chapter_number}</span>
                        <ChevronRight size={14} className="text-warm-cream/20 group-hover:text-spiritual-gold/60 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Empty state */}
              {paginatedChapters.length === 0 && !loading && (
                <div className="text-center py-16">
                  <BookOpen size={40} className="mx-auto mb-4 text-warm-cream/20" />
                  <p className="text-warm-cream/30 font-ui text-xs tracking-widest uppercase">No chapters match your search</p>
                </div>
              )}

              {/* Pagination */}
              {totalFilteredPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    onClick={() => setChapterPage(p => Math.max(0, p - 1))}
                    disabled={safePage === 0}
                    className="w-8 h-8 flex items-center justify-center rounded-full border border-warm-cream/10 text-warm-cream/40 hover:text-warm-cream hover:border-warm-cream/30 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: totalFilteredPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setChapterPage(i)}
                      className={`w-8 h-8 rounded-full font-ui text-[11px] tracking-wider transition-all ${
                        safePage === i
                          ? 'bg-spiritual-gold/20 text-spiritual-gold border border-spiritual-gold/40'
                          : 'bg-transparent text-warm-cream/40 border border-warm-cream/10 hover:border-warm-cream/30'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setChapterPage(p => Math.min(totalFilteredPages - 1, p + 1))}
                    disabled={safePage >= totalFilteredPages - 1}
                    className="w-8 h-8 flex items-center justify-center rounded-full border border-warm-cream/10 text-warm-cream/40 hover:text-warm-cream hover:border-warm-cream/30 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="border-t border-warm-cream/5 py-8 px-4">
            <p className="text-center font-ui text-[9px] tracking-wider text-warm-cream/15">
              Source: vedicscriptures.github.io · Translations by Swami Sivananda
            </p>
          </div>
        </div>
      )}

      {/* ── FLIPBOOK READING VIEW ── */}
      {view === 'reading' && (
        <div className="flex-1 flex flex-col">
          {/* Top header bar — fills the space, shows chapter name */}
          <div ref={readingHeaderRef} className="shrink-0 relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #1a1510 0%, #0a0806 100%)' }}>
            <div className="absolute inset-0 opacity-10" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.15) 0%, transparent 70%)' }} />
            <div className="relative z-10 flex items-center justify-between px-4 md:px-6 h-14 md:h-16">
              <button onClick={goBackToChapters}
                className="flex items-center gap-1.5 text-warm-cream/40 hover:text-warm-cream transition-colors"
              >
                <ArrowLeft size={15} />
                <span className="font-ui text-[9px] tracking-widest uppercase">Chapters</span>
              </button>

              <div className="text-center truncate mx-2">
                {selectedChapter && (
                  <p className="font-serif text-sm text-warm-cream/50 truncate max-w-[200px] md:max-w-[400px]">
                    {selectedChapter.translation || `Chapter ${selectedChapter.chapter_number}`}
                  </p>
                )}
              </div>

              <div />
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-warm-cream/5 to-transparent" />
          </div>

          {/* Book area */}
          <div ref={readingBookRef}
            className="flex-1 flex items-stretch justify-center pt-[32px] px-3 pb-[22px] md:p-6 bg-[#0a0806] overflow-y-auto gita-magazine-scrollbar min-h-0"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{ touchAction: 'pan-y' }}
          >
            {loadingVerses ? (
              <LoadingSpinner count={selectedChapter?.verses_count} />
            ) : currentVerse ? (
              <div
                className="relative w-full"
                style={isMobile
                  ? { maxWidth: '420px', width: '100%', height: '100%', minHeight: 0 }
                  : { maxWidth: '1000px', width: '100%', maxHeight: 'calc(100vh - 220px)', perspective: '3000px' }
                }
              >
                {/* Book shadow */}
                <div className="absolute inset-0 rounded-2xl opacity-25"
                  style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 10px 30px rgba(0,0,0,0.5)', transform: 'translateY(8px)' }}
                />

                {/* Book body */}
                <div className="relative w-full h-full rounded-2xl overflow-hidden" style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)', transformStyle: isMobile ? undefined : 'preserve-3d' }}>
                  {isMobile ? (
                    <>
                      <div className="absolute inset-0 overflow-y-auto gita-magazine-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
                        <MobilePage verse={currentVerse} pageNum={currentSpread + 1} totalPages={totalSpreads} selectedChapter={selectedChapter} />
                      </div>
                      {/* Flip overlay — slide transition */}
                      <AnimatePresence>
                        {isFlipping && (
                          <motion.div
                            key={`flip-${flipDir}-${currentSpread}`}
                            className="absolute inset-0 z-20 overflow-y-auto gita-magazine-scrollbar"
                            initial={{ x: flipDir === 1 ? '100%' : '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: flipDir === 1 ? '-100%' : '100%' }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            style={{ background: '#1a1510' }}
                          >
                            {(() => {
                              const nextIdx = flipDir === 1
                                ? Math.min(currentSpread + 1, totalSpreads - 1)
                                : Math.max(currentSpread - 1, 0);
                              const nextVerse = verses[nextIdx];
                              return nextVerse ? <MobilePage verse={nextVerse} pageNum={nextIdx + 1} totalPages={totalSpreads} selectedChapter={selectedChapter} /> : (
                                <div className="w-full h-full flex items-center justify-center"><span className="text-warm-cream/10 font-serif text-sm">—</span></div>
                              );
                            })()}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  ) : (
                    <>
                      {/* Left page */}
                      <div className="absolute left-0 top-0 bottom-0 z-10 overflow-y-auto gita-magazine-scrollbar" style={{ width: 'calc(50% - 4px)', background: '#1a1510', borderRight: '1px solid rgba(255,255,255,0.04)', opacity: isFlipping && flipDir === -1 ? 0 : 1, transition: 'opacity 0.15s' }}>
                        <LeftPage verse={currentVerse} />
                      </div>

                      {/* Book binding / Spine */}
                      <div className="absolute left-1/2 top-0 bottom-0 w-8 -translate-x-1/2 z-30"
                        style={{
                          background: 'linear-gradient(to right, rgba(40,25,10,0.9), rgba(60,35,15,0.95), rgba(40,25,10,0.9))',
                          boxShadow: 'inset -1px 0 3px rgba(0,0,0,0.3), inset 1px 0 3px rgba(0,0,0,0.3)',
                        }}
                      >
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-16 rounded-full border border-warm-cream/5" />
                      </div>

                      {/* Spine shadow line */}
                      <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 z-20"
                        style={{ background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.3) 20%, rgba(0,0,0,0.3) 80%, transparent)' }}
                      />

                      {/* Right page */}
                      <div className="absolute right-0 top-0 bottom-0 z-10 overflow-y-auto gita-magazine-scrollbar" style={{ width: 'calc(50% - 4px)', background: '#1a1510', borderLeft: '1px solid rgba(255,255,255,0.04)', opacity: isFlipping && flipDir === 1 ? 0 : 1, transition: 'opacity 0.15s' }}>
                        <RightPage verse={currentVerse} pageNum={currentSpread + 1} totalPages={totalSpreads} />
                      </div>

                      {/* 3D Page-turn overlay */}
                      {isFlipping && (
                        <div className="absolute inset-0" style={{ perspective: '2500px', zIndex: 25 }}>
                          <motion.div
                            className="absolute top-0 bottom-0"
                            style={{
                              width: 'calc(50% - 4px)',
                              left: flipDir === 1 ? 'calc(50% + 4px)' : '0',
                              transformOrigin: flipDir === 1 ? 'left center' : 'right center',
                              transformStyle: 'preserve-3d',
                              WebkitTransformStyle: 'preserve-3d',
                              rotateY: flipAngle,
                              background: '#1a1510',
                            }}
                          >
                            {/* Front face — current verse turning away */}
                            <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
                              <RightPage verse={currentVerse} pageNum={currentSpread + 1} totalPages={totalSpreads} />
                            </div>
                            {/* Back face — blank page with ॐ */}
                            <div className="absolute inset-0 bg-[#1a1510] flex items-center justify-center" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                              <div className="text-center">
                                <span className="text-spiritual-gold/12 text-5xl font-serif">ॐ</span>
                                <p className="font-ui text-[7px] tracking-widest text-warm-cream/5 mt-4 uppercase">śrīmad bhagavad gītā</p>
                              </div>
                            </div>
                            {/* Shadow overlay */}
                            <motion.div
                              className="absolute inset-0 z-50 pointer-events-none"
                              style={{
                                background: flipDir === 1
                                  ? 'linear-gradient(to left, rgba(0,0,0,0.4) 0%, transparent 30%)'
                                  : 'linear-gradient(to right, rgba(0,0,0,0.4) 0%, transparent 30%)',
                              }}
                            />
                          </motion.div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center text-warm-cream/30 font-ui text-xs tracking-widest uppercase">No verses found</div>
            )}
          </div>

          {/* Bottom panel */}
          <div ref={readingBottomRef} className="shrink-0 border-t border-warm-cream/5 bg-[#0a0806]">
            <div className="max-w-5xl mx-auto px-4 md:px-6">
              {/* Controls row — pagination only */}
              <div className="flex items-center justify-center py-2">
                <div className="flex items-center gap-3">
                  <button onClick={goPrev} disabled={isFirst || loadingVerses || isFlipping}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-900 border border-warm-cream/10 text-warm-cream/50 hover:text-warm-cream hover:bg-neutral-800 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div className="text-center min-w-[60px]">
                    <span className="font-ui text-[11px] tracking-wider text-warm-cream/50">
                      {currentSpread + 1}
                      <span className="text-warm-cream/20"> / {totalSpreads}</span>
                    </span>
                    {selectedChapter && (
                      <p className="font-ui text-[7px] tracking-wider text-warm-cream/10">
                        Ch.{selectedChapter.chapter_number} · Verse {currentSpread + 1}
                      </p>
                    )}
                  </div>
                  <button onClick={goNext} disabled={isLast || loadingVerses || isFlipping}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-900 border border-warm-cream/10 text-warm-cream/50 hover:text-warm-cream hover:bg-neutral-800 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-[2px] bg-warm-cream/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(to right, rgba(212,175,55,0.6), rgba(212,175,55,0.3))' }}
                  animate={{ width: `${totalSpreads > 0 ? ((currentSpread + 1) / totalSpreads) * 100 : 0}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>

              {/* Bottom info row — auto-flip toggle + language selector */}
              <div className="flex items-center justify-center py-2 gap-4">
                <div className="flex items-center gap-2">
                  <button onClick={toggleAutoFlip}
                    className={`w-7 h-7 flex items-center justify-center rounded-lg border transition-all ${
                      autoFlip
                        ? 'bg-spiritual-gold/20 border-spiritual-gold/40 text-spiritual-gold'
                        : 'bg-neutral-900 border-warm-cream/5 text-warm-cream/40 hover:text-warm-cream/70'
                    }`}
                    title={autoFlip ? 'Stop auto-flip' : 'Start auto-flip'}
                  >
                    {autoFlip ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
                  </button>
                  <span className="font-ui text-[7px] tracking-wider text-warm-cream/10">
                    {autoFlip ? 'Auto' : 'Space'}
                  </span>
                </div>


              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
