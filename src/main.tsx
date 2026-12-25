import {lazy, StrictMode, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {HelmetProvider} from 'react-helmet-async';
import './index.css';
import UpdateNotice from './components/UpdateNotice';

// A page left open during an update may ask for files that no longer exist: reload once instead of failing
window.addEventListener('vite:preloadError', event => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('reloaded-at') ?? 0) < 60_000) return;
    sessionStorage.setItem('reloaded-at', String(Date.now()));
  } catch { return; }
  event.preventDefault();
  window.location.reload();
});

// The QR and admin pages are loaded on their own so a phone does not download the whole site
const Page = /^\/qr-socials\/?$/.test(window.location.pathname)
  ? lazy(() => import('./components/QrSocialsPage'))
  : /^\/admin\/?$/.test(window.location.pathname)
  ? lazy(() => import('./components/AdminSettingsPage'))
  : lazy(() => import('./App.tsx'));

createRoot(document.getElementById('root')!).render(
  <HelmetProvider>
      <StrictMode>
        <Suspense fallback={null}>
          <Page />
        </Suspense>
        <UpdateNotice />
      </StrictMode>
  </HelmetProvider>,
);
