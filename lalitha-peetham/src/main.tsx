// Must run before React renders: protects the app from Google Translate's DOM rewrites.
import './translateGuard';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import HomePage from './pages/HomePage';
import AdminPage from './pages/AdminPage';
import BookingStatusPage from './pages/BookingStatusPage';
import SevasPage from './pages/SevasPage';
import BookingPage from './pages/BookingPage';
import DonatePage from './pages/DonatePage';
import DeveloperPage from './pages/DeveloperPage';
import DevoteeDisplay from './pages/DevoteeDisplay';
import './styles.css';
import { initSmoothScroll } from './smoothScroll';
import { initUpdateCheck } from './updateCheck';
import { initPwa } from './pwa';

import { useEffect, useState } from 'react';
import FloatingMusic from './components/TempleMusic';
import { installLinkInterceptor, navigateTo } from './nav';

// Counter screen facing the devotee; opened from Admin → Counter.
const navigate = (to: string) => { window.location.href = to; };

const initialPath = window.location.pathname;
// Smooth scrolling on the public pages; the admin keeps native scrolling.
if (!/^\/admin\/?$/.test(initialPath) && !/^\/devotee-screen\/?$/.test(initialPath)) initSmoothScroll();
installLinkInterceptor();

// Prompt to refresh when a newer build has been deployed.
initUpdateCheck();
// Installable app + offline shell (public site and a separate Admin app).
initPwa();

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [search, setSearch] = useState(window.location.search);
  useEffect(() => {
    const sync = () => { setPath(window.location.pathname); setSearch(window.location.search); };
    window.addEventListener('lp-navigate', sync);
    window.addEventListener('popstate', sync);
    return () => { window.removeEventListener('lp-navigate', sync); window.removeEventListener('popstate', sync); };
  }, []);
  const isAdmin = /^\/admin\/?$/.test(path);
  const isBookings = /^\/my-bookings\/?$/.test(path);
  const isDevoteeScreen = /^\/devotee-screen\/?$/.test(path);
  const isSevas = /^\/sevas\/?$/.test(path);
  const isDeveloper = /^\/dev\/?$/.test(path);
  const isBook = /^\/book\/?$/.test(path);
  const isDonate = /^\/donate\/?$/.test(path);
  return (
    <>
      {isDevoteeScreen ? <DevoteeDisplay />
        : isAdmin ? <AdminPage onBack={() => navigate('/')} />
        : isBookings ? <BookingStatusPage key={search} onBack={() => navigateTo('/')} />
        : isSevas ? <SevasPage key={search} />
        : isBook ? <BookingPage />
        : isDonate ? <DonatePage key={search} />
        : isDeveloper ? <DeveloperPage />
        : <HomePage />}
      {/* One player for every public page, so music carries on while browsing. */}
      {!isAdmin && !isDevoteeScreen && <FloatingMusic />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
);
