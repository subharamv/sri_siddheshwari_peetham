/**
 * TempleMusic — devotional audio for the header. Plays a Devi stotram from YouTube through a
 * hidden IFrame-API player. Browsers block autoplay with sound, so it starts only when the
 * devotee presses play (or taps anywhere after a reload, if it was on); on/off, track, position and
 * mute are remembered per device.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export const TRACKS = [
  { id: 'aEOuPMSWPuM', title: 'Sri Lalitha Sahasranamam', artist: 'M.S. Subbulakshmi' },
  { id: 'Mb8HvPe7Tks', title: 'Sri Lalitha Sahasranamam', artist: 'M.S. Subbulakshmi · Devi Stotram' },
  { id: 'U_O3wNwT9fk', title: 'Sri Matha Lalitha Devi Songs', artist: 'Ammavari Bhakti Jukebox' },
];

type YTPlayer = {
  playVideo(): void; pauseVideo(): void; setVolume(v: number): void; destroy(): void;
  loadVideoById(id: string): void; getPlayerState(): number; getCurrentTime(): number;
};
type YTApi = { Player: new (el: HTMLElement, opts: unknown) => YTPlayer; PlayerState: { ENDED: number } };
declare global { interface Window { YT?: YTApi; onYouTubeIframeAPIReady?: () => void } }

let apiPromise: Promise<YTApi> | null = null;
function loadYouTubeApi(): Promise<YTApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise(resolve => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT!); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

const STATE_KEY = 'lp-music-state';
type Saved = { on: boolean; track: number; t: number };
const loadSaved = (): Saved => {
  try {
    const j = JSON.parse(read(STATE_KEY) ?? '{}');
    return { on: !!j.on, track: Number.isInteger(j.track) && j.track >= 0 && j.track < TRACKS.length ? j.track : 0, t: Number(j.t) > 0 ? Number(j.t) : 0 };
  } catch { return { on: false, track: 0, t: 0 }; }
};

export function useTempleMusic() {
  const saved = useRef<Saved>(loadSaved()).current;
  const host = useRef<HTMLDivElement | null>(null);
  const player = useRef<YTPlayer | null>(null);
  const creating = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(read('lp-music-muted') === '1');
  const [track, setTrack] = useState(saved.track);
  const trackRef = useRef(saved.track);
  const startAt = useRef(saved.on ? saved.t : 0);
  const wantPlay = useRef(false);
  const resumeCleanup = useRef<() => void>(() => {});

  const persist = useCallback((on: boolean) => {
    let t = 0;
    try { t = Math.floor(player.current?.getCurrentTime?.() ?? 0); } catch { /* player not ready */ }
    write(STATE_KEY, JSON.stringify({ on, track: trackRef.current, t }));
  }, []);

  const next = useCallback(() => {
    const n = (trackRef.current + 1) % TRACKS.length;
    trackRef.current = n; setTrack(n);
    player.current?.loadVideoById(TRACKS[n].id);
  }, []);

  const ensure = useCallback(async () => {
    if (player.current || creating.current || !host.current) return;
    creating.current = true;
    const YT = await loadYouTubeApi();
    if (player.current || !host.current) { creating.current = false; return; }
    const el = document.createElement('div');
    host.current.appendChild(el);
    player.current = new YT.Player(el, {
      width: '1', height: '1', videoId: TRACKS[trackRef.current].id,
      playerVars: { playsinline: 1, controls: 0, disablekb: 1, rel: 0, start: startAt.current, origin: window.location.origin },
      events: {
        onReady: () => {
          setReady(true);
          player.current?.setVolume(muted ? 0 : 45);
          if (wantPlay.current) player.current?.playVideo();
        },
        onStateChange: (e: { data: number }) => {
          if (e.data === 1) { setPlaying(true); persist(true); }
          else if (e.data === 2) setPlaying(false);
          else if (e.data === YT.PlayerState.ENDED) next();
        },
        // Uploader disabled embedding or the video was removed: move on.
        onError: () => next(),
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = useCallback((i: number) => {
    trackRef.current = i; setTrack(i); wantPlay.current = true; startAt.current = 0;
    if (player.current) player.current.loadVideoById(TRACKS[i].id); else void ensure();
  }, [ensure]);

  const toggle = useCallback(() => {
    if (!player.current) { wantPlay.current = true; void ensure(); return; }
    if (playing) { wantPlay.current = false; player.current.pauseVideo(); persist(false); }
    else { wantPlay.current = true; player.current.playVideo(); }
  }, [ensure, playing, persist]);

  const toggleMute = useCallback(() => {
    setMuted(m => { write('lp-music-muted', m ? '0' : '1'); player.current?.setVolume(m ? 45 : 0); return !m; });
  }, []);

  // Reloading or typing another address restarts the player. If the music was on, try to carry on
  // by itself right away (some browsers allow it for a site people use often); if the browser
  // blocks that, pick it up on the visitor's first tap or keypress instead.
  useEffect(() => {
    if (!saved.on) return;
    wantPlay.current = true;
    void ensure();
    const events = ['pointerdown', 'keydown', 'touchend'] as const;
    const resume = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('[data-music-ui]')) return; // the player's own controls handle it
      wantPlay.current = true;
      if (player.current) player.current.playVideo(); else void ensure();
    };
    events.forEach(n => document.addEventListener(n, resume, true));
    resumeCleanup.current = () => events.forEach(n => document.removeEventListener(n, resume, true));
    return () => resumeCleanup.current();
  }, [saved.on, ensure]);

  // Once it is actually playing, the tap fallback is no longer needed.
  useEffect(() => { if (playing) resumeCleanup.current(); }, [playing]);

  // Remember the position while playing.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => persist(true), 4000);
    const onHide = () => persist(true);
    window.addEventListener('pagehide', onHide);
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', onHide); };
  }, [playing, persist]);

  useEffect(() => () => { player.current?.destroy(); player.current = null; }, []);

  return { host, ready, playing, muted, track, toggle, toggleMute, next, select, started: !!player.current || wantPlay.current };
}

/** Three moving bars shown while the music plays. */
export function Equalizer({ active, className = '' }: { active: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-end gap-[2px] h-3.5 ${className}`} aria-hidden>
      {[0, 1, 2, 3].map(i => (
        <span key={i} className="w-[2.5px] rounded-full bg-current origin-bottom"
          style={{ height: '100%', transform: active ? undefined : 'scaleY(0.25)', animation: active ? `lp-eq ${0.9 + i * 0.17}s ease-in-out ${i * 0.1}s infinite alternate` : undefined }} />
      ))}
    </span>
  );
}

/** Floating round button (bottom-right) with a hover track picker, like the Siddheswari site. */
export default function FloatingMusic() {
  const m = useTempleMusic();
  const [menu, setMenu] = useState(false);
  return (
    <>
      <div ref={m.host} aria-hidden className="fixed -left-[9999px] top-0 w-px h-px overflow-hidden" />
      <div data-music-ui className="fixed bottom-6 right-5 md:bottom-10 md:right-10 z-[100] flex flex-col items-end gap-2"
        onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)}>
        {menu && (
          <div className="bg-[#2a1410]/95 backdrop-blur-xl border border-spiritual-gold/30 rounded-2xl overflow-hidden shadow-2xl">
            <p className="px-4 pt-3 pb-1.5 font-ui text-[9px] tracking-[0.3em] uppercase text-white/40">Devotional Music</p>
            {TRACKS.map((t, i) => (
              <button key={t.id} type="button" onClick={() => m.select(i)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 transition-colors text-left">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${m.track === i ? 'bg-spiritual-gold' : 'bg-white/25'}`} />
                <span className={`font-ui text-[10px] tracking-widest uppercase whitespace-nowrap ${m.track === i ? 'text-spiritual-gold' : 'text-white/60'}`}>{t.title.replace('Sri ', '')}{i === 1 ? ' II' : ''}</span>
              </button>
            ))}
            <div className="h-px bg-white/10 mx-3 my-1" />
            <button type="button" onClick={m.toggle} className="w-full px-4 py-2.5 pb-3 text-left hover:bg-white/10 transition-colors">
              <span className={`font-ui text-[9px] tracking-widest uppercase ${m.playing ? 'text-spiritual-gold' : 'text-white/40'}`}>{m.playing ? 'Playing · tap to pause' : 'Paused · tap to play'}</span>
            </button>
          </div>
        )}
        <button type="button" onClick={m.toggle} aria-label={m.playing ? 'Pause devotional music' : 'Play devotional music'} aria-pressed={m.playing}
          className="relative w-14 h-14 rounded-full flex items-center justify-center bg-sacred-red/10 backdrop-blur-xl border border-sacred-red/30 text-sacred-red hover:bg-sacred-red hover:text-white transition-all active:scale-95 shadow-2xl">
          {m.playing && <span className="absolute inset-0 rounded-full border border-spiritual-gold/60 animate-ping" aria-hidden />}
          {m.playing ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>
      </div>
    </>
  );
}
