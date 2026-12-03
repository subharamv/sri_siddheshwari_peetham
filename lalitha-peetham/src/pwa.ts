// Progressive Web App wiring.
//   • Registers /sw.js (production builds only).
//   • Two installable apps share this origin: the public site (manifest.webmanifest) and the
//     staff Admin app (admin.webmanifest, opens straight to /admin). The <link rel="manifest">
//     is pointed at the right one for the current page, so "Install" on /admin installs Admin.
//   • Captures the browser's install prompt so the admin can offer an "Install app" button.
import { useEffect, useState } from 'react';

const isAdminPath = (p: string) => /^\/(admin|devotee-screen)(\/|$)/.test(p);

function syncManifest(): void {
  const admin = isAdminPath(window.location.pathname);
  const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  const href = admin ? '/admin.webmanifest' : '/manifest.webmanifest';
  if (link && link.getAttribute('href') !== href) link.setAttribute('href', href);
  const apple = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  if (apple) apple.href = admin ? '/icons/admin-apple-180.png' : '/icons/icon-apple-180.png';
  const title = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
  if (title) title.content = admin ? 'SLP Admin' : 'Lalitha Peetam';
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(fn => fn());

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function initPwa(): void {
  syncManifest();
  window.addEventListener('lp-navigate', syncManifest);
  window.addEventListener('popstate', syncManifest);

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });

  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => { /* site works without it */ });
  });
}

/** `canInstall` is true once the browser allows installing; `install()` shows its prompt. */
export function useInstallPrompt(): { canInstall: boolean; install: () => Promise<void> } {
  const [canInstall, setCanInstall] = useState(!!deferred);
  useEffect(() => {
    const fn = () => setCanInstall(!!deferred);
    listeners.add(fn);
    fn();
    return () => { listeners.delete(fn); };
  }, []);
  const install = async () => {
    if (!deferred) return;
    const ev = deferred;
    deferred = null;
    await ev.prompt();
    await ev.userChoice.catch(() => undefined);
    notify();
  };
  return { canInstall, install };
}
