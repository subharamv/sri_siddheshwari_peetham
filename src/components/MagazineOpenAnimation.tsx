import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useState, useRef } from 'react';
import handsImage from '../assets/gita-magazine/unnamed__3_-removebg-preview.png?format=webp&quality=80';

interface MagazineOpenAnimationProps {
  title: string;
  issue: string;
  cover: string;
  onComplete: () => void;
}

/* ── Particles ─────────────────────────────────────────────────── */
function Particles() {
  const items = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: i * 0.12,
    size: 1.5 + Math.random() * 2.5,
    duration: 2 + Math.random() * 3,
  }));
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {items.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size,
            background: 'radial-gradient(circle, rgba(212,175,55,0.6), transparent)',
          }}
          initial={{ y: -20, opacity: 0 }}
          animate={{
            y: ['0%', '110vh'],
            opacity: [0, 0.7, 0.4, 0.7, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  );
}

/* ── Light Ring ────────────────────────────────────────────────── */
function LightRing({ trigger }: { trigger: boolean }) {
  return (
    <AnimatePresence>
      {trigger && (
        <motion.div
          className="absolute rounded-full pointer-events-none"
          style={{
            border: '1px solid rgba(212,175,55,0.4)',
            boxShadow: '0 0 40px rgba(212,175,55,0.15)',
          }}
          initial={{ width: 20, height: 20, opacity: 0.8 }}
          animate={{ width: 800, height: 800, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
      )}
    </AnimatePresence>
  );
}

/* ── Main Component ───────────────────────────────────────────── */
export default function MagazineOpenAnimation({
  title,
  issue,
  cover,
  onComplete,
}: MagazineOpenAnimationProps) {
  const [phase, setPhase] = useState<'intro' | 'reveal' | 'open' | 'exit'>('intro');
  const [showRing, setShowRing] = useState(false);
  const completed = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('reveal'), 200);
    const t2 = setTimeout(() => {
      setPhase('open');
      setShowRing(true);
    }, 1200);
    const t3 = setTimeout(() => setPhase('exit'), 2600);
    const t4 = setTimeout(() => {
      if (!completed.current) {
        completed.current = true;
        onCompleteRef.current();
      }
    }, 3200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[400] flex items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 60%, rgba(30,18,8,0.98) 0%, rgba(5,3,8,1) 100%)',
      }}
    >
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 70%, rgba(212,175,55,0.04) 0%, transparent 70%)',
        }}
      />

      <Particles />

      {/* Light ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
        <LightRing trigger={showRing} />
      </div>

      {/* ── Centered Hands Image ─────────────────────────────────── */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
        style={{ bottom: '2%', zIndex: 10 }}
        initial={{ y: '100%', opacity: 0 }}
        animate={{
          y:
            phase === 'intro'
              ? '100%'
              : phase === 'reveal'
                ? '10%'
                : phase === 'open'
                  ? '5%'
                  : '12%',
          opacity: phase === 'intro' ? 0 : 1,
        }}
        transition={{
          y: { duration: 1.0, ease: [0.22, 1, 0.36, 1], delay: 0.3 },
          opacity: { duration: 0.6, delay: 0.3 },
        }}
      >
        <img
          src={handsImage}
          alt=""
          className="w-[330px] sm:w-[480px] md:w-[630px] h-auto object-contain"
          style={{
            filter: 'drop-shadow(0 0 30px rgba(255,190,80,0.55)) drop-shadow(0 0 80px rgba(212,175,55,0.4)) drop-shadow(0 0 160px rgba(180,120,30,0.25))',
          }}
        />
      </motion.div>

      {/* ── Magazine / Book ────────────────────────────────────── */}
      <motion.div
        className="relative z-20"
        initial={{ scale: 0.4, y: 60, rotateY: 120, opacity: 0 }}
        animate={{
          scale: phase === 'open' ? 1.05 : phase === 'reveal' ? 0.9 : 0.4,
          y: phase === 'reveal' ? 0 : 60,
          rotateY: phase === 'reveal' ? 10 : phase === 'open' ? 0 : 120,
          opacity: phase === 'intro' ? 0 : 1,
        }}
        transition={{
          scale: { duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.5 },
          y: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.5 },
          rotateY: { duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.5 },
          opacity: { duration: 0.4, delay: 0.5 },
        }}
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative rounded-lg overflow-hidden shadow-2xl"
          style={{
            width: 'clamp(160px, 30vw, 280px)',
            aspectRatio: '4/3',
            boxShadow:
              '0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(212,175,55,0.1)',
          }}
        >
          <img
            src={cover}
            alt={title}
            className="w-full h-full object-cover"
          />

          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.6) 100%)',
            }}
          />

          <div
            className="absolute left-0 top-0 bottom-0 w-2"
            style={{
              background:
                'linear-gradient(to right, rgba(60,35,15,0.8), transparent)',
            }}
          />

          {/* Glow pulse on open */}
          <AnimatePresence>
            {phase === 'open' && (
              <motion.div
                className="absolute inset-0 pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.6, 0.3, 0.8, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.4, ease: 'easeInOut' }}
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 60%, rgba(212,175,55,0.25) 0%, transparent 70%)',
                }}
              />
            )}
          </AnimatePresence>

          {/* Page spread */}
          <AnimatePresence>
            {phase === 'open' && (
              <>
                <motion.div
                  className="absolute top-[8%] left-[4%] rounded-sm pointer-events-none"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: '44%', opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.8,
                    ease: [0.22, 1, 0.36, 1],
                    delay: 0.1,
                  }}
                  style={{
                    height: '70%',
                    background:
                      'linear-gradient(to left, rgba(245,230,200,0.15), rgba(245,230,200,0.05))',
                    transformOrigin: 'right center',
                    transform: 'perspective(800px) rotateY(-5deg)',
                    borderRight: '1px solid rgba(212,175,55,0.1)',
                  }}
                />
                <motion.div
                  className="absolute top-[8%] right-[4%] rounded-sm pointer-events-none"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: '44%', opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.8,
                    ease: [0.22, 1, 0.36, 1],
                    delay: 0.2,
                  }}
                  style={{
                    height: '70%',
                    background:
                      'linear-gradient(to right, rgba(245,230,200,0.15), rgba(245,230,200,0.05))',
                    transformOrigin: 'left center',
                    transform: 'perspective(800px) rotateY(5deg)',
                    borderLeft: '1px solid rgba(212,175,55,0.1)',
                  }}
                />
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Title */}
        <motion.div
          className="text-center mt-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: phase === 'reveal' || phase === 'open' ? 1 : 0,
            y: phase === 'reveal' ? 0 : 10,
          }}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          <h3 className="font-serif text-warm-cream/90 text-sm sm:text-base md:text-lg font-semibold">
            {title}
          </h3>
          <p className="font-ui text-[9px] tracking-[0.15em] uppercase text-spiritual-gold/60 mt-1">
            {issue}
          </p>
        </motion.div>
      </motion.div>

      {/* ॐ */}
      <motion.div
        className="absolute top-[8%] left-1/2 -translate-x-1/2 z-30 pointer-events-none"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{
          opacity: phase === 'open' ? 0.6 : 0,
          scale: phase === 'open' ? 1 : 0.5,
        }}
        transition={{ duration: 1.0, delay: 1.6 }}
        style={{ filter: 'blur(0.5px)' }}
      >
        <span
          className="text-spiritual-gold/30 text-3xl sm:text-4xl"
          style={{ fontFamily: 'serif' }}
        >
          ॐ
        </span>
      </motion.div>
    </motion.div>
  );
}
