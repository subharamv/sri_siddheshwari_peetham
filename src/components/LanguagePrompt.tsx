import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe } from 'lucide-react';
import { LANGUAGES, LanguageCode } from '../i18n/translations';
import { useLanguage } from '../contexts/LanguageContext';

export default function LanguagePrompt() {
  const { isFirstVisit, dismissPrompt, setLanguage } = useLanguage();
  const [isVisible, setIsVisible] = useState(true);

  const handleSelect = (code: LanguageCode) => {
    setLanguage(code);
    setIsVisible(false);
    setTimeout(dismissPrompt, 300);
  };

  return (
    <AnimatePresence>
      {isFirstVisit && isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-24 md:bottom-28 right-4 md:right-8 z-[200] max-w-xs w-full"
        >
          <div className="bg-neutral-900/98 backdrop-blur-xl border border-warm-cream/10 rounded-2xl shadow-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-sacred-red/20 rounded-full flex items-center justify-center">
                  <Globe size={14} className="text-sacred-red" />
                </div>
                <span className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/50 font-semibold">Language</span>
              </div>
              <button
                onClick={() => { setIsVisible(false); setTimeout(dismissPrompt, 300); }}
                className="text-warm-cream/30 hover:text-warm-cream transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <p className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/70 mb-3">
              Choose your preferred language
            </p>

            <div className="space-y-1">
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  onClick={() => handleSelect(l.code as LanguageCode)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-warm-cream/5 transition-colors text-left"
                >
                  <span className="font-ui text-[10px] tracking-wider text-warm-cream/80">{l.native}</span>
                  <span className="font-ui text-[8px] tracking-widest text-warm-cream/30 uppercase">{l.name}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
