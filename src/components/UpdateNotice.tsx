import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';

declare const __BUILD_ID__: string;

/** Asks the server which version is live. */
async function liveVersion(): Promise<string | null> {
  try {
    const res = await fetch('/version.json', { cache: 'no-store' });
    return res.ok ? (await res.json()).version ?? null : null;
  } catch { return null; }
}
/** The server tells the browser to clear this site's saved files, then the page opens fresh. */
export async function refreshSite() {
  await Promise.race([fetch('/api/clear-cache', { method: 'POST' }).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
  window.location.reload();
}

/** Shown when a newer version of the website is published while this page is open. */
export default function UpdateNotice() {
  const [version, setVersion] = useState('');
  const [hidden, setHidden] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let last = 0;
    const check = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 30_000) return;
      last = Date.now();
      const v = await liveVersion();
      if (v && v !== __BUILD_ID__) setVersion(v);
    };
    const first = setTimeout(check, 5000), timer = setInterval(check, 120_000);
    document.addEventListener('visibilitychange', check);
    return () => { clearTimeout(first); clearInterval(timer); document.removeEventListener('visibilitychange', check); };
  }, []);
  const open = version !== '' && version !== hidden;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-[10000] flex justify-center px-4">
      {open && (
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl bg-[#FDFBF7] py-3 pl-4 pr-2 text-[#2D0F0B] shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
          <p className="flex-1 leading-snug">This website has been updated.</p>
          <button type="button" disabled={busy} onClick={() => { setBusy(true); void refreshSite(); }}
            className="flex min-h-11 items-center gap-2 rounded-lg bg-[#A02D23] px-4 font-semibold text-white hover:bg-[#84231B] disabled:opacity-70">
            <RefreshCw size={18} aria-hidden="true" className={busy ? 'animate-spin motion-reduce:animate-none' : ''} />Refresh
          </button>
          <button type="button" onClick={() => setHidden(version)} aria-label="Not now" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-black/5"><X size={18} aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}
