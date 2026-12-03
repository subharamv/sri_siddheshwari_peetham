// Link between Admin → Counter and the devotee-facing screen (/devotee-screen).
// Both windows run in the same browser, so they talk over a BroadcastChannel: nothing goes
// through the server and nothing is stored. The counter sends what the devotee should see;
// the screen announces itself so the counter can show "connected" and resend the state.
import { useEffect, useRef, useState } from 'react';

export const DEVOTEE_SCREEN_PATH = '/devotee-screen';
const CHANNEL = 'lp-devotee-screen';
const WINDOW_NAME = 'lp-devotee-screen';

export type DisplayPayMethod = 'cash' | 'card' | 'UPI' | 'credit';

export type DisplayState =
  | { phase: 'idle' }
  | {
    phase: 'ticket';
    devotee: { name: string; gotram: string; nakshatram: string; family: string };
    seva: { name: string; category: string; type: string; mode: 'offline' | 'online'; slot: string } | null;
    dates: string[];
    unitPrice: number;
    total: number;
    method: DisplayPayMethod | null;
    qr: string;          // data URL of the UPI QR (only when paying by UPI)
    upiId: string;
    payee: string;
  }
  | { phase: 'issued'; ref: string; name: string; seva: string; dates: string[]; total: number; credit: boolean; method: string };

type Msg =
  | { type: 'state'; state: DisplayState }
  | { type: 'hello' }   // screen opened: please send the current state
  | { type: 'alive' };  // heartbeat from the screen

const channel = () => (typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CHANNEL));

/** Counter side: keeps the devotee screen in sync with `state`; reports whether a screen is open. */
export function useDevoteeScreenSender(state: DisplayState) {
  const [connected, setConnected] = useState(false);
  const latest = useRef(state);
  const ch = useRef<BroadcastChannel | null>(null);
  const lastSeen = useRef(0);

  useEffect(() => {
    const c = channel();
    ch.current = c;
    if (!c) return;
    c.onmessage = (e: MessageEvent<Msg>) => {
      if (e.data.type === 'hello' || e.data.type === 'alive') {
        lastSeen.current = Date.now();
        setConnected(true);
        if (e.data.type === 'hello') c.postMessage({ type: 'state', state: latest.current } satisfies Msg);
      }
    };
    // Ask an already-open screen to say hello, and drop "connected" when heartbeats stop.
    c.postMessage({ type: 'state', state: latest.current } satisfies Msg);
    const t = window.setInterval(() => { if (Date.now() - lastSeen.current > 7000) setConnected(false); }, 2000);
    return () => {
      // Leaving the Counter page: the screen goes back to the temple slides.
      c.postMessage({ type: 'state', state: { phase: 'idle' } } satisfies Msg);
      window.clearInterval(t);
      c.close();
    };
  }, []);

  useEffect(() => {
    latest.current = state;
    ch.current?.postMessage({ type: 'state', state } satisfies Msg);
  }, [state]);

  return connected;
}

/** Screen side: latest state from the counter, plus heartbeats so the counter knows it is open. */
export function useDevoteeScreenReceiver() {
  const [state, setState] = useState<DisplayState>({ phase: 'idle' });
  useEffect(() => {
    const c = channel();
    if (!c) return;
    c.onmessage = (e: MessageEvent<Msg>) => { if (e.data.type === 'state') setState(e.data.state); };
    c.postMessage({ type: 'hello' } satisfies Msg);
    const t = window.setInterval(() => c.postMessage({ type: 'alive' } satisfies Msg), 3000);
    return () => { window.clearInterval(t); c.close(); };
  }, []);
  return state;
}

type ScreenDetailed = { availLeft: number; availTop: number; availWidth: number; availHeight: number; isPrimary?: boolean };

/**
 * Opens (or focuses) the devotee screen. On browsers with the Window Management API (Chrome/Edge)
 * and a second monitor, it opens directly on the other monitor; otherwise as a window the staff
 * drag onto the devotee's monitor. Must be called from a click.
 */
export async function openDevoteeScreen(): Promise<'other-monitor' | 'window' | 'blocked'> {
  let features = 'popup,width=1280,height=800';
  let placed = false;
  try {
    const getDetails = (window as unknown as { getScreenDetails?: () => Promise<{ screens: ScreenDetailed[]; currentScreen: ScreenDetailed }> }).getScreenDetails;
    if (getDetails && (window.screen as Screen & { isExtended?: boolean }).isExtended) {
      const details = await getDetails.call(window);
      const other = details.screens.find(s => s !== details.currentScreen);
      if (other) {
        features = `popup,left=${other.availLeft},top=${other.availTop},width=${other.availWidth},height=${other.availHeight}`;
        placed = true;
      }
    }
  } catch { /* permission refused: fall back to a normal window */ }
  const w = window.open(DEVOTEE_SCREEN_PATH, WINDOW_NAME, features);
  if (!w) return 'blocked';
  w.focus();
  return placed ? 'other-monitor' : 'window';
}
