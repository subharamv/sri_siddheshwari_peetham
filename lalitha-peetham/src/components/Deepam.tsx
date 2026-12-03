import { useId } from 'react';

/** A lit clay diya: terracotta bowl with a gold rim, cotton wick and a flickering layered flame. */
export default function Deepam({ size = 28, className = '' }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 48 55" className={className} aria-hidden>
      <defs>
        <radialGradient id={`${id}g`} cx="50%" cy="38%" r="55%">
          <stop offset="0" stopColor="#ffd45a" stopOpacity=".85" /><stop offset=".45" stopColor="#ff9a1f" stopOpacity=".35" /><stop offset="1" stopColor="#ff7a00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}o`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e8590c" /><stop offset=".55" stopColor="#ff9f1c" /><stop offset="1" stopColor="#ffd76a" />
        </linearGradient>
        <linearGradient id={`${id}i`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffb703" /><stop offset="1" stopColor="#fff6c8" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9b44c" /><stop offset=".18" stopColor="#c8742a" /><stop offset="1" stopColor="#7a2e12" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b8862b" /><stop offset=".5" stopColor="#ffe08a" /><stop offset="1" stopColor="#b8862b" />
        </linearGradient>
      </defs>
      {/* glow */}
      <circle cx="24" cy="19" r="17" fill={`url(#${id}g)`} style={{ animation: 'lp-glow 1.8s ease-in-out infinite alternate' }} />
      {/* flame */}
      <g style={{ transformOrigin: '24px 33px', animation: 'lp-flame2 1.5s ease-in-out infinite alternate' }}>
        <path d="M24 3 C 29 11, 33 17, 31 25 C 30 30, 27 33, 24 33 C 21 33, 18 30, 17 25 C 15 17, 21 12, 24 3Z" fill={`url(#${id}o)`} />
        <path d="M24 13 C 27 18, 29 22, 28 27 C 27.4 30, 25.8 32, 24 32 C 22.2 32, 20.6 30, 20 27 C 19 22, 22 18, 24 13Z" fill={`url(#${id}i)`} />
        <ellipse cx="24" cy="28.5" rx="2.4" ry="3.4" fill="#5aa9ff" opacity=".55" />
      </g>
      {/* wick */}
      <rect x="23.1" y="31.5" width="1.8" height="4" rx=".9" fill="#3b1d0e" />
      {/* oil */}
      <ellipse cx="24" cy="36.5" rx="13" ry="2.6" fill="#f4b942" />
      {/* bowl */}
      <path d="M5 36 C 5 36, 6 48, 24 48 C 42 48, 43 36, 43 36 C 38 39, 30 39.6, 24 39.6 C 18 39.6, 10 39, 5 36Z" fill={`url(#${id}b)`} />
      <ellipse cx="24" cy="36" rx="19" ry="3.6" fill="none" stroke={`url(#${id}r)`} strokeWidth="1.6" />
      {/* base + gold band */}
      <path d="M16 47.5 H32 L30.5 51 H17.5Z" fill="#6b2610" />
      <path d="M9.5 42.6 C 16 45.6, 32 45.6, 38.5 42.6" fill="none" stroke="#ffd36b" strokeWidth="1" strokeDasharray="1.2 2" opacity=".85" />
    </svg>
  );
}
