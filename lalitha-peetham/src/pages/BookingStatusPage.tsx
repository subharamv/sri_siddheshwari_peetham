import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone, Ticket, Loader2, CheckCircle2, AlertCircle, CalendarDays, ChevronLeft, Download, FileDown, MapPinCheck,
} from 'lucide-react';
import { downloadBookingSlip, type SlipData } from '../slip';
import SlipPrintButton from '../components/SlipPrintButton';
import Phrase from '../components/Phrase';
import { api } from '../api';
import { TEMPLE, formatINR } from '../data';
import SiteHeaderV2 from '../components/SiteHeaderV2';
import { SiteFooter } from './HomePage';
import { navigateTo } from '../nav';

const inputCls = 'w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-ink text-sm shadow-sm focus:outline-none focus:border-sacred-red/60 focus:ring-4 focus:ring-sacred-red/10 transition placeholder-stone-400';
const labelCls = 'block font-ui text-[10px] tracking-[0.15em] uppercase text-stone-600 mb-1.5 font-semibold';
const cardCls = 'rounded-3xl bg-white border border-stone-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(120,53,15,0.12)]';

interface BookingResult {
  ref: string;
  date: string;
  seva: string;
  total: number;
  status: string;
  sevaType?: string;
  devotee?: string;
  visits: number;
  dateCount: number;
  slip: SlipData;
}

type ApiBooking = SlipData & { seva_date: string; visit_count: number };

export default function BookingStatusPage({ onBack }: { onBack: () => void }) {
  // Arriving from a just-completed booking: /my-bookings?mobile=…&ref=… looks the number up straight
  // away and puts that booking first.
  const params = useRef(new URLSearchParams(window.location.search)).current;
  const highlightRef = params.get('ref') ?? '';
  const [phone, setPhone] = useState(params.get('mobile') ?? '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<'idle' | 'found' | 'notfound' | 'error'>('idle');
  const [bookings, setBookings] = useState<BookingResult[]>([]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    void lookup(phone);
  };

  const lookup = async (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 10) return;
    const normalized = digits.slice(-10);

    setLoading(true);
    setResult('idle');
    try {
      const res = await api.get<{ bookings: ApiBooking[] }>(`/api/bookings?mobile=${normalized}`);
      if (!res.bookings || res.bookings.length === 0) {
        setResult('notfound');
        setBookings([]);
      } else {
        setResult('found');
        const mapped = res.bookings.map(b => ({
          ref: b.booking_ref,
          date: b.seva_date,
          seva: b.seva_name,
          total: b.total_amount,
          status: b.status,
          sevaType: b.seva_type,
          devotee: b.devotee_name,
          visits: b.visit_count ?? 0,
          dateCount: b.seva_dates?.length ?? 1,
          slip: b,
        }));
        // The booking just made goes to the top.
        setBookings(highlightRef ? [...mapped].sort((a, b) => Number(b.ref === highlightRef) - Number(a.ref === highlightRef)) : mapped);
      }
    } catch {
      setResult('error');
    } finally {
      setLoading(false);
    }
  };

  const autoLooked = useRef(false);
  useEffect(() => {
    if (autoLooked.current || phone.replace(/\D/g, '').length < 10) return;
    autoLooked.current = true;
    void lookup(phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = () => {
    setPhone('');
    setResult('idle');
    setBookings([]);
  };

  // Matches the statuses stored by the API.
  const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
    approved: { label: 'Confirmed', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    pending: { label: 'Payment pending', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    completed: { label: 'Visited', bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
    rejected: { label: 'Rejected', bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
  };

  const [slipBusy, setSlipBusy] = useState<string | null>(null);
  const [slipError, setSlipError] = useState('');
  const getSlip = async (b: BookingResult) => {
    setSlipBusy(b.ref);
    setSlipError('');
    try {
      await downloadBookingSlip(b.slip);
    } catch {
      setSlipError('Could not create the slip. Please try again.');
    } finally {
      setSlipBusy(null);
    }
  };

  const getStatusStyle = (status: string) => STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Helmet>
        <title>My Bookings | Sri Lalitha Peetam</title>
        <meta name="description" content="Check your seva booking status at Sri Lalitha Peetam. View and track your puja and homam reservations." />
      </Helmet>

      <SiteHeaderV2 />

      <main className="flex-1 max-w-2xl mx-auto px-4 pt-40 pb-14 w-full">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sacred-red/8 text-sacred-red px-3.5 py-1.5 mb-4">
            <Ticket size={14} />
            <p className="font-ui text-[10px] font-semibold tracking-[0.25em] uppercase">Track Your Seva</p>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mb-3">My Bookings</h1>
          <p className="text-stone-600 max-w-md mx-auto">
            Enter your phone number to view all seva bookings made with that number
          </p>
        </div>

        {/* Main Card */}
        <div className={`${cardCls} rounded-[28px] p-6 sm:p-8`}>
          <AnimatePresence mode="wait">
            {result === 'idle' && (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleCheck}
                className="space-y-5"
              >
                <div>
                  <label className={labelCls} htmlFor="lp-check-phone">Mobile number</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      id="lp-check-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={`${inputCls} pl-11`}
                      maxLength={15}
                    />
                  </div>
                  <p className="mt-2 text-xs text-stone-500">Enter the same number used during seva booking</p>
                </div>
                <button
                  type="submit"
                  disabled={loading || phone.replace(/\D/g, '').length < 10}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-sacred-red hover:bg-[#8a261e] disabled:opacity-50 text-white font-ui text-xs font-semibold tracking-[0.2em] uppercase shadow-lg shadow-sacred-red/25 transition-colors"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Ticket size={16} />}
                  {loading ? 'Checking...' : 'View My Bookings'}
                </button>
              </motion.form>
            )}

            {result === 'found' && bookings.length > 0 && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-5"
              >
                {/* Success banner */}
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-emerald-700 font-ui text-[11px] font-bold tracking-wider uppercase">
                      {bookings.length} Booking{bookings.length > 1 ? 's' : ''} Found
                    </p>
                    <p className="text-emerald-600/70 text-xs">Phone: +91 {phone.replace(/\D/g, '').slice(-10)}</p>
                  </div>
                </div>

                {slipError && (
                  <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle size={16} /> {slipError}
                  </div>
                )}

                {/* Bookings list */}
                <div className="space-y-4">
                  {bookings.map((b, i) => {
                    const statusStyle = getStatusStyle(b.status);
                    return (
                      <motion.div
                        key={b.ref}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className={`rounded-2xl border bg-white overflow-hidden ${b.ref === highlightRef ? 'border-spiritual-gold ring-2 ring-spiritual-gold/50 shadow-lg shadow-spiritual-gold/20' : 'border-stone-200'}`}
                      >
                        {/* Card header */}
                        <div className="px-5 py-4 border-b border-stone-100">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-mono text-sm font-bold text-sacred-red">{b.ref}{b.ref === highlightRef && <span className="ml-2 align-middle rounded-full bg-spiritual-gold/20 text-[#8a6d12] px-2 py-0.5 font-ui text-[9px] font-bold tracking-wider uppercase">Just booked</span>}</p>
                              {b.devotee && <p className="text-xs text-stone-500 mt-0.5">{b.devotee}</p>}
                            </div>
                            <span className={`shrink-0 px-3 py-1 rounded-full font-ui text-[9px] font-bold tracking-wider uppercase ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                              {statusStyle.label}
                            </span>
                          </div>
                        </div>

                        {/* Card body */}
                        <div className="px-5 py-4 bg-cream/40">
                          <p className="font-serif text-lg font-semibold text-ink">{b.seva}</p>
                          <p className="text-xs text-stone-500 mt-1">
                            <span className="capitalize">{b.sevaType}</span>
                            {' · '}
                            {b.slip.seva_mode === 'online'
                              ? <span className="text-sky-700 font-medium">Online seva (no visit needed)</span>
                              : <span>Temple visit{b.slip.slot_label ? ` · ${b.slip.slot_label}` : ''}</span>}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                            <span className="flex items-center gap-1.5 text-stone-600">
                              <CalendarDays size={14} className="text-spiritual-gold" />
                              {b.date}
                            </span>
                            <span className="font-semibold text-ink">{formatINR(b.total)}</span>
                            {b.visits > 0 && (
                              <span className="flex items-center gap-1.5 text-sky-700 text-xs">
                                <MapPinCheck size={14} /> Visited {b.visits}/{b.dateCount}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Slip */}
                        {b.status !== 'rejected' && (
                          <div className="px-5 py-3 border-t border-stone-100 flex items-center justify-between gap-3">
                            <p className="text-xs text-stone-500">Show the slip's QR code at the temple counter.</p>
                            <div className="shrink-0 flex flex-wrap justify-end gap-2">
                            <SlipPrintButton slip={b.slip} label="Print" menuAlign="right"
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 bg-white hover:border-sacred-red/40 hover:text-sacred-red disabled:opacity-60 font-ui text-[10px] font-semibold tracking-widest uppercase" />
                            <button
                              type="button"
                              onClick={() => getSlip(b)}
                              disabled={slipBusy === b.ref}
                              className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sacred-red hover:bg-[#8a261e] disabled:opacity-60 text-white font-ui text-[10px] font-semibold tracking-widest uppercase transition-colors"
                            >
                              {slipBusy === b.ref ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
                              Download slip
                            </button>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={reset}
                    className="flex-1 py-3.5 rounded-xl border border-stone-300 bg-white text-ink hover:border-sacred-red/40 hover:text-sacred-red font-ui text-[10px] tracking-widest uppercase font-semibold transition-colors"
                  >
                    Check Another Number
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="flex-1 py-3.5 rounded-xl bg-sacred-red hover:bg-[#8a261e] text-white font-ui text-[10px] tracking-widest uppercase font-semibold transition-colors"
                  >
                    <Phrase k="bookNewSeva" />
                  </button>
                </div>
              </motion.div>
            )}

            {result === 'notfound' && (
              <motion.div
                key="notfound"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-center py-10"
              >
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-stone-100 grid place-items-center">
                  <AlertCircle size={28} className="text-stone-400" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink mb-2">No Bookings Found</h3>
                <p className="text-sm text-stone-500 mb-6 max-w-xs mx-auto">
                  We couldn't find any bookings linked to this number. Please make sure you entered the correct number.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    type="button"
                    onClick={reset}
                    className="px-6 py-3 rounded-xl border border-stone-300 bg-white text-ink hover:border-sacred-red/40 hover:text-sacred-red font-ui text-[10px] tracking-widest uppercase font-semibold transition-colors"
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="px-6 py-3 rounded-xl bg-sacred-red hover:bg-[#8a261e] text-white font-ui text-[10px] tracking-widest uppercase font-semibold transition-colors"
                  >
                    <Phrase k="bookASeva" />
                  </button>
                </div>
              </motion.div>
            )}

            {result === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-center py-10"
              >
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-red-50 grid place-items-center">
                  <AlertCircle size={28} className="text-red-400" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink mb-2">Something Went Wrong</h3>
                <p className="text-sm text-stone-500 mb-6">
                  We couldn't check your bookings right now. Please try again.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="px-6 py-3 rounded-xl border border-stone-300 bg-white text-ink hover:border-sacred-red/40 hover:text-sacred-red font-ui text-[10px] tracking-widest uppercase font-semibold transition-colors"
                >
                  Try Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Temple info */}
        <div className="mt-10 text-center">
          <p className="text-xs text-stone-400 mb-2">Need help? Contact the temple office</p>
          <a href={`tel:${TEMPLE.phonePe}`} className="inline-flex items-center gap-2 text-sm text-sacred-red hover:underline">
            <Phone size={14} /> {TEMPLE.phonePe}
          </a>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
