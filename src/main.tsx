import {lazy, StrictMode, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {HelmetProvider} from 'react-helmet-async';
import './index.css';

// The QR page is loaded on its own so a phone does not download the whole site
const Page = /^\/qr-socials\/?$/.test(window.location.pathname)
  ? lazy(() => import('./components/QrSocialsPage'))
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
