import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { LANGUAGES, TRANSLATIONS, LanguageCode } from '../i18n/translations';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: (key: string) => string;
  isFirstVisit: boolean;
  dismissPrompt: () => void;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

const STORAGE_KEY = 'ssp-language';
const PROMPT_DISMISSED_KEY = 'ssp-language-prompt-dismissed';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && LANGUAGES.some(l => l.code === stored)) return stored as LanguageCode;
    } catch {}
    return 'en';
  });

  const [isFirstVisit, setIsFirstVisit] = useState(() => {
    try {
      return !localStorage.getItem(STORAGE_KEY) && !localStorage.getItem(PROMPT_DISMISSED_KEY);
    } catch {
      return false;
    }
  });

  const setLanguage = (code: LanguageCode) => {
    setLanguageState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {}
  };

  const dismissPrompt = () => {
    setIsFirstVisit(false);
    try {
      localStorage.setItem(PROMPT_DISMISSED_KEY, 'true');
    } catch {}
  };

  const t = (key: string): string => {
    const dict = TRANSLATIONS[language];
    if (dict && dict[key]) return dict[key];
    const fallbackKey = key.split('.').pop()?.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim();
    if (fallbackKey) {
      return fallbackKey.charAt(0).toUpperCase() + fallbackKey.slice(1);
    }
    return key;
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isFirstVisit, dismissPrompt }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
