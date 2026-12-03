// "Update available" prompt. Every build writes /version.json with its build stamp; an open tab
// polls it and, once the live stamp differs from the one baked into this bundle, shows a bar
// asking the user to refresh. Refresh clears browser caches so the new build loads cleanly.
// Plain DOM (not React) so it works on every page and survives a React render error.

const POLL_MS = 60_000;
let shown = false;

async function liveVersion(): Promise<string | null> {
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { version?: string };
    return data.version ?? null;
  } catch {
    return null; // offline / transient — try again next tick
  }
}

/** Drop Cache Storage entries and any service workers, then hard-reload the page. */
export async function refreshToLatest(): Promise<void> {
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    /* best effort — reload regardless */
  }
  // Cache-busting query param forces the browser to re-request index.html.
  const url = new URL(window.location.href);
  url.searchParams.set('v', Date.now().toString(36));
  window.location.replace(url.toString());
}

function showBanner(): void {
  if (shown) return;
  shown = true;
  const bar = document.createElement('div');
  bar.setAttribute('role', 'status');
  bar.style.cssText = [
    'position:fixed', 'left:50%', 'bottom:20px', 'transform:translateX(-50%)', 'z-index:2147483647',
    'display:flex', 'align-items:center', 'gap:12px', 'flex-wrap:wrap', 'justify-content:center',
    'max-width:calc(100vw - 32px)', 'padding:12px 16px', 'border-radius:12px',
    'background:#7a1f1f', 'color:#fff', 'box-shadow:0 8px 30px rgba(0,0,0,.3)',
    'font:500 14px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif',
  ].join(';');

  const text = document.createElement('span');
  text.textContent = 'A new version of this site is available.';

  const refresh = document.createElement('button');
  refresh.type = 'button';
  refresh.textContent = 'Refresh';
  refresh.style.cssText = 'padding:6px 14px;border:0;border-radius:8px;background:#f5c542;color:#3b1a00;font-weight:700;cursor:pointer';
  refresh.onclick = () => { refresh.disabled = true; refresh.textContent = 'Updating…'; void refreshToLatest(); };

  const later = document.createElement('button');
  later.type = 'button';
  later.textContent = 'Later';
  later.setAttribute('aria-label', 'Dismiss update notice');
  later.style.cssText = 'padding:6px 10px;border:1px solid rgba(255,255,255,.4);border-radius:8px;background:transparent;color:#fff;cursor:pointer';
  // Dismiss for now; it will come back on the next check.
  later.onclick = () => { bar.remove(); shown = false; };

  bar.append(text, refresh, later);
  document.body.appendChild(bar);
}

async function check(): Promise<void> {
  if (shown) return;
  const live = await liveVersion();
  if (live && live !== __APP_VERSION__) showBanner();
}

export function initUpdateCheck(): void {
  // Dev server has no version.json; only run against real builds.
  if (import.meta.env.DEV) return;

  // After a deploy, the old bundle's lazy chunks no longer exist → reload into the new build.
  window.addEventListener('vite:preloadError', (e) => {
    e.preventDefault();
    showBanner();
  });

  // Strip the cache-busting ?v= param left by refreshToLatest().
  const url = new URL(window.location.href);
  if (url.searchParams.has('v')) {
    url.searchParams.delete('v');
    history.replaceState(history.state, '', url.toString());
  }

  window.setInterval(() => { void check(); }, POLL_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void check();
  });
  window.addEventListener('focus', () => { void check(); });
  void check();
}
