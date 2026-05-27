import { useState, useRef, useEffect } from 'react';
import { Languages, ChevronDown } from 'lucide-react';
import { LANGUAGES, LanguageCode } from '../i18n/translations';
import { useLanguage } from '../contexts/LanguageContext';

export default function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const current = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-1.5 bg-warm-cream/5 border border-warm-cream/10 rounded-full text-warm-cream/70 hover:text-warm-cream hover:border-warm-cream/30 transition-all font-ui text-[10px] tracking-widest uppercase"
      >
        <Languages size={12} />
        <span>{current.native}</span>
        <ChevronDown size={10} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 bg-neutral-900 border border-warm-cream/10 rounded-xl shadow-2xl overflow-hidden z-50 max-h-64 overflow-y-auto">
          {LANGUAGES.map(l => (
            <button
              key={l.code}
              onClick={() => { setLanguage(l.code as LanguageCode); setOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-2.5 text-left font-ui text-[10px] tracking-widest uppercase transition-all hover:bg-warm-cream/5 ${
                language === l.code ? 'text-sacred-red bg-sacred-red/5' : 'text-warm-cream/50'
              }`}
            >
              <span>{l.native}</span>
              <span className="text-[8px] opacity-40">{l.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
