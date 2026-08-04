import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useMotionValue, animate as fmAnimate } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut, Play, Pause } from 'lucide-react';

interface FlipBookViewerProps {
  pdfUrl: string;
  cover: string;
  title: string;
  issue: string;
  onClose: () => void;
}

const SAMPLE_PAGES = [
  { content: 'Editorial', bg: 'from-amber-900/40 to-neutral-900' },
  { content: 'Feature Story', bg: 'from-sacred-red/20 to-neutral-900' },
  { content: 'Spiritual Insights', bg: 'from-emerald-900/30 to-neutral-900' },
  { content: 'Temple News', bg: 'from-blue-900/30 to-neutral-900' },
  { content: 'Upcoming Events', bg: 'from-purple-900/30 to-neutral-900' },
  { content: 'Devotee Experiences', bg: 'from-spiritual-gold/20 to-neutral-900' },
];

const AUTO_FLIP_INTERVAL_MS = 4000;
const DRAG_THRESHOLD_PX = 40;
const DRAG_EDGE_RATIO = 0.3; // 30% from edge to count as a page-turn zone

export default function FlipBookViewer({ pdfUrl, cover, title, issue, onClose }: FlipBookViewerProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState<1 | -1>(1);
  const [zoom, setZoom] = useState(1);
  const [showPdf, setShowPdf] = useState(false);
  const [autoFlipping, setAutoFlipping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const bookRef = useRef<HTMLDivElement>(null);

  const bookWidth = Math.min(900 * zoom, (typeof window !== 'undefined' ? window.innerWidth : 1200) - 64);

  const totalPages = SAMPLE_PAGES.length + 1;
  const hasRealPdf = pdfUrl && pdfUrl !== '#';
  const flippingRef = useRef(false);
  const pageRef = useRef(currentPage);
  useEffect(() => {
    pageRef.current = currentPage;
  });

  const flipAngle = useMotionValue(0);
  const autoFlipIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dragStartX = useRef(0);
  const dragStartY = useRef(0);
  const bookRect = useRef<DOMRect | null>(null);

  // ── Flip Page ──────────────────────────────────────────────────────

  const flipPage = useCallback((direction: 1 | -1) => {
    if (flippingRef.current) return;
    const next = pageRef.current + direction;
    if (next < 0 || next >= totalPages) return;
    flippingRef.current = true;
    setFlipDir(direction);
    setIsFlipping(true);
    flipAngle.set(0);

    const endAngle = direction === 1 ? -180 : 180;

    fmAnimate(flipAngle, endAngle, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        setCurrentPage(next);
        setIsFlipping(false);
        flippingRef.current = false;
      },
    });
  }, [totalPages, flipAngle]);

  // ── Auto-Flip ──────────────────────────────────────────────────────

  const stopAutoFlip = useCallback(() => {
    if (autoFlipIntervalRef.current) {
      clearInterval(autoFlipIntervalRef.current);
      autoFlipIntervalRef.current = null;
    }
  }, []);

  const startAutoFlip = useCallback(() => {
    stopAutoFlip();
    autoFlipIntervalRef.current = setInterval(() => {
      if (pageRef.current >= totalPages - 1) {
        // Reached end — stop auto-flip
        setAutoFlipping(false);
        stopAutoFlip();
        return;
      }
      flipPage(1);
    }, AUTO_FLIP_INTERVAL_MS);
  }, [totalPages, flipPage, stopAutoFlip]);

  const toggleAutoFlip = useCallback(() => {
    if (autoFlipping) {
      stopAutoFlip();
      setAutoFlipping(false);
    } else {
      startAutoFlip();
      setAutoFlipping(true);
    }
  }, [autoFlipping, stopAutoFlip, startAutoFlip]);

  // Pause auto-flip on user interaction
  const pauseAutoFlip = useCallback(() => {
    if (autoFlipping) {
      stopAutoFlip();
      setAutoFlipping(false);
    }
  }, [autoFlipping, stopAutoFlip]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => stopAutoFlip();
  }, [stopAutoFlip]);

  // Stop auto-flip at last page
  useEffect(() => {
    if (autoFlipping && currentPage >= totalPages - 1) {
      stopAutoFlip();
      setAutoFlipping(false);
    }
  }, [currentPage, totalPages, autoFlipping, stopAutoFlip]);

  // ── Drag-to-Flip (pointer events) ─────────────────────────────────

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (isFlipping || flippingRef.current) return;
    if (!bookRef.current) return;

    bookRect.current = bookRef.current.getBoundingClientRect();
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
    setIsDragging(true);

    // Pause auto-flip on any drag interaction
    if (autoFlipping) {
      stopAutoFlip();
      setAutoFlipping(false);
    }
  }, [isFlipping, autoFlipping, stopAutoFlip]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !bookRect.current) return;
    // Optional: show visual feedback during drag (cursor change, etc.)
  }, [isDragging]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !bookRect.current) {
      setIsDragging(false);
      return;
    }

    const deltaX = e.clientX - dragStartX.current;
    const absDeltaX = Math.abs(deltaX);
    const dragWasHorizontal = absDeltaX > Math.abs(e.clientY - dragStartY.current);

    if (dragWasHorizontal && absDeltaX >= DRAG_THRESHOLD_PX) {
      if (deltaX < 0) {
        // Dragged left → forward
        pauseAutoFlip();
        flipPage(1);
      } else {
        // Dragged right → backward
        pauseAutoFlip();
        flipPage(-1);
      }
    }

    setIsDragging(false);
    bookRect.current = null;
  }, [isDragging, flipPage, pauseAutoFlip]);

  // ── Keyboard ───────────────────────────────────────────────────────

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { pauseAutoFlip(); flipPage(-1); }
      else if (e.key === 'ArrowRight') { pauseAutoFlip(); flipPage(1); }
      else if (e.key === 'Escape') onClose();
      else if (e.key === ' ') { e.preventDefault(); toggleAutoFlip(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [flipPage, onClose, toggleAutoFlip, pauseAutoFlip]);

  // ── Render Page ────────────────────────────────────────────────────

  const renderPage = (pageIndex: number) => {
    if (pageIndex < 0 || pageIndex >= totalPages) {
      return (
        <div className="w-full h-full bg-gradient-to-br from-neutral-950 to-neutral-900 flex items-center justify-center">
          <p className="text-warm-cream/10 font-serif text-sm italic">—</p>
        </div>
      );
    }
    if (pageIndex === 0) {
      return (
        <div className="w-full h-full relative overflow-hidden bg-neutral-950">
          <img
            src={cover}
            alt={title}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/90 via-neutral-900/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <span className="inline-block px-3 py-1 bg-spiritual-gold/20 text-spiritual-gold border border-spiritual-gold/30 rounded-full text-[9px] font-ui tracking-widest uppercase mb-2">
              {issue}
            </span>
            <h2 className="font-serif text-xl md:text-2xl font-bold text-warm-cream drop-shadow-lg">{title}</h2>
          </div>
        </div>
      );
    }
    const sample = SAMPLE_PAGES[(pageIndex - 1) % SAMPLE_PAGES.length];
    return (
      <div className={`w-full h-full bg-gradient-to-br ${sample.bg} flex items-center justify-center p-8`}>
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-warm-cream/5 border border-warm-cream/10 flex items-center justify-center">
            <span className="text-2xl font-serif text-spiritual-gold/60">ॐ</span>
          </div>
          <p className="font-serif text-lg md:text-xl text-warm-cream/60 italic">{sample.content}</p>
          <div className="mt-8 w-12 h-[1px] bg-warm-cream/10 mx-auto" />
          <p className="mt-6 text-[10px] font-ui tracking-widest text-warm-cream/20 uppercase">{title}</p>
          <p className="text-[9px] font-ui tracking-wider text-warm-cream/10 mt-1">{issue}</p>
        </div>
      </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────

  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage >= totalPages - 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[300] flex flex-col select-none"
      style={{ background: 'rgba(5,5,10,0.95)', backdropFilter: 'blur(16px)' }}
    >
      {/* ── Close button — floating top-right ── */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-50 w-9 h-9 flex items-center justify-center rounded-full bg-neutral-900/80 backdrop-blur-sm border border-warm-cream/15 text-warm-cream/60 hover:text-warm-cream hover:bg-[#A02d23] hover:border-[#A02d23] transition-all shadow-lg"
      >
        <X size={16} />
      </button>

      {/* ── Auto-flip progress ring (top-left, only when auto-flipping) ── */}
      {autoFlipping && (
        <motion.div
          className="absolute top-4 left-4 z-50 flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-warm-cream/10 text-warm-cream/50"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Play size={12} className="fill-spiritual-gold/60 text-spiritual-gold/60" />
          <span className="text-[10px] font-ui tracking-wider text-spiritual-gold/60">Auto</span>
        </motion.div>
      )}

      {/* ── Book area ── */}
      <div
        className="flex-1 flex items-center justify-center p-4 md:p-8 overflow-hidden"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{ cursor: isDragging ? 'grabbing' : isFlipping ? 'default' : 'grab' }}
      >
        {showPdf && hasRealPdf ? (
          <iframe
            src={`https://docs.google.com/gview?url=${encodeURIComponent(pdfUrl)}&embedded=true`}
            className="w-full h-full rounded-2xl border border-warm-cream/5"
            style={{ background: '#fff' }}
            title={title}
          />
        ) : (
          <div
            ref={bookRef}
            className="relative"
            style={{
              width: `${Math.min(900 * zoom, window.innerWidth - 64)}px`,
              maxWidth: '100%',
              aspectRatio: '4/3',
              perspective: '2500px',
            }}
          >
            {/* Book shadow */}
            <div
              className="absolute inset-0 rounded-2xl opacity-30"
              style={{
                boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 10px 30px rgba(0,0,0,0.4)',
                transform: 'translateY(8px)',
              }}
            />

            {/* Book binding */}
            <div
              className="absolute left-1/2 top-0 bottom-0 w-8 -translate-x-1/2 z-30"
              style={{
                background: 'linear-gradient(to right, rgba(40,25,10,0.9), rgba(60,35,15,0.95), rgba(40,25,10,0.9))',
                boxShadow: 'inset -1px 0 3px rgba(0,0,0,0.3), inset 1px 0 3px rgba(0,0,0,0.3)',
              }}
            >
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-20 rounded-full border border-warm-cream/5" />
            </div>

            {/* Book body */}
            <div
              className="relative w-full h-full rounded-2xl overflow-hidden"
              style={{
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Left page — hidden during backward flip */}
              <div
                className="absolute left-0 top-0 bottom-0 z-10 overflow-hidden"
                style={{
                  width: 'calc(50% - 4px)',
                  background: '#1a1510',
                  borderRight: '1px solid rgba(255,255,255,0.05)',
                  opacity: isFlipping && flipDir === -1 ? 0 : 1,
                  transition: 'opacity 0.15s',
                }}
              >
                <div className="w-full h-full" style={{ transform: `scale(${zoom > 1 ? zoom : 1})`, transformOrigin: 'center center' }}>
                  {currentPage > 0 ? (
                    renderPage(currentPage - 1)
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-neutral-950 to-neutral-900 flex items-center justify-center">
                      <p className="text-warm-cream/10 font-serif text-sm italic">Inside Cover</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Spine shadow */}
              <div
                className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 z-20"
                style={{ background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.3) 20%, rgba(0,0,0,0.3) 80%, transparent)' }}
              />

              {/* Right page — hidden during forward flip */}
              <div
                className="absolute right-0 top-0 bottom-0 z-10 overflow-hidden"
                style={{
                  width: 'calc(50% - 4px)',
                  background: '#1a1510',
                  borderLeft: '1px solid rgba(255,255,255,0.05)',
                  opacity: isFlipping && flipDir === 1 ? 0 : 1,
                  transition: 'opacity 0.15s',
                }}
              >
                <div className="w-full h-full" style={{ transform: `scale(${zoom > 1 ? zoom : 1})`, transformOrigin: 'center center' }}>
                  {renderPage(currentPage)}
                </div>
              </div>

              {/* Flipping overlay — animates the 3D page turn */}
              {isFlipping && (
                <div className="absolute inset-0" style={{ perspective: '2500px', zIndex: 25 }}>
                  <motion.div
                    className="absolute top-0 bottom-0 overflow-hidden"
                    style={{
                      width: 'calc(50% - 4px)',
                      left: flipDir === 1 ? 'calc(50% + 4px)' : '0',
                      transformOrigin: flipDir === 1 ? 'left center' : 'right center',
                      transformStyle: 'preserve-3d',
                      rotateY: flipAngle,
                      background: '#1a1510',
                    }}
                  >
                    {/* Front face — the page being turned */}
                    <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
                      {renderPage(flipDir === 1 ? currentPage : currentPage - 1)}
                    </div>

                    {/* Back face — the next page revealed during the turn */}
                    <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                      {renderPage(flipDir === 1 ? currentPage + 1 : currentPage - 2)}
                    </div>

                    {/* Shadow that deepens mid-flip */}
                    <motion.div
                      className="absolute inset-0 z-50 pointer-events-none"
                      style={{
                        background: 'linear-gradient(to left, rgba(0,0,0,0.4) 0%, transparent 30%)',
                      }}
                    />
                  </motion.div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom panel — all controls & info (flipbook mode) ── */}
      {!showPdf && (
        <div className="shrink-0 flex justify-center">
        <div
          className="w-full border-t border-warm-cream/5 bg-neutral-950/80 backdrop-blur-sm"
          style={{ maxWidth: `${bookWidth}px` }}
        >
          {/* Controls row: zoom | pagination | auto-flip | PDF tools */}
          <div className="flex items-center justify-between px-[30px] py-2">
            {/* Left: zoom */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => { pauseAutoFlip(); setZoom(z => Math.max(0.5, z - 0.1)); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-neutral-900 border border-warm-cream/5 text-warm-cream/40 hover:text-warm-cream/70 transition-all"
              >
                <ZoomOut size={14} />
              </button>
              <span className="text-[9px] font-ui tracking-wider text-warm-cream/25 w-8 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => { pauseAutoFlip(); setZoom(z => Math.min(2, z + 0.1)); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-neutral-900 border border-warm-cream/5 text-warm-cream/40 hover:text-warm-cream/70 transition-all"
              >
                <ZoomIn size={14} />
              </button>
            </div>

            {/* Center: pagination */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => { pauseAutoFlip(); flipPage(-1); }}
                disabled={isFirstPage || isFlipping}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-900 border border-warm-cream/10 text-warm-cream/50 hover:text-warm-cream hover:bg-neutral-800 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="text-[11px] font-ui tracking-wider text-warm-cream/50 min-w-[60px] text-center">
                {currentPage + 1}
                <span className="text-warm-cream/20"> / {totalPages}</span>
              </span>
              <button
                type="button"
                onClick={() => { pauseAutoFlip(); flipPage(1); }}
                disabled={isLastPage || isFlipping}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-900 border border-warm-cream/10 text-warm-cream/50 hover:text-warm-cream hover:bg-neutral-800 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Right: auto-flip toggle + PDF tools */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleAutoFlip}
                className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-all ${
                  autoFlipping
                    ? 'bg-spiritual-gold/20 border-spiritual-gold/40 text-spiritual-gold'
                    : 'bg-neutral-900 border-warm-cream/5 text-warm-cream/40 hover:text-warm-cream/70'
                }`}
                title={autoFlipping ? 'Stop auto-flip' : 'Start auto-flip'}
              >
                {autoFlipping ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
              </button>

              {hasRealPdf && (
                <>
                  <div className="w-px h-5 bg-warm-cream/10 mx-1" />
                  <button
                    type="button"
                    onClick={() => setShowPdf(true)}
                    className="px-3 py-1.5 rounded-lg text-[9px] font-ui tracking-widest uppercase transition-all border bg-neutral-900 border-warm-cream/10 text-warm-cream/50 hover:text-warm-cream/70"
                  >
                    PDF
                  </button>
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-neutral-900 border border-warm-cream/5 text-warm-cream/40 hover:text-warm-cream/70 transition-all"
                  >
                    <Download size={14} />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Page progress bar */}
          <div className="px-[30px] w-full">
            <div className="w-full h-[2px] bg-warm-cream/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(to right, rgba(212,175,55,0.6), rgba(212,175,55,0.3))',
                }}
                initial={{ width: '0%' }}
                animate={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Info row: title, issue, and hint — below pagination */}
          <div className="flex items-center justify-between px-[30px] py-2">
            <div className="flex items-center gap-3 min-w-0">
              <p className="font-serif text-sm text-warm-cream/70 truncate max-w-[180px] sm:max-w-[350px]">{title}</p>
              <span className="hidden sm:inline text-[9px] font-ui tracking-wider text-warm-cream/25">{issue}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!autoFlipping && (
                <span className="text-[9px] font-ui tracking-wider text-warm-cream/15 hidden sm:inline">
                  Drag to flip · Space for auto
                </span>
              )}
              {autoFlipping && (
                <span className="text-[9px] font-ui tracking-wider text-spiritual-gold/50 animate-pulse">
                  Auto-flipping
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ── PDF mode bottom bar — back to flipbook ── */}
      {showPdf && (
        <div className="shrink-0 flex items-center justify-center py-3 border-t border-warm-cream/5 bg-neutral-950/80 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setShowPdf(false)}
            className="px-4 py-2 rounded-lg text-[10px] font-ui tracking-widest uppercase transition-all bg-spiritual-gold/20 border border-spiritual-gold/30 text-spiritual-gold hover:bg-spiritual-gold/30"
          >
            Back to Flipbook
          </button>
        </div>
      )}
    </motion.div>
  );
}
