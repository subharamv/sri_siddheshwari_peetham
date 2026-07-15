/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LanguageSwitcher — a custom UI over Google Translate's hidden widget.
 *
 * Why this exists instead of just showing the Google widget <select>:
 *  1. Brand control — the Google widget's look can't be styled to match our
 *     red/gold/cream design system, especially inside the pill nav.
 *  2. Mobile UX — the .goog-te-combo creates a system <select> that's tiny
 *     and awkward to tap on phones; our dropdown is much friendlier.
 *  3. Single-page app resilience — we provide `reapplyGoogleTranslate` so
 *     the parent can re-trigger the engine after React renders new DOM.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Languages, Check } from 'lucide-react';

// Public helper so the app shell can re-run translation after a route change.
// Google Translate uses a MutationObserver on the <body>, but SPA navigation
// that replaces large DOM subtrees can outpace its observer. This forces a
// re-scan by briefly toggling a class on the <html> element.
export function reapplyGoogleTranslate() {
  // If we're not translated, there's nothing to re-apply
  const match = document.cookie.match(/googtrans=\/en\/([a-zA-Z-]+)/);
  if (!match || match[1] === 'en') return;

  // Google Translate flips a .translated-ltr class on <html> when active.
  // Brief removal + re-add triggers its observer to re-process the DOM.
  const html = document.documentElement;
  const hadClass = html.classList.contains('translated-ltr');
  if (hadClass) {
    html.classList.remove('translated-ltr');
    // force layout reflow
    void html.offsetHeight;
    html.classList.add('translated-ltr');
  }

  // Also try to nudge the widget's internal select
  const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
  if (combo && combo.value !== 'en') {
    const currentVal = combo.value;
    combo.value = 'en';
    combo.dispatchEvent(new Event('change'));
    window.setTimeout(() => {
      combo.value = currentVal;
      combo.dispatchEvent(new Event('change'));
    }, 50);
  }
}

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'sa', label: 'संस्कृतम्' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  { code: 'ur', label: 'اردو' },
];

// ── Custom event so all LanguageSwitcher instances stay in sync ────────────────
const LANGUAGE_CHANGED_EVENT = 'ssp:language-changed';

function dispatchLanguageChanged(code: string) {
  window.dispatchEvent(new CustomEvent(LANGUAGE_CHANGED_EVENT, { detail: { code } }));
}

// ── Cookie helpers ─────────────────────────────────────────────────────────────
// Google's widget reads this cookie as a fallback before its <select> exists.
function getSavedLanguage(): string {
  const match = document.cookie.match(/googtrans=\/en\/([a-zA-Z-]+)/);
  return match ? match[1] : 'en';
}

function clearGoogTransCookie() {
  const host = window.location.hostname;
  document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  // If on a real domain (not localhost/127.0.0.1), also clear the domain-scoped cookie
  if (host !== 'localhost' && host !== '127.0.0.1') {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${host}`;
  }
}

function setGoogTransCookie(code: string) {
  clearGoogTransCookie();
  if (code === 'en') return;
  const value = `/en/${code}`;
  document.cookie = `googtrans=${value}; path=/; max-age=31536000`;
  const host = window.location.hostname;
  if (host !== 'localhost' && host !== '127.0.0.1') {
    document.cookie = `googtrans=${value}; path=/; max-age=31536000; domain=${host}`;
  }
}

// ── Google Translate combo helpers ─────────────────────────────────────────────
function comboReady(combo: HTMLSelectElement, code: string) {
  return Array.from(combo.options).some(o => o.value === code);
}

function applyToCombo(combo: HTMLSelectElement, code: string, onFail?: () => void) {
  combo.value = code;
  combo.dispatchEvent(new Event('change'));
  // Google's widget sometimes misses the first synthetic change event (a
  // documented quirk) — firing it a second time after a tick reliably works.
  window.setTimeout(() => {
    combo.value = code;
    combo.dispatchEvent(new Event('change'));
  }, 120);
  // Verify it stuck
  window.setTimeout(() => {
    if (combo.value !== code) {
      onFail?.();
    }
  }, 1500);
}

// ── Component ──────────────────────────────────────────────────────────────────

const LanguageSwitcher = ({ variant = 'light' }: { variant?: 'light' | 'dark' }) => {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(getSavedLanguage);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // The nav this button lives in clips overflow (it animates height for its
  // mobile expand/collapse), so the dropdown can't be a normal absolutely
  // positioned child — it gets cut off. Instead we portal it to <body> and
  // position it with fixed coordinates read straight from the button itself,
  // which always floats above the nav's clipping and everything else.
  const updateMenuPos = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMenuPos({
      top: rect.bottom + 8,
      right: window.innerWidth - rect.right,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateMenuPos();
    window.addEventListener('resize', updateMenuPos);
    window.addEventListener('scroll', updateMenuPos, true);
    return () => {
      window.removeEventListener('resize', updateMenuPos);
      window.removeEventListener('scroll', updateMenuPos, true);
    };
  }, [open, updateMenuPos]);

  // Keep current in sync across all instances via custom event
  useEffect(() => {
    const handler = (e: Event) => {
      const { code } = (e as CustomEvent).detail;
      setCurrent(code);
    };
    window.addEventListener(LANGUAGE_CHANGED_EVENT, handler);
    return () => window.removeEventListener(LANGUAGE_CHANGED_EVENT, handler);
  }, []);

  // Click-outside to close. The menu is portaled to <body>, so it's no longer
  // a DOM descendant of `ref` — check the menu element itself too.
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (ref.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const selectLanguage = useCallback((code: string) => {
    setOpen(false);
    setCurrent(code);
    dispatchLanguageChanged(code);

    // ── English: clear cookie + combo + reload ──
    if (code === 'en') {
      clearGoogTransCookie();
      // Try to reset the combo in-place without a reload first
      const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (combo && comboReady(combo, 'en')) {
        applyToCombo(combo, 'en', () => window.location.reload());
        // Google's API may still keep text translated on some elements even
        // after the combo says "en", so schedule a safety reload
        window.setTimeout(() => {
          const hasTranslatedClass = document.documentElement.classList.contains('translated-ltr');
          if (hasTranslatedClass) window.location.reload();
        }, 2000);
        return;
      }
      window.location.reload();
      return;
    }

    // ── Non-English: set cookie + combo ──
    setGoogTransCookie(code);

    const tryCombo = (combo: HTMLSelectElement) => {
      if (comboReady(combo, code)) {
        applyToCombo(combo, code, () => {
          setGoogTransCookie(code);
          window.location.reload();
        });
        return true;
      }
      return false;
    };

    const existing = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (existing && tryCombo(existing)) return;

    // Widget/options still loading — poll briefly
    let attempts = 0;
    const poll = window.setInterval(() => {
      attempts += 1;
      const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (combo && tryCombo(combo)) {
        window.clearInterval(poll);
      } else if (attempts >= 40) {
        window.clearInterval(poll);
        window.location.reload(); // cookie is already set, reload will pick it up
      }
    }, 250);
  }, []);

  return (
    <div className="relative notranslate" ref={ref}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(o => !o)}
        title="Select language"
        aria-label="Select language"
        aria-expanded={open}
        className={`flex items-center gap-1 px-2.5 py-2 rounded-lg border transition-all duration-200 ${
          variant === 'dark'
            ? 'border-white/30 text-white hover:bg-white/10'
            : 'border-sacred-red/30 text-sacred-red hover:bg-sacred-red/[0.07]'
        }`}
      >
        <Languages size={15} />
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          className="notranslate fixed w-44 max-h-72 overflow-y-scroll overscroll-contain lang-switcher-scrollbar bg-warm-cream/98 backdrop-blur-xl shadow-2xl rounded-xl border border-sacred-red/12 py-1.5 z-[9999]"
          style={{ top: menuPos.top, right: menuPos.right }}
          onWheel={(e) => {
            // Keep wheel events inside the dropdown to prevent the page
            // behind from stealing the scroll gesture.
            e.stopPropagation();
          }}
        >
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectLanguage(lang.code);
              }}
              className="w-full flex items-center justify-between gap-2 px-4 py-2 font-ui text-xs text-[#2d1a0a] hover:text-sacred-red hover:bg-sacred-red/5 transition-colors text-left"
            >
              <span>{lang.label}</span>
              {current === lang.code && <Check size={12} className="text-sacred-red shrink-0" />}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
};

export default LanguageSwitcher;
