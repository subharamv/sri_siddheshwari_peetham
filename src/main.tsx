import {lazy, StrictMode, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {HelmetProvider} from 'react-helmet-async';
import './index.css';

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
      </StrictMode>
  </HelmetProvider>,
);
