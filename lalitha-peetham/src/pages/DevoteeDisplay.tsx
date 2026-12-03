// Devotee-facing screen at the temple counter (/devotee-screen), opened from Admin → Counter
// and placed on a monitor that faces the devotee.
//   idle    → slideshow of the temple (images, timings, blessings)
//   ticket  → the devotee's details, seva, dates and amount; the UPI QR when paying by UPI
//   issued  → "ticket confirmed", then back to the slides
// It shows only what the counter window in the same browser sends; it loads no booking data itself.
import { useEffect, useState } from 'react';
import { Maximize2, CheckCircle2, CreditCard, Banknote, Smartphone, HandCoins } from 'lucide-react';
import { TEMPLE, formatINR } from '../data';
import { HERO_SLIDES, DEITY_IMAGES, type Pic } from '../media';
import { useDevoteeScreenReceiver, type DisplayState } from '../counterDisplay';

// Hero slides + deity images, without repeats (some images appear in both lists).
const SLIDES: Pic[] = [...HERO_SLIDES, ...Object.values(DEITY_IMAGES)].filter((p, i, all) => all.findIndex(q => q.img === p.img) === i);
const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const TYPE_LABEL: Record<string, string> = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' };

export default function DevoteeDisplay() {
  const state = useDevoteeScreenReceiver();
  const [isFull, setIsFull] = useState(!!document.fullscreenElement);
  // After a ticket is confirmed, return to the slides even if the counter stays on that screen.
  const [issuedExpired, setIssuedExpired] = useState(false);

  useEffect(() => {
    document.title = `${TEMPLE.name} · Devotee screen`;
    const onFs = () => setIsFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    setIssuedExpired(false);
    if (state.phase !== 'issued') return;
    const t = window.setTimeout(() => setIssuedExpired(true), 30_000);
    return () => window.clearTimeout(t);
  }, [state]);

  // The "Full screen" button shows when the mouse moves and hides again, so it never covers content.
  const [showButton, setShowButton] = useState(true);
  useEffect(() => {
    let t = window.setTimeout(() => setShowButton(false), 6000);
    const onMove = () => {
      setShowButton(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => setShowButton(false), 3000);
    };
    window.addEventListener('mousemove', onMove);
    return () => { window.clearTimeout(t); window.removeEventListener('mousemove', onMove); };
  }, []);

  const goFull = () => { document.documentElement.requestFullscreen?.().catch(() => {}); };
  const view: DisplayState = state.phase === 'issued' && issuedExpired ? { phase: 'idle' } : state;

  return (
    <div className={`fixed inset-0 overflow-hidden bg-cream text-ink select-none ${showButton ? '' : 'cursor-none'}`} onDoubleClick={goFull}>
      {view.phase === 'idle' && <Slides />}
      {view.phase === 'ticket' && <TicketView s={view} />}
      {view.phase === 'issued' && <IssuedView s={view} />}

      {!isFull && showButton && (
        <button type="button" onClick={goFull}
          className="absolute top-4 right-4 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 text-white text-sm backdrop-blur hover:bg-black/75">
          <Maximize2 size={16} /> Full screen
        </button>
      )}
    </div>
  );
}

// ── idle: temple slideshow ────────────────────────────────────────────────────
function Slides() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setI(n => (n + 1) % SLIDES.length), 7000);
    return () => window.clearInterval(t);
  }, []);
  const info = [
    { k: 'timings', node: (
      <div className="space-y-2">
        <p className="font-ui text-xs tracking-[0.3em] uppercase text-spiritual-gold">Temple timings · దర్శన సమయాలు</p>
        {TEMPLE.timings.map(t => <p key={t.label} className="text-3xl"><span className="text-white/60">{t.label}</span> &nbsp;{t.value}</p>)}
      </div>
    ) },
    { k: 'seva', node: (
      <div className="space-y-2">
        <p className="font-ui text-xs tracking-[0.3em] uppercase text-spiritual-gold">Book a seva · సేవ బుక్ చేయండి</p>
        <p className="text-3xl leading-snug">Ask at the counter, or book online and track it in My Bookings.</p>
      </div>
    ) },
    { k: 'quote', node: <p className="font-serif text-5xl text-spiritual-gold">{TEMPLE.quote}</p> },
  ];
  const card = info[Math.floor(i / 2) % info.length];

  return (
    <div className="absolute inset-0 bg-black">
      {SLIDES.map((s, n) => (
        <img key={s.img} src={s.img} alt="" aria-hidden={n !== i}
          className="absolute inset-0 w-full h-full object-contain transition-opacity duration-[1500ms]"
          style={{ opacity: n === i ? 1 : 0, objectPosition: s.pos }} />
      ))}
      <div className="absolute inset-x-0 bottom-0 p-10 pt-40 bg-gradient-to-t from-black/90 via-black/60 to-transparent text-white">
        <div className="flex items-end justify-between gap-10">
          <div>
            <p className="font-serif text-6xl leading-tight">{TEMPLE.fullName}</p>
            <p className="mt-1 text-3xl text-spiritual-gold">{TEMPLE.teluguName}</p>
            <p className="mt-3 text-xl text-white/70">{SLIDES[i].cap}</p>
          </div>
          <div key={card.k} className="max-w-xl text-right animate-[fadeIn_1s_ease]">{card.node}</div>
        </div>
      </div>
    </div>
  );
}

// ── ticket in progress ────────────────────────────────────────────────────────
const METHOD: Record<string, { label: string; te: string; Icon: typeof Banknote }> = {
  cash: { label: 'Cash', te: 'నగదు', Icon: Banknote },
  card: { label: 'Card', te: 'కార్డు', Icon: CreditCard },
  UPI: { label: 'UPI', te: 'యూపీఐ', Icon: Smartphone },
  credit: { label: 'Credit', te: 'క్రెడిట్', Icon: HandCoins },
};

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="py-3 border-b border-stone-200 last:border-0">
      <p className="font-ui text-xs tracking-[0.25em] uppercase text-stone-500">{label}</p>
      <p className="mt-1 text-3xl font-medium text-ink break-words">{value}</p>
    </div>
  );
}

function TicketView({ s }: { s: Extract<DisplayState, { phase: 'ticket' }> }) {
  const m = s.method ? METHOD[s.method] : null;
  const showQr = s.method === 'UPI' && !!s.qr && s.total > 0;
  return (
    <div className="absolute inset-0 flex flex-col">
      <header className="flex items-center justify-between px-10 py-5 bg-sacred-red text-white">
        <p className="font-serif text-4xl">{TEMPLE.name}</p>
        <p className="text-2xl text-white/85">Seva ticket · సేవా టికెట్</p>
      </header>

      <div className="flex-1 grid grid-cols-2 gap-10 p-10 min-h-0">
        {/* Details to check */}
        <section className="rounded-3xl bg-white border border-stone-200 shadow-sm p-8 overflow-hidden">
          <p className="text-xl text-stone-500 mb-2">Please check your details · మీ వివరాలు సరిచూసుకోండి</p>
          <Row label="Devotee · భక్తుడు" value={s.devotee.name} />
          <Row label="Gotram · గోత్రం" value={s.devotee.gotram} />
          <Row label="Nakshatram · నక్షత్రం" value={s.devotee.nakshatram} />
          <Row label="Family · కుటుంబ సభ్యులు" value={s.devotee.family} />
          {s.seva && <Row label="Seva · సేవ" value={`${s.seva.name} (${TYPE_LABEL[s.seva.type] ?? s.seva.type})`} />}
          {s.seva?.slot && <Row label="Time slot · సమయం" value={s.seva.slot} />}
          {s.dates.length > 0 && (
            <Row label={`Date${s.dates.length > 1 ? 's' : ''} · తేదీలు`}
              value={s.dates.length <= 4 ? s.dates.map(fmtDate).join(', ') : `${fmtDate(s.dates[0])} … ${fmtDate(s.dates[s.dates.length - 1])} (${s.dates.length} days)`} />
          )}
        </section>

        {/* Amount + payment */}
        <section className="rounded-3xl bg-white border border-stone-200 shadow-sm p-8 flex flex-col items-center justify-center text-center">
          {s.total > 0 ? (
            <>
              <p className="text-2xl text-stone-500">Amount to pay · చెల్లించవలసిన మొత్తం</p>
              <p className="mt-2 font-serif text-8xl text-sacred-red">{formatINR(s.total)}</p>
              {s.unitPrice > 0 && s.dates.length > 1 && <p className="mt-1 text-xl text-stone-500">{formatINR(s.unitPrice)} × {s.dates.length}</p>}
              {showQr ? (
                <div className="mt-6 flex flex-col items-center">
                  <img src={s.qr} alt={`Scan to pay ${formatINR(s.total)}`} className="w-[min(46vh,30vw)] h-[min(46vh,30vw)] rounded-2xl border border-stone-200 p-2 bg-white" />
                  <p className="mt-4 text-3xl font-bold tracking-wide text-ink">{s.payee}</p>
                  <p className="font-mono text-xl text-sacred-red">{s.upiId}</p>
                  <p className="mt-2 text-xl text-stone-600">Scan with any UPI app · ఏదైనా UPI యాప్‌తో స్కాన్ చేయండి</p>
                </div>
              ) : m ? (
                <p className="mt-8 inline-flex items-center gap-3 text-4xl text-ink"><m.Icon size={40} /> {m.label} · {m.te}</p>
              ) : (
                <p className="mt-8 text-2xl text-stone-500">The counter will tell you how to pay.</p>
              )}
            </>
          ) : (
            <p className="font-serif text-5xl text-sacred-red/80">{TEMPLE.quote}</p>
          )}
        </section>
      </div>
    </div>
  );
}

// ── ticket confirmed ──────────────────────────────────────────────────────────
function IssuedView({ s }: { s: Extract<DisplayState, { phase: 'issued' }> }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-10 bg-cream">
      <CheckCircle2 size={120} className="text-emerald-600" />
      <p className="mt-6 font-serif text-7xl text-ink">Seva confirmed</p>
      <p className="mt-2 text-4xl text-stone-600">సేవ నిర్ధారించబడింది</p>
      <p className="mt-8 font-mono text-5xl text-sacred-red">{s.ref}</p>
      <p className="mt-6 text-3xl text-ink">{s.name} · {s.seva}</p>
      <p className="mt-2 text-2xl text-stone-600">{s.dates.length <= 3 ? s.dates.map(fmtDate).join(', ') : `${s.dates.length} dates from ${fmtDate(s.dates[0])}`}</p>
      <p className={`mt-6 text-4xl font-semibold ${s.credit ? 'text-amber-700' : 'text-emerald-700'}`}>
        {formatINR(s.total)} · {s.credit ? 'Payment due' : `Paid by ${s.method === 'UPI' ? 'UPI' : s.method}`}
      </p>
      <p className="mt-10 font-serif text-4xl text-spiritual-gold">{TEMPLE.quote}</p>
    </div>
  );
}

