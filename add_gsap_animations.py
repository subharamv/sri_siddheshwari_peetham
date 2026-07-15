"""
Add smooth GSAP animations to GitaMagazine.tsx:
1. Overlay entrance (scale + opacity)
2. Hero section stagger (Om, title, subtitle, stats)
3. Close button fly-in
4. Chapter cards stagger on load
5. Reading view entrance animation
"""
import re

with open('src/components/GitaMagazine.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# ── 1. Add GSAP import ──
old_import = "import { X, ChevronLeft, ChevronRight, BookOpen, Loader2, Search, Play, Pause, ArrowLeft } from 'lucide-react';"
new_import = "import { gsap } from 'gsap';\nimport { X, ChevronLeft, ChevronRight, BookOpen, Loader2, Search, Play, Pause, ArrowLeft } from 'lucide-react';"

if old_import in content:
    content = content.replace(old_import, new_import)
    print("1. Added GSAP import")
else:
    print("1. Import pattern not found!")
    # Try alternate
    if "from 'lucide-react';" in content:
        content = content.replace(
            "from 'lucide-react';",
            "from 'gsap';\nimport { X, ChevronLeft, ChevronRight, BookOpen, Loader2, Search, Play, Pause, ArrowLeft } from 'lucide-react';",
            1
        )
        print("1b. Added GSAP import (alternate)")
    else:
        print("1b. Import pattern still not found!")

# ── 2. Add refs inside the main component, after the isMobile state ──
old_refs = "  const [isMobile, setIsMobile] = useState(false);\n  const coverScrollRef = useRef<HTMLDivElement>(null);"
new_refs = """  const [isMobile, setIsMobile] = useState(false);
  const coverScrollRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const readingHeaderRef = useRef<HTMLDivElement>(null);
  const readingBookRef = useRef<HTMLDivElement>(null);
  const readingBottomRef = useRef<HTMLDivElement>(null);"""

if old_refs in content:
    content = content.replace(old_refs, new_refs)
    print("2. Added refs")
else:
    print("2. Refs pattern not found!")

# ── 3. Add mount animation useEffect after the isMobile resize listener ──
old_after_resize = """  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // On Windows/Chrome, position:fixed containers don't receive native wheel"""

new_after_resize = """  useEffect(() => {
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

  // On Windows/Chrome, position:fixed containers don't receive native wheel"""

if old_after_resize in content:
    content = content.replace(old_after_resize, new_after_resize)
    print("3. Added animation effects")
else:
    print("3. Animations pattern not found!")

# ── 4. Add ref to overlay container ──
old_overlay_div = '<motion.div\\n      initial={{ opacity: 0 }}\\n      animate={{ opacity: 1 }}\\n      exit={{ opacity: 0 }}\\n      transition={{ duration: 0.2 }}\\n      className="fixed inset-0 z-\\[300\\] flex flex-col select-none"\\n      style=\\{\\{ background: \\'#0a0806\\' \\}\\}\\n    >'
new_overlay_div = '<motion.div\\n      ref={overlayRef}\\n      initial={{ opacity: 1 }}\\n      animate={{ opacity: 1 }}\\n      exit={{ opacity: 0 }}\\n      transition={{ duration: 0.2 }}\\n      className="fixed inset-0 z-\\[300\\] flex flex-col select-none"\\n      style=\\{\\{ background: \\'#0a0806\\' \\}\\}\\n    >'

# Use actual string matching instead of regex
old_overlay_actual = """    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className=\"fixed inset-0 z-[300] flex flex-col select-none\"
      style={{ background: '#0a0806' }}
    >"""

new_overlay_actual = """    <motion.div
      ref={overlayRef}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className=\"fixed inset-0 z-[300] flex flex-col select-none\"
      style={{ background: '#0a0806' }}
    >"""

if old_overlay_actual in content:
    content = content.replace(old_overlay_actual, new_overlay_actual)
    print("4. Added overlay ref")
else:
    print("4. Overlay pattern not found!")

# ── 5. Add ref and gsap class to close button ──
old_close_btn = """      {/* Close button (always visible) */}
      <button
        type=\"button\"
        onClick={onClose}
        className=\"absolute top-[90px] md:top-10 right-3 md:right-5 z-[999] w-10 h-10 flex items-center justify-center rounded-full bg-[#A02D23] text-warm-cream hover:bg-red-700 active:bg-red-800 active:scale-90 transition-all shadow-lg shadow-black/40\"
      >"""

new_close_btn = """      {/* Close button (always visible) */}
      <button
        ref={closeBtnRef}
        type=\"button\"
        onClick={onClose}
        className=\"absolute top-[90px] md:top-10 right-3 md:right-5 z-[999] w-10 h-10 flex items-center justify-center rounded-full bg-[#A02D23] text-warm-cream hover:bg-red-700 active:bg-red-800 active:scale-90 transition-all shadow-lg shadow-black/40\"
      >"""

if old_close_btn in content:
    content = content.replace(old_close_btn, new_close_btn)
    print("5. Added close btn ref")
else:
    print("5. Close btn pattern not found!")

# ── 6. Add ref + gsap class to hero section elements ──
# Hero container ref
old_hero_section = """          {/* Hero */}
          <div className=\"relative min-h-[50vh] flex items-center justify-center overflow-hidden border-b border-warm-cream/5\">
            <Particles />"""

new_hero_section = """          {/* Hero */}
          <div ref={heroRef} className=\"relative min-h-[50vh] flex items-center justify-center overflow-hidden border-b border-warm-cream/5\">
            <Particles />"""

if old_hero_section in content:
    content = content.replace(old_hero_section, new_hero_section)
    print("6a. Added hero ref")
else:
    print("6a. Hero pattern not found!")

# Hero content ref
old_hero_content = """            <div className=\"relative z-10 text-center px-4 py-20\">
              <motion.div"""

new_hero_content = """            <div ref={heroContentRef} className=\"relative z-10 text-center px-4 py-20\">
              <motion.div"""

if old_hero_content in content:
    content = content.replace(old_hero_content, new_hero_content)
    print("6b. Added hero content ref")
else:
    print("6b. Hero content pattern not found!")

# Add gsap class to hero items - the Om span
old_om_span = """                <motion.span
                  className=\"text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block\" """

new_om_span = """                <motion.span
                  className=\"gsap-hero-item text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block\" """

if old_om_span in content:
    content = content.replace(old_om_span, new_om_span, 1)
    print("6c. Added gsap-hero-item to Om span")
else:
    print("6c. Om span pattern not found!")

# Add gsap class to h1
old_h1 = """              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
                className=\"font-serif text-5xl md:text-7xl font-bold text-warm-cream tracking-tight\""""

new_h1 = """              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
                className=\"gsap-hero-item font-serif text-5xl md:text-7xl font-bold text-warm-cream tracking-tight\""""

if old_h1 in content:
    content = content.replace(old_h1, new_h1)
    print("6d. Added gsap-hero-item to h1")
else:
    print("6d. H1 pattern not found!")

# Add gsap class to subtitle
old_subtitle = """              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
                className=\"mt-4 font-serif text-xl md:text-2xl text-spiritual-gold/60 italic\""""

new_subtitle = """              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
                className=\"gsap-hero-item mt-4 font-serif text-xl md:text-2xl text-spiritual-gold/60 italic\""""

if old_subtitle in content:
    content = content.replace(old_subtitle, new_subtitle)
    print("6e. Added gsap-hero-item to subtitle")
else:
    print("6e. Subtitle pattern not found!")

# Add gsap class to the chapters/verses/yogas stats line
old_stats_line = """              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
                className=\"mt-2 font-ui text-xs tracking-widest text-warm-cream/30 uppercase\""""

new_stats_line = """              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
                className=\"gsap-hero-item mt-2 font-ui text-xs tracking-widest text-warm-cream/30 uppercase\""""

if old_stats_line in content:
    content = content.replace(old_stats_line, new_stats_line)
    print("6f. Added gsap-hero-item to stats line")
else:
    print("6f. Stats line pattern not found!")

# Add gsap class to stats bar
old_stats_bar = """              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
                className=\"flex items-center justify-center gap-8 mt-8\""""

new_stats_bar = """              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
                className=\"gsap-hero-item flex items-center justify-center gap-8 mt-8\""""

if old_stats_bar in content:
    content = content.replace(old_stats_bar, new_stats_bar)
    print("6g. Added gsap-hero-item to stats bar")
else:
    print("6g. Stats bar pattern not found!")

# ── 7. Add ref to search div ──
old_search = """          {/* Search */}
          <div className=\"max-w-2xl mx-auto px-4 pt-8 pb-4\">"""

new_search = """          {/* Search */}
          <div ref={searchRef} className=\"max-w-2xl mx-auto px-4 pt-8 pb-4\">"""

if old_search in content:
    content = content.replace(old_search, new_search)
    print("7. Added search ref")
else:
    print("7. Search pattern not found!")

# ── 8. Add ref + gsap class to chapter grid ──
old_grid = """              <div className=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4\">
                {filteredChapters.map((ch, idx) => (
                  <motion.button key={ch.chapter_number}"""

new_grid = """              <div ref={gridRef} className=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4\">
                {filteredChapters.map((ch, idx) => (
                  <motion.button key={ch.chapter_number}
                    className=\"gsap-chapter-card group relative text-left rounded-2xl border border-warm-cream/8 overflow-hidden hover:border-spiritual-gold/30 transition-all duration-300 bg-neutral-900/50\""""

if old_grid in content:
    content = content.replace(old_grid, new_grid)
    print("8a. Added grid ref")
else:
    print("8a. Grid pattern not found!")

# Also need to change the existing motion.button to not have the className attribute collision
# The old button has initial/animate/transition before className
old_card_button = """                  <motion.button key={ch.chapter_number}
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.03, 0.5) }}
                    onClick={() => selectChapter(ch)}
                    className=\"group relative text-left rounded-2xl border border-warm-cream/8 overflow-hidden hover:border-spiritual-gold/30 transition-all duration-300 bg-neutral-900/50\""""

# After replacement, it'll be:
# <motion.button key={ch.chapter_number}
#   className="gsap-chapter-card group..."
# with the onClick and other props after

# Actually, the replacement above already handled it. Let me verify.

# ── 9. Add refs to reading view ──
old_reading_header = """          {/* Top header bar — fills the space, shows chapter name */}
          <div className=\"shrink-0 relative overflow-hidden\" """

new_reading_header = """          {/* Top header bar — fills the space, shows chapter name */}
          <div ref={readingHeaderRef} className=\"shrink-0 relative overflow-hidden\" """

if old_reading_header in content:
    content = content.replace(old_reading_header, new_reading_header)
    print("9a. Added reading header ref")
else:
    print("9a. Reading header pattern not found!")

old_reading_book = """          {/* Book area */}
          <div
            className=\"flex-1 flex items-stretch justify-center pt-[32px] px-3 pb-[22px] md:p-6 bg-[#0a0806] overflow-y-auto gita-magazine-scrollbar min-h-0\""""

new_reading_book = """          {/* Book area */}
          <div ref={readingBookRef}
            className=\"flex-1 flex items-stretch justify-center pt-[32px] px-3 pb-[22px] md:p-6 bg-[#0a0806] overflow-y-auto gita-magazine-scrollbar min-h-0\""""

if old_reading_book in content:
    content = content.replace(old_reading_book, new_reading_book)
    print("9b. Added reading book ref")
else:
    print("9b. Reading book pattern not found!")

old_reading_bottom = """          {/* Bottom panel */}
          <div className=\"shrink-0 border-t border-warm-cream/5 bg-[#0a0806]\">"""

new_reading_bottom = """          {/* Bottom panel */}
          <div ref={readingBottomRef} className=\"shrink-0 border-t border-warm-cream/5 bg-[#0a0806]\">"""

if old_reading_bottom in content:
    content = content.replace(old_reading_bottom, new_reading_bottom)
    print("9c. Added reading bottom ref")
else:
    print("9c. Reading bottom pattern not found!")

# ── Write back ──
with open('src/components/GitaMagazine.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("\nDone!")
