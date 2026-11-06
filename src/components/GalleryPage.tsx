import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Images,
  Camera,
  Expand,
  ArrowRight,
  LayoutGrid,
} from 'lucide-react';
import {
  ALBUM_CATEGORIES,
  GALLERY_ALBUMS,
  TOTAL_PHOTO_COUNT,
  findAlbum,
  type AlbumCategoryId,
  type GalleryAlbum,
} from '../lib/galleryAlbums';

interface GalleryPageProps {
  /** Slug of the album to open; null shows the album index. */
  albumSlug?: string | null;
  onBack?: () => void;
  onSelectAlbum?: (slug: string) => void;
  onCloseAlbum?: () => void;
}

type FilterId = 'all' | AlbumCategoryId;

const countFor = (id: FilterId) =>
  id === 'all' ? GALLERY_ALBUMS.length : GALLERY_ALBUMS.filter((a) => a.category === id).length;

const CATEGORY_LABELS = Object.fromEntries(
  ALBUM_CATEGORIES.map((c) => [c.id, c.label])
) as Record<AlbumCategoryId, string>;

// ── Lightbox ─────────────────────────────────────────────────────────────────
const Lightbox = ({
  album,
  index,
  onClose,
  onIndexChange,
}: {
  album: GalleryAlbum;
  index: number;
  onClose: () => void;
  onIndexChange: (next: number) => void;
}) => {
  const total = album.images.length;
  const image = album.images[index];
  const stripRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => onIndexChange((index + dir + total) % total),
    [index, total, onIndexChange]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  // Keep the active thumbnail in view as the viewer pages through the album.
  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLElement>('[data-active="true"]');
    if (strip && active) {
      strip.scrollTo({
        left: active.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2,
        behavior: 'smooth',
      });
    }
  }, [index]);

  // Lock body scroll while the lightbox is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  if (!image) return null;

  // Portalled to <body>: the gallery section sets `relative z-10`, which would
  // otherwise trap the viewer in a stacking context beneath the site navbar.
  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[200] bg-neutral-950/97 backdrop-blur-md flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`${album.title} — photograph ${index + 1} of ${total}`}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const startX = touchStartX.current;
        const endX = e.changedTouches[0]?.clientX;
        touchStartX.current = null;
        if (startX === null || endX === undefined) return;
        const dx = endX - startX;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4 border-b border-warm-cream/10 flex-shrink-0">
        <div className="min-w-0">
          <p className="font-ui text-[9px] sm:text-[10px] tracking-[0.3em] uppercase text-sacred-red/80 truncate">
            {album.title}
          </p>
          <p className="font-serif text-base sm:text-lg text-warm-cream/90 truncate">
            {image.caption}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="font-ui text-[10px] tracking-[0.2em] uppercase text-warm-cream/50 tabular-nums">
            {index + 1} / {total}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className="w-10 h-10 rounded-full flex items-center justify-center border border-warm-cream/15 text-warm-cream/70 hover:text-warm-cream hover:border-warm-cream/40 hover:bg-warm-cream/5 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-20 py-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photograph"
          className="absolute left-2 sm:left-6 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-neutral-900/70 border border-warm-cream/15 text-warm-cream/70 hover:text-warm-cream hover:bg-sacred-red/80 hover:border-transparent transition-colors"
        >
          <ChevronLeft size={20} />
        </button>

        <AnimatePresence mode="wait">
          <motion.img
            key={image.src}
            src={image.src}
            alt={image.caption}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
          />
        </AnimatePresence>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photograph"
          className="absolute right-2 sm:right-6 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-neutral-900/70 border border-warm-cream/15 text-warm-cream/70 hover:text-warm-cream hover:bg-sacred-red/80 hover:border-transparent transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Thumbnail strip */}
      <div
        ref={stripRef}
        className="flex-shrink-0 flex gap-2 overflow-x-auto no-scrollbar px-4 sm:px-8 py-3 border-t border-warm-cream/10"
      >
        {album.images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            data-active={i === index}
            onClick={() => onIndexChange(i)}
            aria-label={`Show photograph ${i + 1}`}
            aria-current={i === index}
            className={`relative h-14 w-20 sm:h-16 sm:w-24 flex-shrink-0 overflow-hidden rounded-md transition-[opacity,box-shadow] ${
              i === index
                ? 'ring-2 ring-spiritual-gold opacity-100'
                : 'opacity-40 hover:opacity-80'
            }`}
          >
            <img src={img.src} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </motion.div>,
    document.body
  );
};

// ── Album card ───────────────────────────────────────────────────────────────
const AlbumCard = ({
  album,
  index,
  onOpen,
}: {
  album: GalleryAlbum;
  index: number;
  onOpen: () => void;
}) => (
  <motion.button
    type="button"
    layout
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.55, delay: (index % 3) * 0.07 }}
    onClick={onOpen}
    className="group relative text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-spiritual-gold rounded-[28px]"
    aria-label={`Open album ${album.title} — ${album.images.length} photographs`}
  >
    {/* Stacked-photo edges peeking out behind the cover */}
    <span
      aria-hidden
      className="absolute -top-2 left-4 right-4 h-8 rounded-t-[24px] bg-neutral-800/60 border border-warm-cream/5 transition-transform duration-500 group-hover:-translate-y-1.5"
    />
    <span
      aria-hidden
      className="absolute -top-1 left-2 right-2 h-8 rounded-t-[26px] bg-neutral-900/80 border border-warm-cream/5 transition-transform duration-500 group-hover:-translate-y-0.5"
    />

    <div className="relative rounded-[28px] overflow-hidden border border-warm-cream/10 bg-neutral-900 shadow-2xl transition-colors duration-500 group-hover:border-spiritual-gold/30">
      <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-950">
        <img
          src={album.cover}
          alt={album.title}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/45 to-transparent pointer-events-none" />

      {/* Category + count badges */}
      <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-2">
        <span className="font-ui text-[9px] tracking-[0.2em] uppercase px-3 py-1.5 rounded-full bg-neutral-950/70 backdrop-blur-sm border border-warm-cream/10 text-warm-cream/80">
          {CATEGORY_LABELS[album.category]}
        </span>
        <span className="flex items-center gap-1.5 font-ui text-[10px] tracking-wider px-3 py-1.5 rounded-full bg-sacred-red/85 text-warm-cream tabular-nums">
          <Camera size={11} />
          {album.images.length}
        </span>
      </div>

      {/* Title block */}
      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
        {album.occasion && (
          <p className="font-ui text-[9px] tracking-[0.25em] uppercase text-spiritual-gold/80 mb-1.5">
            {album.occasion}
          </p>
        )}
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-warm-cream leading-snug">
          {album.title}
        </h3>
        <p className="text-xs sm:text-[13px] text-warm-cream/55 leading-relaxed mt-2 line-clamp-2">
          {album.subtitle}
        </p>
        <span className="inline-flex items-center gap-1.5 mt-3 font-ui text-[10px] tracking-[0.2em] uppercase text-spiritual-gold opacity-0 -translate-x-1 transition-[opacity,transform] duration-400 group-hover:opacity-100 group-hover:translate-x-0">
          View Album
          <ArrowRight size={12} />
        </span>
      </div>
    </div>
  </motion.button>
);

// ── Page ─────────────────────────────────────────────────────────────────────
const GalleryPage = ({ albumSlug, onBack, onSelectAlbum, onCloseAlbum }: GalleryPageProps) => {
  const [filter, setFilter] = useState<FilterId>('all');
  // The open photo is tagged with its album, so navigating to a different album
  // closes the viewer by derivation — no state-resetting effect needed.
  const [openPhoto, setOpenPhoto] = useState<{ slug: string; index: number } | null>(null);

  const openAlbum = findAlbum(albumSlug);
  const lightboxIndex = openPhoto && openPhoto.slug === openAlbum?.slug ? openPhoto.index : null;

  const activeCategories = useMemo(() => {
    const present = new Set(GALLERY_ALBUMS.map((a) => a.category));
    return ALBUM_CATEGORIES.filter((c) => present.has(c.id));
  }, []);

  const visibleAlbums = useMemo(
    () => (filter === 'all' ? GALLERY_ALBUMS : GALLERY_ALBUMS.filter((a) => a.category === filter)),
    [filter]
  );

  return (
    <section className="relative z-10 bg-neutral-950 text-warm-cream min-h-screen">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className="hidden lg:flex fixed top-9 left-8 z-[100] items-center gap-2 rounded-full bg-neutral-950/80 backdrop-blur-sm border border-white/10 text-warm-cream/70 hover:text-warm-cream hover:border-white/30 hover:bg-[#A02d23] transition-colors shadow-lg px-4 py-2"
        >
          <ChevronLeft size={16} />
          <span className="font-ui text-[10px] tracking-[0.2em] uppercase">Home</span>
        </button>
      )}

      {/* Soft sanctum glow behind the header */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(160,45,35,0.28), transparent 70%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 py-24">
        {openAlbum ? (
          // ── Album detail ──────────────────────────────────────────────────
          <>
            <button
              type="button"
              onClick={onCloseAlbum}
              className="inline-flex items-center gap-2 mt-5 mb-8 rounded-full border border-warm-cream/15 px-4 py-2 text-warm-cream/70 hover:text-warm-cream hover:border-spiritual-gold/40 transition-colors"
            >
              <LayoutGrid size={14} />
              <span className="font-ui text-[10px] tracking-[0.2em] uppercase">All Albums</span>
            </button>

            <div className="max-w-3xl mb-12">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="font-ui text-[10px] tracking-[0.35em] uppercase text-sacred-red/80 block mb-3"
              >
                {CATEGORY_LABELS[openAlbum.category]}
                {openAlbum.occasion ? ` · ${openAlbum.occasion}` : ''}
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 }}
                className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
              >
                {openAlbum.title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16 }}
                className="mt-5 text-base md:text-lg text-warm-cream/70 leading-relaxed"
              >
                {openAlbum.subtitle}
              </motion.p>

              <p className="mt-5 flex items-center gap-2 font-ui text-[11px] tracking-[0.2em] uppercase text-spiritual-gold/80">
                <Images size={14} />
                {openAlbum.images.length} Photographs
              </p>
            </div>

            {/* Masonry — CSS columns keeps portrait and landscape scans uncropped */}
            <div className="columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4 [column-fill:_balance]">
              {openAlbum.images.map((img, i) => (
                <motion.button
                  key={img.src}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: (i % 8) * 0.04 }}
                  onClick={() => openAlbum && setOpenPhoto({ slug: openAlbum.slug, index: i })}
                  aria-label={`Open ${img.caption} in full view`}
                  className="group relative mb-3 sm:mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-warm-cream/10 bg-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-spiritual-gold"
                >
                  <img
                    src={img.src}
                    alt={img.caption}
                    loading="lazy"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-neutral-950/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                  <span className="absolute bottom-3 left-3 right-10 text-left font-ui text-[10px] tracking-wider uppercase text-warm-cream/90 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-400 line-clamp-1">
                    {img.caption}
                  </span>
                  <span className="absolute bottom-3 right-3 w-7 h-7 rounded-full flex items-center justify-center bg-sacred-red/90 text-warm-cream opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-[opacity,transform] duration-400">
                    <Expand size={12} />
                  </span>
                </motion.button>
              ))}
            </div>
          </>
        ) : (
          // ── Album index ───────────────────────────────────────────────────
          <>
            <div className="max-w-3xl mb-12">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="font-ui text-[10px] tracking-[0.35em] uppercase text-sacred-red/80 mb-3 mt-5 block"
              >
                Photo Gallery
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 }}
                className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
              >
                Darshan Through the Years
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16 }}
                className="mt-6 text-base md:text-lg text-warm-cream/70 leading-relaxed"
              >
                Photographs from the Peetham&apos;s archives — the Guru Parampara, the deities of the
                sanctum, utsavams and the seva carried out through the year. Choose an album to view
                every photograph within it.
              </motion.p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2.5">
                  <Images size={16} className="text-spiritual-gold" />
                  <span className="font-serif text-2xl text-warm-cream tabular-nums">
                    {GALLERY_ALBUMS.length}
                  </span>
                  <span className="font-ui text-[10px] tracking-[0.2em] uppercase text-warm-cream/50">
                    Albums
                  </span>
                </div>
                <div className="w-px h-8 bg-warm-cream/15" />
                <div className="flex items-center gap-2.5">
                  <Camera size={16} className="text-spiritual-gold" />
                  <span className="font-serif text-2xl text-warm-cream tabular-nums">
                    {TOTAL_PHOTO_COUNT}
                  </span>
                  <span className="font-ui text-[10px] tracking-[0.2em] uppercase text-warm-cream/50">
                    Photographs
                  </span>
                </div>
              </div>
            </div>

            {/* Category filter */}
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2 mb-10 -mx-4 px-4">
              {([{ id: 'all' as FilterId, label: 'All Albums' }, ...activeCategories]).map((c) => {
                const active = filter === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFilter(c.id as FilterId)}
                    aria-pressed={active}
                    className={`flex-shrink-0 flex items-center gap-2 rounded-full border px-4 py-2.5 font-ui text-[10px] tracking-[0.2em] uppercase transition-colors ${
                      active
                        ? 'bg-sacred-red border-sacred-red text-warm-cream'
                        : 'border-warm-cream/15 text-warm-cream/60 hover:text-warm-cream hover:border-warm-cream/35'
                    }`}
                  >
                    {c.label}
                    <span
                      className={`tabular-nums text-[9px] ${active ? 'text-warm-cream/70' : 'text-warm-cream/35'}`}
                    >
                      {countFor(c.id as FilterId)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Album grid */}
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pt-4">
              <AnimatePresence mode="popLayout">
                {visibleAlbums.map((album, i) => (
                  <AlbumCard
                    key={album.slug}
                    album={album}
                    index={i}
                    onOpen={() => onSelectAlbum?.(album.slug)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>

      <AnimatePresence>
        {openAlbum && lightboxIndex !== null && (
          <Lightbox
            album={openAlbum}
            index={lightboxIndex}
            onClose={() => setOpenPhoto(null)}
            onIndexChange={(next) => setOpenPhoto({ slug: openAlbum.slug, index: next })}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default GalleryPage;
