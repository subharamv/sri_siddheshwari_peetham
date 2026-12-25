import { smoothScrollTo } from './smoothScroll';
// Tiny client-side navigation for the public pages (/, /sevas, /book and /my-bookings), so the page never
// reloads and the background music keeps playing. Admin and devotee screen stay full page loads.
const SPA_PATHS = /^\/(my-bookings|sevas|book|donate|dev)?\/?$/;

export function isSpaPath(path: string) { return SPA_PATHS.test(path); }

export function navigateTo(to: string) {
  const url = new URL(to, window.location.href);
  if (url.origin !== window.location.origin || !isSpaPath(url.pathname) || !isSpaPath(window.location.pathname)) {
    window.location.href = to;
    return;
  }
  window.history.pushState({}, '', url.pathname + url.search + url.hash);
  window.dispatchEvent(new Event('lp-navigate'));
  if (url.hash) window.setTimeout(() => smoothScrollTo(url.hash.slice(1)), 250);
  else window.scrollTo(0, 0);
}

/** Turns plain in-app <a href="/..."> clicks into client-side navigation. */
export function installLinkInterceptor() {
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a');
    if (!a || a.target || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    const url = new URL(href, window.location.href);
    if (!isSpaPath(url.pathname) || !isSpaPath(window.location.pathname)) return;
    e.preventDefault();
    navigateTo(href);
  });
}
