/**
 * LanguageSwitcher — a custom UI over Google Translate's hidden widget.
 * Styled for Lalitha Peetam's design system.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Languages, Check } from 'lucide-react';

// Public helper to re-run translation after React renders new DOM
export function reapplyGoogleTranslate() {
  if (getSavedLanguage() === 'en') return;

  const html = document.documentElement;
  const hadClass = html.classList.contains('translated-ltr');
  if (hadClass) {
    html.classList.remove('translated-ltr');
    void html.offsetHeight;
    html.classList.add('translated-ltr');
  }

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

// Indian languages as requested: English, Telugu, Hindi, Tamil, Malayalam, Odia
const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'te', label: 'తెలుగు', native: 'Telugu' },
  { code: 'hi', label: 'हिन्दी', native: 'Hindi' },
  { code: 'ta', label: 'தமிழ்', native: 'Tamil' },
  { code: 'ml', label: 'മലയാളം', native: 'Malayalam' },
  { code: 'or', label: 'ଓଡ଼ିଆ', native: 'Odia' },
  { code: 'kn', label: 'ಕನ್ನಡ', native: 'Kannada' },
  { code: 'sa', label: 'संस्कृतम्', native: 'Sanskrit' },
];

const LANGUAGE_CHANGED_EVENT = 'lp:language-changed';

function dispatchLanguageChanged(code: string) {
  window.dispatchEvent(new CustomEvent(LANGUAGE_CHANGED_EVENT, { detail: { code } }));
}

/**
 * Google Translate stores the choice in a `googtrans=/en/<code>` cookie, and its own script
 * writes it for the host AND the parent domain (e.g. `.sentratech.in`). Clearing only the
 * host copy left the parent one behind, so "English" kept coming back as Telugu after reload.
 * We therefore read/clear/write it on every domain variant of the current host.
 */
function cookieDomains(): (string | null)[] {
  const host = window.location.hostname;
  if (host === 'localhost' || /^[\d.]+$/.test(host) || !host.includes('.')) return [null];
  const parts = host.split('.');
  const out: (string | null)[] = [null];
  for (let i = 0; i < parts.length - 1; i++) {
    const d = parts.slice(i).join('.');
    out.push(d, `.${d}`);
  }
  return out;
}

const KNOWN = new Set(['en', 'te', 'hi', 'ta', 'ml', 'or', 'kn', 'sa']);

function getSavedLanguage(): string {
  // Several googtrans cookies can exist (host + parent domain); any non-English one wins.
  const codes = [...document.cookie.matchAll(/(?:^|;\s*)googtrans=\/[a-z-]*\/([a-zA-Z-]+)/g)].map(m => m[1]);
  const code = codes.find(c => c !== 'en') ?? 'en';
  return KNOWN.has(code) ? code : 'en';
}

function clearGoogTransCookie() {
  const expiry = 'expires=Thu, 01 Jan 1970 00:00:00 UTC';
  for (const d of cookieDomains()) {
    document.cookie = `googtrans=; ${expiry}; path=/${d ? `; domain=${d}` : ''}`;
  }
}

function setGoogTransCookie(code: string) {
  clearGoogTransCookie();
  if (code === 'en') return;
  // Write it where Google's script looks: host-only and the registrable parent domain.
  const domains = cookieDomains();
  const parent = domains.length > 1 ? domains[domains.length - 1] : null;
  for (const d of [null, parent]) {
    document.cookie = `googtrans=/en/${code}; path=/; max-age=31536000${d ? `; domain=${d}` : ''}`;
  }
}

function comboReady(combo: HTMLSelectElement, code: string) {
  return Array.from(combo.options).some(o => o.value === code);
}

function applyToCombo(combo: HTMLSelectElement, code: string, onFail?: () => void) {
  combo.value = code;
  combo.dispatchEvent(new Event('change'));
  window.setTimeout(() => {
    combo.value = code;
    combo.dispatchEvent(new Event('change'));
  }, 120);
  window.setTimeout(() => {
    if (combo.value !== code) onFail?.();
  }, 1500);
}

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
}

const LanguageSwitcher = ({ variant = 'light' }: LanguageSwitcherProps) => {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(getSavedLanguage);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const handler = (e: Event) => {
      const { code } = (e as CustomEvent).detail;
      setCurrent(code);
    };
    window.addEventListener(LANGUAGE_CHANGED_EVENT, handler);
    return () => window.removeEventListener(LANGUAGE_CHANGED_EVENT, handler);
  }, []);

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

    if (code === 'en') {
      // Back to the original page: remove every translation cookie and reload, which is the
      // only reliable way to undo Google's rewrite of the page.
      clearGoogTransCookie();
      window.location.reload();
      return;
    }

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

    let attempts = 0;
    const poll = window.setInterval(() => {
      attempts += 1;
      const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (combo && tryCombo(combo)) {
        window.clearInterval(poll);
      } else if (attempts >= 40) {
        window.clearInterval(poll);
        window.location.reload();
      }
    }, 250);
  }, []);

  const currentLang = LANGUAGES.find(l => l.code === current) || LANGUAGES[0];

  return (
    <div className="relative notranslate" ref={ref}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(o => !o)}
        title="Select language"
        aria-label="Select language"
        aria-expanded={open}
        className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border transition-all duration-200 ${
          variant === 'dark'
            ? 'border-white/30 text-white hover:bg-white/10'
            : 'border-sacred-red/30 text-sacred-red hover:bg-sacred-red/[0.07]'
        }`}
      >
        <Languages size={15} />
        <span className="text-xs font-medium hidden sm:inline">{currentLang.label}</span>
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          data-lenis-prevent
          className="notranslate fixed w-48 max-h-80 overflow-y-auto overscroll-contain bg-white shadow-2xl rounded-xl border border-stone-200 py-1.5 z-[9999]"
          style={{ top: menuPos.top, right: menuPos.right }}
          onWheel={(e) => e.stopPropagation()}
        >
          <p className="px-4 py-2 text-[10px] font-ui tracking-widest uppercase text-stone-400 border-b border-stone-100 mb-1">
            Select Language
          </p>
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectLanguage(lang.code);
              }}
              className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 text-sm transition-colors text-left ${
                current === lang.code
                  ? 'bg-sacred-red/10 text-sacred-red'
                  : 'text-stone-700 hover:text-sacred-red hover:bg-sacred-red/5'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="font-medium">{lang.label}</span>
                <span className="text-xs text-stone-400">{lang.native}</span>
              </span>
              {current === lang.code && <Check size={14} className="text-sacred-red shrink-0" />}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
};

export default LanguageSwitcher;
