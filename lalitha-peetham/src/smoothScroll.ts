// Smooth, eased page scrolling (Lenis, the same library the main Siddheswari Peetham site uses).
// Enabled on the public pages only; the admin keeps native scrolling for its tables, dialogs
// and camera scanner. Skipped entirely for visitors who ask for reduced motion.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Extra gap above a section when scrolling to it. Sections already carry a 64px
 * scroll-margin (Tailwind scroll-mt-16, the header height), which Lenis adds on top,
 * so they land 80px from the top, just under the fixed header.
 */
const HEADER_OFFSET = -16;

let lenis: Lenis | null = null;

export function initSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  lenis = new Lenis({
    autoRaf: true,            // Lenis drives its own requestAnimationFrame loop
    lerp: 0.1,                // easing: lower = smoother / floatier
    smoothWheel: true,        // mouse wheel + trackpad
    syncTouch: false,         // phones keep their native momentum scrolling
    anchors: { offset: HEADER_OFFSET }, // <a href="#section"> links glide to the section
    // Let these scroll on their own instead of moving the page.
    // Only prevent for actual dialogs/listboxes, not general form selects.
    prevent: node =>
      !!node.closest?.('[role="dialog"], [role="listbox"], [data-lenis-prevent], .goog-te-menu-frame'),
  });
  // Lenis watches <html> for size changes. Also watch <body>, so the scroll length updates
  // whenever the page content grows or shrinks, even if something pins <html>'s height.
  const instance = lenis;
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => instance.resize()).observe(document.body);
  return lenis;
}

/** Scrolls to a section by id, smoothly when Lenis is active, natively otherwise. */
export function smoothScrollTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: HEADER_OFFSET, duration: 1.2 });
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
