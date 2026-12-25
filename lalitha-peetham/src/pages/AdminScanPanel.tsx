// Admin → Scan QR: reads the QR on a devotee's booking slip with the device camera (or a photo),
// shows the booking, and records today's temple visit. A booking becomes "completed" once
// every booked seva date has a visit (handled by POST /api/admin/bookings/:id/check-in).
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Html5Qrcode, CameraDevice } from 'html5-qrcode';
import {
  Camera, CameraOff, ImageUp, Loader2, AlertCircle, CheckCircle2, ScanLine, Search, MapPinCheck, TriangleAlert, Ban, Globe, SwitchCamera,
} from 'lucide-react';
import { api, ApiError } from '../api';
import { formatINR, type LalithaBooking } from '../data';
import SlipPrintButton from '../components/SlipPrintButton';
import { bookingToSlip } from '../slipPrint';

const READER_ID = 'lp-qr-reader';
const REF_RE = /SLP-\d{8}-[A-Z0-9]{5}/i;

const fmtDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const STATUS: Record<LalithaBooking['status'], { label: string; cls: string }> = {
  pending: { label: 'Payment pending', cls: 'bg-amber-500/15 text-amber-700 border-amber-500/30' },
  approved: { label: 'Approved', cls: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30' },
  completed: { label: 'Completed · visited', cls: 'bg-sky-500/15 text-sky-700 border-sky-500/30' },
  rejected: { label: 'Rejected', cls: 'bg-red-500/15 text-red-700 border-red-500/30' },
};

const panel = { borderColor: 'var(--at-border-dim)', background: 'var(--at-card-bg)' } as const;


export default function AdminScanPanel({ onUpdated }: { onUpdated: (b: LalithaBooking) => void }) {
  const scanner = useRef<Html5Qrcode | null>(null);
  const handling = useRef(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualRef, setManualRef] = useState('');

  // Camera switching
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<LalithaBooking | null>(null);
  const [today, setToday] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const getScanner = async () => {
    if (!scanner.current) {
      const { Html5Qrcode } = await import('html5-qrcode');
      scanner.current = new Html5Qrcode(READER_ID, false);
    }
    return scanner.current;
  };

  const mounted = useRef(true);
  const stopCamera = useCallback(async () => {
    const s = scanner.current;
    if (s?.isScanning) await s.stop().catch(() => {});
    if (mounted.current) setCameraOn(false);
  }, []);

  const lookup = useCallback(async (text: string) => {
    const ref = text.match(REF_RE)?.[0]?.toUpperCase();
    setSuccess('');
    setBooking(null);
    if (!ref) { setError('This QR code is not a Sri Lalitha Peetam booking slip.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await api.get<{ booking: LalithaBooking; today: string }>(`/api/admin/bookings/by-ref/${encodeURIComponent(ref)}`);
      setBooking(res.booking);
      setToday(res.today);
      navigator.vibrate?.(80);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not look up the booking.');
    } finally {
      setLoading(false);
    }
  }, []);

  const onDecoded = useCallback(async (text: string) => {
    if (handling.current) return;
    handling.current = true;
    await stopCamera();
    await lookup(text);
    handling.current = false;
  }, [lookup, stopCamera]);

  const startCamera = async (cameraId?: string) => {
    setCameraError('');
    setError('');
    setSuccess('');
    setBooking(null);
    setStarting(true);
    try {
      const s = await getScanner();

      // Get available cameras if not already fetched
      if (cameras.length === 0) {
        const { Html5Qrcode } = await import('html5-qrcode');
        const deviceList = await Html5Qrcode.getCameras();
        setCameras(deviceList);
        // Prefer back camera (environment) - usually last in list or has 'back/rear/environment' in label
        const backCameraIdx = deviceList.findIndex(c => /back|rear|environment/i.test(c.label));
        const preferredIdx = backCameraIdx >= 0 ? backCameraIdx : deviceList.length - 1;
        setCurrentCameraIndex(preferredIdx);
        cameraId = deviceList[preferredIdx]?.id;
      }

      const cameraConfig = cameraId
        ? { deviceId: cameraId }
        : { facingMode: 'environment' };

      await s.start(
        cameraConfig,
        { fps: 10, qrbox: (w, h) => { const size = Math.floor(Math.min(w, h) * 0.7); return { width: size, height: size }; } },
        text => { void onDecoded(text); },
        undefined,
      );
      // The page was closed while the camera was starting: switch it straight off again.
      if (!mounted.current) { await s.stop().catch(() => {}); return; }
      setCameraOn(true);
    } catch (e) {
      const msg = String(e);
      if (!mounted.current) return;
      setCameraError(
        /NotAllowed|Permission/i.test(msg) ? 'Camera permission was denied. Allow camera access in the browser and try again.'
          : /NotFound|no camera|Requested device not found/i.test(msg) ? 'No camera was found on this device. Use "Scan from photo" or enter the reference.'
            : /secure|https/i.test(msg) ? 'The camera only works on https:// (or localhost).'
              : 'Could not start the camera. Use "Scan from photo" or enter the reference.',
      );
    } finally {
      if (mounted.current) setStarting(false);
    }
  };

  // Camera starts by itself when this page opens (the browser asks for permission only the
  // first time), pauses while the tab is hidden, and is always switched off when the page closes.
  const startRef = useRef(startCamera);
  startRef.current = startCamera;
  useEffect(() => {
    mounted.current = true;
    const t = window.setTimeout(() => { void startRef.current(); }, 150);
    let pausedByHide = false;
    const onVis = () => {
      if (document.hidden) {
        if (scanner.current?.isScanning) { pausedByHide = true; void stopCamera(); }
      } else if (pausedByHide) {
        pausedByHide = false;
        void startRef.current();
      }
    };
    const onLeave = () => { const s = scanner.current; if (s?.isScanning) void s.stop().catch(() => {}); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onLeave);
    return () => {
      mounted.current = false;
      window.clearTimeout(t);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onLeave);
      onLeave();
    };
  }, [stopCamera]);

  const switchCamera = async () => {
    if (cameras.length < 2) return;
    const nextIndex = (currentCameraIndex + 1) % cameras.length;
    setCurrentCameraIndex(nextIndex);
    await stopCamera();
    await startCamera(cameras[nextIndex].id);
  };

  const scanPhoto = async (file: File | undefined) => {
    if (!file) return;
    await stopCamera();
    setError('');
    try {
      const s = await getScanner();
      const text = await s.scanFile(file, false);
      await lookup(text);
    } catch {
      setBooking(null);
      setError('No QR code could be read from that photo. Try a sharper, well-lit picture.');
    }
  };

  const checkIn = async (approve: boolean) => {
    if (!booking) return;
    setSaving(true);
    setError('');
    try {
      const res = await api.post<{ booking: LalithaBooking; completed: boolean }>(`/api/admin/bookings/${booking.id}/check-in`, { approve });
      setBooking(res.booking);
      onUpdated(res.booking);
      setSuccess(res.completed
        ? 'Visit recorded. The booking is now marked as completed.'
        : `Visit recorded for today (${res.booking.visit_count} of ${res.booking.seva_dates.length} dates).`);
      navigator.vibrate?.([60, 40, 60]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not record the visit.');
    } finally {
      setSaving(false);
    }
  };

  const visitedDates = new Set((booking?.visits ?? []).map(v => v.visit_date));
  const visitedToday = visitedDates.has(today);
  const scheduledToday = !!booking?.seva_dates.includes(today);
  const allDone = !!booking && (booking.visit_count ?? 0) >= Math.max(1, booking.seva_dates.length);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
      {/* Scanner */}
      <div className="rounded-2xl border p-5 space-y-4 h-fit" style={panel}>
        <div className="flex items-center gap-2">
          <ScanLine size={16} className="text-sacred-red" />
          <p className="font-serif text-lg text-warm-cream">Scan booking slip</p>
        </div>
        <p className="text-xs text-warm-cream/50">Point the camera at the QR code on the devotee's slip. The booking opens automatically.</p>

        <div className="relative overflow-hidden rounded-xl bg-stone-900 aspect-square">
          <div id={READER_ID} className="w-full h-full [&_video]:!w-full [&_video]:!h-full [&_video]:object-cover" />
          {!cameraOn && (
            <div className="absolute inset-0 grid place-items-center text-center p-6 text-white/70">
              <div>
                <Camera size={36} className="mx-auto mb-3 text-white/40" />
                <p className="text-sm">{starting ? 'Starting camera…' : 'Camera is off'}</p>
              </div>
            </div>
          )}
        </div>

        {cameraError && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800">
            <AlertCircle size={14} className="mt-0.5 shrink-0" /> {cameraError}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {cameraOn ? (
            <>
              <button type="button" onClick={() => void stopCamera()} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm text-warm-cream" style={{ borderColor: 'var(--at-border-input)' }}>
                <CameraOff size={15} /> Stop
              </button>
              {cameras.length > 1 && (
                <button type="button" onClick={() => void switchCamera()} disabled={starting} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm text-warm-cream" style={{ borderColor: 'var(--at-border-input)' }} title={`Switch camera (${currentCameraIndex + 1}/${cameras.length})`}>
                  <SwitchCamera size={15} /> Switch
                </button>
              )}
            </>
          ) : (
            <button type="button" onClick={() => void startCamera()} disabled={starting} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white text-xs font-ui tracking-widest uppercase">
              {starting ? <Loader2 size={15} className="animate-spin" /> : <Camera size={15} />} {booking ? 'Scan next' : 'Start camera'}
            </button>
          )}
          <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm text-warm-cream cursor-pointer" style={{ borderColor: 'var(--at-border-input)' }}>
            <ImageUp size={15} /> Photo
            <input type="file" accept="image/*" className="sr-only" onChange={e => { void scanPhoto(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>

        {/* Camera info when multiple cameras available */}
        {cameraOn && cameras.length > 1 && (
          <p className="text-[10px] text-warm-cream/40 text-center">
            Camera {currentCameraIndex + 1} of {cameras.length}: {cameras[currentCameraIndex]?.label || 'Unknown'}
          </p>
        )}

        <form onSubmit={e => { e.preventDefault(); void lookup(manualRef); }} className="flex gap-2">
          <input
            value={manualRef}
            onChange={e => setManualRef(e.target.value)}
            placeholder="Or type reference: SLP-20261107-AB3CD"
            className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm text-warm-cream bg-white border focus:outline-none focus:border-spiritual-gold/50 uppercase placeholder:normal-case"
            style={{ borderColor: 'var(--at-border-input)' }}
          />
          <button type="submit" aria-label="Look up reference" className="px-3 rounded-lg border text-warm-cream/70 hover:text-warm-cream" style={{ borderColor: 'var(--at-border-input)' }}><Search size={15} /></button>
        </form>
      </div>

      {/* Result */}
      <div className="rounded-2xl border p-5 sm:p-6 min-h-[320px]" style={panel}>
        {loading ? (
          <div className="h-full grid place-items-center py-16"><Loader2 className="animate-spin text-warm-cream/40" /></div>
        ) : error && !booking ? (
          <div className="h-full grid place-items-center text-center py-16">
            <div>
              <AlertCircle size={36} className="mx-auto mb-3 text-red-600" />
              <p className="text-sm text-red-700 max-w-sm">{error}</p>
            </div>
          </div>
        ) : !booking ? (
          <div className="h-full grid place-items-center text-center py-16 text-warm-cream/45">
            <div>
              <ScanLine size={40} className="mx-auto mb-3 text-warm-cream/25" />
              <p className="text-sm">Scan a slip to see the booking here.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-lg font-bold text-sacred-red">{booking.booking_ref}</p>
                <p className="font-serif text-2xl text-warm-cream mt-1">{booking.devotee_name}</p>
                <a href={`tel:${booking.mobile}`} className="text-sm text-warm-cream/60 hover:text-warm-cream">+91 {booking.mobile}</a>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className={`px-3 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-wider ${STATUS[booking.status].cls}`}>{STATUS[booking.status].label}</span>
                <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${booking.seva_mode === 'online' ? 'border-sky-500/30 text-sky-700' : 'border-stone-300 text-warm-cream/60'}`}>
                  {booking.seva_mode === 'online' ? 'Online seva' : 'Temple visit'}
                </span>
                <SlipPrintButton slip={() => bookingToSlip(booking)} useDeviceSettings label="Reprint slip" menuAlign="right"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-stone-300 text-[11px] text-warm-cream/70 hover:text-warm-cream" />

              </div>
            </div>

            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 text-sm">
              {([
                ['Seva', booking.seva_name],
                ['Category · type', `${booking.seva_category.replace(/\s*\(.*\)\s*$/, '')} · ${booking.seva_type}`],
                ['Gotram', booking.gotram],
                ['Nakshatram', booking.nakshatram],
                ['Family members', booking.family_members],
                ['Amount · UTR', `${formatINR(booking.total_amount)} · ${booking.upi_reference ?? '—'}`],
              ] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/40">{k}</dt>
                  <dd className="text-warm-cream/90 mt-0.5 break-words">{v || '—'}</dd>
                </div>
              ))}
            </dl>

            <div>
              <p className="font-ui text-[9px] tracking-[0.2em] uppercase text-warm-cream/40 mb-2">Seva dates · visits {booking.visit_count ?? 0}/{booking.seva_dates.length}</p>
              <div className="flex flex-wrap gap-2">
                {booking.seva_dates.map(d => (
                  <span key={d} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${
                    visitedDates.has(d) ? 'bg-sky-500/15 border-sky-500/30 text-sky-700'
                      : d === today ? 'bg-spiritual-gold/20 border-spiritual-gold/50 text-warm-cream font-semibold'
                        : 'border-stone-300 text-warm-cream/60'
                  }`}>
                    {visitedDates.has(d) && <MapPinCheck size={12} />} {fmtDate(d)}{d === today && ' · today'}
                  </span>
                ))}
              </div>
              {booking.visits && booking.visits.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-warm-cream/55">
                  {booking.visits.map(v => (
                    <li key={v.visit_date}>Checked in {fmtDateTime(v.checked_in_at)} by {v.checked_in_by}</li>
                  ))}
                </ul>
              )}
            </div>

            {booking.admin_notes && (
              <p className="text-xs rounded-lg border px-3 py-2 text-warm-cream/70" style={{ borderColor: 'var(--at-border-dim)' }}>Note: {booking.admin_notes}</p>
            )}

            {/* Outcome / warnings */}
            {success && (
              <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800">
                <CheckCircle2 size={18} className="shrink-0" /> {success}
              </div>
            )}
            {error && (
              <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700">
                <AlertCircle size={16} className="shrink-0" /> {error}
              </div>
            )}

            {!success && (
              booking.seva_mode === 'online' ? (
                <div className="flex items-start gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-800">
                  <Globe size={16} className="mt-0.5 shrink-0" /> This is an <b>online seva</b>: the priests perform it on the devotee's behalf, so it is not a temple visit and is not counted in footfall. Mark it completed from Seva Bookings once performed.
                </div>
              ) : booking.status === 'rejected' ? (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700">
                  <Ban size={16} className="shrink-0" /> This booking was rejected. Do not admit on this slip.
                </div>
              ) : allDone ? (
                <div className="flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-800">
                  <MapPinCheck size={16} className="shrink-0" /> All booked dates have already been visited. This slip has been fully used.
                </div>
              ) : visitedToday ? (
                <div className="flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-800">
                  <MapPinCheck size={16} className="shrink-0" /> Already checked in today.
                </div>
              ) : (
                <div className="space-y-3">
                  {!scheduledToday && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800">
                      <TriangleAlert size={16} className="mt-0.5 shrink-0" /> This seva is not scheduled for today. You can still record the visit if the temple allows it.
                    </div>
                  )}
                  {booking.status === 'pending' ? (
                    <>
                      <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800">
                        <TriangleAlert size={16} className="mt-0.5 shrink-0" /> Payment not yet approved. Check UTR <span className="font-mono">{booking.upi_reference ?? '—'}</span> before admitting.
                      </div>
                      <button type="button" disabled={saving} onClick={() => void checkIn(true)} className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-ui font-semibold tracking-widest uppercase">
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Approve payment & mark visited
                      </button>
                    </>
                  ) : (
                    <button type="button" disabled={saving} onClick={() => void checkIn(false)} className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-ui font-semibold tracking-widest uppercase">
                      {saving ? <Loader2 size={16} className="animate-spin" /> : <MapPinCheck size={16} />} Mark as visited
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
