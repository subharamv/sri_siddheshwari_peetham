import { ChevronLeft, Mail, MapPin, Phone } from 'lucide-react';
import { OFFICE_EMAIL, OFFICE_PHONE, OFFICE_PHONE_HREF, officeMailto } from '../lib/features';

const COPY = {
  booking: {
    eyebrow: 'Seva Bookings',
    title: 'Book a Seva',
    text: 'Sevas are booked through the temple office. Please call or email us, and we will confirm the date, timing and offering with you.',
    tipTitle: 'Please have ready',
    tips: ['The deity and seva you wish to offer', 'Your preferred date', 'Name, gotra and nakshatra of the devotee'],
    subject: 'Seva booking enquiry',
  },
  donate: {
    eyebrow: 'Support the Peetham',
    title: 'Make a Donation',
    text: 'Donations are arranged through the temple office. Please call or email us, and we will explain how to contribute.',
    tipTitle: 'You can support',
    tips: ['Annadanam', 'Go Seva', 'Temple maintenance', 'Vedic education'],
    subject: 'Donation enquiry',
  },
};

/** Phone and email buttons for the temple office, for use on dark backgrounds. */
export const OfficeContactLinks = ({ subject }: { subject: string }) => (
  <div className="min-w-0 space-y-4">
    <a href={OFFICE_PHONE_HREF}
      className="flex items-center gap-4 rounded-2xl bg-sacred-red px-6 py-5 text-warm-cream hover:bg-sacred-red/80 transition-colors">
      <Phone size={20} className="flex-shrink-0" />
      <span><span className="block text-xs opacity-80">Call the office</span><span className="text-lg font-semibold">{OFFICE_PHONE}</span></span>
    </a>
    <a href={officeMailto(subject)}
      className="flex items-center gap-4 rounded-2xl border border-warm-cream/20 px-6 py-5 text-warm-cream hover:bg-white/5 transition-colors">
      <Mail size={20} className="flex-shrink-0" />
      <span className="min-w-0"><span className="block text-xs opacity-80">Email the office</span><span className="text-sm sm:text-base [overflow-wrap:anywhere]">{OFFICE_EMAIL}</span></span>
    </a>
  </div>
);

export default function OfficeContactPage({ kind, onBack }: { kind: keyof typeof COPY; onBack: () => void }) {
  const c = COPY[kind];
  return (
    <section className="relative z-10 min-h-screen bg-neutral-950 text-warm-cream">
      <div className="max-w-5xl mx-auto px-4 pt-32 pb-24">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 mb-10 text-sm text-warm-cream/70 hover:text-warm-cream transition-colors">
          <ChevronLeft size={16} /> Home
        </button>
        <p className="font-ui text-xs tracking-[0.25em] uppercase text-spiritual-gold mb-4">{c.eyebrow}</p>
        <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight mb-6">{c.title}</h1>
        <p className="text-base md:text-lg text-warm-cream/75 max-w-2xl leading-relaxed mb-12">{c.text}</p>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <OfficeContactLinks subject={c.subject} />
          <div>
            <h2 className="font-serif text-2xl mb-4">{c.tipTitle}</h2>
            <ul className="list-disc pl-5 space-y-2 text-warm-cream/75">{c.tips.map(t => <li key={t}>{t}</li>)}</ul>
            <p className="flex items-start gap-3 mt-8 text-warm-cream/75 leading-relaxed">
              <MapPin size={18} className="text-spiritual-gold mt-1 flex-shrink-0" />
              <span>Sri Siddheswari Peetham, Courtallam, Tenkasi District, Tamil Nadu 627802</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
