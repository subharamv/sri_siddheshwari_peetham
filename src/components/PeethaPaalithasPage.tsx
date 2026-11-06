import { useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, MapPin, Phone, Sparkles, Landmark, Flame, HeartHandshake, Map as MapIcon, ImageOff, Navigation } from 'lucide-react';
import ScrollVelocity from './ScrollVelocity';
import omkaraKshethramImg from '../assets/peetha-paalithas/omkara-kshethram.jpg';
import sriPratyangiraMandiramImg from '../assets/peetha-paalithas/sri-pratyangira-mandiram.jpg';
import santhoshimathaTempleImg from '../assets/peetha-paalithas/santhoshimatha-temple.jpg';
import sriVenkateswaraSwamyTempleImg from '../assets/peetha-paalithas/sri-venkateswara-swamy-temple.webp';
import sriLalithaKameswariTempleImg from '../assets/peetha-paalithas/sri-lalitha-kameswari-temple.jpg';
import shankaracharyaDevalayamuImg from '../assets/peetha-paalithas/shankaracharya-devalayamu.jpg';
import sriSiddivinayakaSwamyTempleImg from '../assets/peetha-paalithas/sri-siddivinayaka-swamy-temple.jpg';
import nagaSaiBabaTempleImg from '../assets/peetha-paalithas/naga-sai-baba-temple.jpg';
import rajaRajeshwariAmmavariTempleImg from '../assets/peetha-paalithas/raja-rajeshwari-ammavari-temple.jpg';
import sriVighneswaraTempleImg from '../assets/peetha-paalithas/sri-vighneswara-temple.jpg';
import abhayaVenkateswaraSwamyTempleImg from '../assets/peetha-paalithas/abhaya-venkateswara-swamy-temple.jpg';
import sriGuruDattatreyaMatamImg from '../assets/peetha-paalithas/sri-guru-dattatreya-matam.jpg';
import sriLalithaPeethamImg from '../assets/peetha-paalithas/sri-lalitha-peetham.jpg';
import sriSiddheswariPeethamVijayawadaImg from '../assets/peetha-paalithas/sri-siddheswari-peetham-vijayawada.webp';
import lalithaPeethamSriDattatreyaAshramImg from '../assets/peetha-paalithas/lalitha-peetham-sri-dattatreya-ashram.webp';
import shriShiridiSaiBabaMandirLawerpetImg from '../assets/peetha-paalithas/shri-shiridi-sai-baba-mandir-lawerpet.jpg';
import sriGiriVenkateswaraSwamyTempleImg from '../assets/peetha-paalithas/sri-giri-venkateswara-swamy-temple.jpg';
import brundavanaKshetramImg from '../assets/peetha-paalithas/brundavana-kshetram.webp';
import swayamSiddhaKaaliPeethamImg from '../assets/peetha-paalithas/swayam-siddha-kaali-peetham.webp';

interface PeethaPaalithasPageProps {
  onBack?: () => void;
  onOpenVirtualTour?: () => void;
}

interface Institution {
  name: string;
  location: string;
  note: string;
  image?: string;
  mapsUrl?: string;
}

interface CityGroup {
  city: string;
  institutions: Institution[];
}

const CITY_GROUPS: CityGroup[] = [
  {
    city: 'Guntur — Andhra Pradesh',
    institutions: [
      { name: 'Omkara Kshethram', location: 'Brodiepet, Guntur', note: 'A cluster of ten temples, under direct management of the Peetham.', image: omkaraKshethramImg, mapsUrl: 'https://maps.app.goo.gl/PC4rzFL6zX2TK6Wi7' },
      { name: 'Santhoshimatha Temple', location: 'Syamalanagar, Guntur', note: 'Affiliated to Sri Siddheswari Peetham.', image: santhoshimathaTempleImg, mapsUrl: 'https://maps.app.goo.gl/qnhpnQERpLhAJgBH7' },
      { name: 'Srirama Temple', location: 'Brindavana Gardens, Guntur', note: 'Under the direct management of the Peetham.' },
      { name: 'Sri Gunti Vinayaka Temple', location: 'Old Guntur, Guntur', note: 'Affiliated to Sri Siddheswari Peetham.' },
      { name: 'Brundavana Kshetram', location: 'Srinagar Colony, Guntur', note: 'Affiliated to Sri Siddheswari Peetham.', image: brundavanaKshetramImg, mapsUrl: 'https://maps.app.goo.gl/c7TbMqND3WwaUB7fA' },
      { name: 'Swayam Siddha Kaali Peetham', location: 'Pattabhipuram, Guntur', note: 'Affiliated to Sri Siddheswari Peetham.', image: swayamSiddhaKaaliPeethamImg, mapsUrl: 'https://maps.app.goo.gl/qVbyyC2nnFGCtW3c6' },
      { name: 'Mantrasramam, Sri Siddheswari Peetham', location: '4th Lane, Ravindra Nagar, Guntur', note: 'Under the direct management of Sri Siddheswari Peetham.' },
    ],
  },
  {
    city: 'Hyderabad — Telangana',
    institutions: [
      { name: 'Sri Pratyangira Mandiram', location: '1st Lane, Ramakrishnapuram, Hyderabad', note: 'Under direct management of Sri Siddheswari Peetham.', image: sriPratyangiraMandiramImg, mapsUrl: 'https://maps.app.goo.gl/wJS9PvesqPs7Agdv5' },
      { name: 'Sri Venkateswara Swamy Temple', location: 'Kodandarama Nagar, Gaddiannaram, Hyderabad', note: 'Under direct management of Sri Siddheswari Peetham.', image: sriVenkateswaraSwamyTempleImg, mapsUrl: 'https://maps.app.goo.gl/CRhciNrqLmBhVQcG6' },
      { name: 'Sri Lalitha Kameswari Temple', location: 'Hasthinapur, Hyderabad', note: 'Under direct management of Sri Siddheswari Peetham.', image: sriLalithaKameswariTempleImg, mapsUrl: 'https://maps.app.goo.gl/AdoMZfMoErjnNvF76' },
      { name: 'Shankaracharya Devalayamu', location: 'Janapriya Nagar, Hafeezpet, Hyderabad', note: 'Under direct management of Sri Siddheswari Peetham.', image: shankaracharyaDevalayamuImg, mapsUrl: 'https://maps.app.goo.gl/nAtz1Bs41sXBiFKP7' },
      { name: 'Sri Siddivinayaka Swamy Temple', location: 'Miyapur, Hyderabad', note: 'Under direct management of Sri Siddheswari Peetham.', image: sriSiddivinayakaSwamyTempleImg, mapsUrl: 'https://maps.app.goo.gl/FHKvLrdgSLC8RC34A' },
    ],
  },
  {
    city: 'Kavali — Andhra Pradesh',
    institutions: [
      { name: 'Naga Sai Baba Temple', location: 'Kavali', note: 'Under the direct management of Sri Siddheswari Peetham.', image: nagaSaiBabaTempleImg, mapsUrl: 'https://maps.app.goo.gl/y1Nuu7cm5w9PGXCJ8' },
    ],
  },
  {
    city: 'Khammam — Telangana',
    institutions: [
      { name: 'Sri Raja Rajeswari Temple', location: 'Rotary Nagar, Khammam', note: 'Under direct management of Sri Siddheswari Peetham.', image: rajaRajeshwariAmmavariTempleImg, mapsUrl: 'https://maps.app.goo.gl/p4dA3Jgpuun2k5KB7' },
      { name: 'Sri Vighneswara Temple', location: 'Gandhi Chowk, Khammam', note: 'Under direct management of Sri Siddheswari Peetham.', image: sriVighneswaraTempleImg, mapsUrl: 'https://maps.app.goo.gl/z428wapDTAW1bT6C9' },
      { name: 'Sri Abhaya Venkateswara Swamy Temple', location: 'UPH Colony, Khanapur, Khammam', note: 'Under direct management of Sri Siddheswari Peetham.', image: abhayaVenkateswaraSwamyTempleImg, mapsUrl: 'https://maps.app.goo.gl/9GMfMfmaLgeh9M2V6' },
      { name: 'Kanaka Durga Narasimha Swamy Temple', location: 'Khammam', note: 'Under direct management of Sri Siddheswari Peetham.' },
      { name: 'Sri Vinayaka Temple', location: 'Mamillagudem, Khammam', note: 'Under direct management of Sri Siddheswari Peetham.' },
    ],
  },
  {
    city: 'Medak — Telangana',
    institutions: [
      { name: 'Sri Saraswathi Mandir', location: 'Siddipet, Medak', note: 'Under direct management of Sri Siddheswari Peetham.' },
    ],
  },
  {
    city: 'Nellore — Andhra Pradesh',
    institutions: [
      {
        name: 'Sri Guru Dattatreya Mutt',
        location: 'Pappula Street, Stone Housepet, Nellore',
        note: 'Home to temples of Sri Dattatreya, Sowbaghya Saraswathi & Adi Sankaracharya. Tradition holds that a new sari with blouse offered to Sowbaghya Saraswathi — worn the following Friday by a devotee whose marriage has been delayed — hastens the union.',
        image: sriGuruDattatreyaMatamImg,
        mapsUrl: 'https://maps.app.goo.gl/8qnF6xfRvjepRqxH9',
      },
    ],
  },
  {
    city: 'Vijayawada — Andhra Pradesh',
    institutions: [
      { name: 'Sri Lalitha Tripura Sundari Peetham', location: 'Rajagopalachari Street, Vijayawada', note: 'Under the direct administration of Sri Siddheswari Peetham.' },
      { name: 'Sri Siddheswari Peetham', location: 'Old Post Office Road, Krishna Lanka, Vijayawada', note: 'Under the direct administration of Sri Siddheswari Peetham.', image: sriSiddheswariPeethamVijayawadaImg, mapsUrl: 'https://maps.google.com/?q=16.50466685954014,80.62057683519126' },
      {
        name: 'Lalitha Peetham, Sri Dattatreya Ashram',
        location: 'Governorpet, Sankaramatam, Vijayawada',
        note: 'Houses the Sri RajaRajeswari Kalyana Mandapam and the Vimaleswara Ahayam installed on the Samadhi of Sri Vimalananda Bharathi Swami — under direct management of the Peetham.',
        image: lalithaPeethamSriDattatreyaAshramImg,
        mapsUrl: 'https://maps.app.goo.gl/opKT2h1XPEEZ1UMY9',
      },
    ],
  },
  {
    city: 'Visakhapatnam — Andhra Pradesh',
    institutions: [
      { name: 'Sri Lalitha Peetham', location: 'Visakhapatnam', note: 'Under the direct administration of Sri Siddheswari Peetham.', image: sriLalithaPeethamImg, mapsUrl: 'https://maps.app.goo.gl/RLZ2GUezPLx1ccXb7' },
    ],
  },
];

const ONGOLE_AFFILIATES: Institution[] = [
  { name: 'Sri Pasupatheswar Temple', location: 'Near Rangarayudu Tank, Ongole', note: 'Affiliated to Sri Siddheswari Peetham.' },
  { name: 'Sri Vijaya Durga Temple', location: 'Kesavapet, Ongole', note: 'Affiliated to Sri Siddheswari Peetham.' },
  { name: 'Sri Giri Venkateswara Swamy Temple', location: 'Srigiri, Ongole', note: 'Affiliated to Sri Siddheswari Peetham.', image: sriGiriVenkateswaraSwamyTempleImg, mapsUrl: 'https://maps.app.goo.gl/kmEmQ4w9YcViNuZs6' },
];

const ONGOLE_MAIN_MAPS_URL = 'https://maps.app.goo.gl/GCASQhQ8kM5PNGE28';

const ONGOLE_EVENTS = [
  'Daily Abhishekam',
  'Baba Aarathies and Chavadi Uthsavam',
  'Vishnu, Lalitha, Dattha Sahasra Nama Parayana',
  'Dattha, Chandi and Narayana Homams',
  'Navarathri, Sri Rama Navami, Vinayaka Chavithi, Sri Krishnaashtami and other special poojas',
];

const ONGOLE_SEVA = [
  'Nithyannadanam (daily free food service)',
  'Homeopathic medical services',
  'Library services',
  'Financial support for the orphanage, Veda students, and the differently-abled',
];

const InstitutionRow = ({
  institution,
  className = '',
  imageClassName = 'aspect-[3/2]',
}: {
  institution: Institution;
  className?: string;
  imageClassName?: string;
}) => (
  <div className={`rounded-2xl border border-warm-cream/10 bg-neutral-950 overflow-hidden flex flex-col h-full ${className}`}>
    <div className={`${imageClassName} w-full overflow-hidden bg-neutral-900 border-b border-warm-cream/10 flex-shrink-0`}>
      {institution.image ? (
        <img
          src={institution.image}
          alt={institution.name}
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="h-full w-full flex flex-col items-center justify-center gap-1.5 text-warm-cream/15">
          <ImageOff size={22} />
          <span className="font-ui text-[9px] tracking-[0.2em] uppercase">Photo coming soon</span>
        </div>
      )}
    </div>

    <div className="p-4 sm:p-5 flex-1 flex flex-col">
      <div className="flex items-start gap-3 flex-1">
        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-sacred-red/10 text-sacred-red">
          <MapPin size={14} />
        </div>
        <div className="min-w-0 flex-1 flex flex-col">
          <p className="font-serif text-sm sm:text-base lg:text-lg text-warm-cream leading-snug">{institution.name}</p>
          <p className="font-ui text-[9px] tracking-[0.15em] uppercase text-sacred-red/70 mt-1">{institution.location}</p>
          <p className="text-xs text-warm-cream/60 leading-relaxed mt-2 line-clamp-3">{institution.note}</p>
          {institution.mapsUrl && (
            <a
              href={institution.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-semibold text-spiritual-gold hover:text-warm-cream transition-colors"
            >
              <Navigation size={11} />
              Get Directions
            </a>
          )}
        </div>
      </div>
    </div>
  </div>
);

const InstitutionRowWide = ({ institution }: { institution: Institution }) => (
  <div className="rounded-2xl border border-warm-cream/10 bg-neutral-950 overflow-hidden flex flex-col sm:flex-row sm:items-stretch">
    <div className="p-5 sm:p-6 flex-1 flex items-center order-2 sm:order-1">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-sacred-red/10 text-sacred-red">
          <MapPin size={15} />
        </div>
        <div className="min-w-0">
          <p className="font-serif text-lg sm:text-xl text-warm-cream leading-snug">{institution.name}</p>
          <p className="font-ui text-[10px] tracking-[0.15em] uppercase text-sacred-red/70 mt-1">{institution.location}</p>
          <p className="text-sm text-warm-cream/60 leading-relaxed mt-2">{institution.note}</p>
          {institution.mapsUrl && (
            <a
              href={institution.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-spiritual-gold hover:text-warm-cream transition-colors"
            >
              <Navigation size={12} />
              Get Directions
            </a>
          )}
        </div>
      </div>
    </div>

    <div className="aspect-[3/2] sm:aspect-auto sm:w-2/5 w-full sm:min-h-[200px] flex-shrink-0 overflow-hidden bg-neutral-900 border-t sm:border-t-0 sm:border-l border-warm-cream/10 order-1 sm:order-2">
      {institution.image ? (
        <img
          src={institution.image}
          alt={institution.name}
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="h-full w-full flex flex-col items-center justify-center gap-1.5 text-warm-cream/15">
          <ImageOff size={22} />
          <span className="font-ui text-[9px] tracking-[0.2em] uppercase">Photo coming soon</span>
        </div>
      )}
    </div>
  </div>
);

const CARD_GAP = 16;
const InstitutionCarousel = ({ institutions }: { institutions: Institution[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const ordered = useMemo(
    () => [...institutions].sort((a, b) => (a.image ? 0 : 1) - (b.image ? 0 : 1)),
    [institutions]
  );
  const loopItems = useMemo(() => [...ordered, ...ordered], [ordered]);

  const getCardWidth = () => {
    const el = scrollRef.current;
    if (!el) return 300;
    const card = el.querySelector<HTMLElement>('[data-carousel-card]');
    return card?.offsetWidth ?? 300;
  };

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = getCardWidth() + CARD_GAP;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const interval = window.setInterval(() => {
      if (pausedRef.current) return;
      const amount = getCardWidth() + CARD_GAP;
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) {
        el.scrollLeft -= half;
      }
      el.scrollTo({ left: el.scrollLeft + amount, behavior: 'smooth' });
    }, 3000);
    return () => window.clearInterval(interval);
  }, [loopItems]);

  return (
    <div>
      <div
        ref={scrollRef}
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => { pausedRef.current = false; }}
        onTouchStart={() => { pausedRef.current = true; }}
        onTouchEnd={() => { pausedRef.current = false; }}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
      >
        {loopItems.map((inst, i) => (
          <div
            key={`${inst.name}-${inst.location}-${i}`}
            data-carousel-card
            className="snap-start shrink-0 w-[72vw] sm:w-[44vw] lg:w-[calc((100%-32px)/3)] min-w-0"
          >
            <InstitutionRow institution={inst} />
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Previous"
          className="w-9 h-9 rounded-full flex items-center justify-center border border-warm-cream/15 text-warm-cream/60 hover:text-warm-cream hover:border-warm-cream/30 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Next"
          className="w-9 h-9 rounded-full flex items-center justify-center border border-warm-cream/15 text-warm-cream/60 hover:text-warm-cream hover:border-warm-cream/30 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

const PeethaPaalithasPage = ({ onBack, onOpenVirtualTour }: PeethaPaalithasPageProps) => {
  return (
    <section className="relative z-10 bg-neutral-950 text-warm-cream">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className="hidden lg:flex fixed top-9 left-8 z-[100] items-center gap-2 rounded-full bg-neutral-950/80 backdrop-blur-sm border border-white/10 text-warm-cream/70 hover:text-warm-cream hover:border-white/30 hover:bg-[#A02d23] transition-all shadow-lg px-4 py-2"
        >
          <ChevronLeft size={16} />
          <span className="font-ui text-[10px] tracking-[0.2em] uppercase">Home</span>
        </button>
      )}

      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-14">
          <div className="max-w-3xl">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-ui text-[10px] tracking-[0.35em] uppercase text-sacred-red/80 mb-3 mt-5 block"
            >
              Peetha Paalithas
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
            >
              Peethams &amp; Institutions Under Our Care
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-6 text-base md:text-lg text-warm-cream/70 max-w-2xl leading-relaxed"
            >
              There are other Peethams and institutions under the direct management of Sri Siddheswari Peetham, spread across Andhra Pradesh and Telangana — from Guntur and Hyderabad to Vijayawada and Visakhapatnam.
            </motion.p>
          </div>

          {onOpenVirtualTour && (
            <button
              onClick={onOpenVirtualTour}
              className="flex-shrink-0 flex items-center gap-2.5 px-6 py-3.5 rounded-2xl border border-sacred-red/30 bg-sacred-red/10 hover:bg-sacred-red/20 transition-colors"
            >
              <MapIcon size={16} className="text-sacred-red" />
              <span className="font-ui text-xs tracking-widest uppercase text-warm-cream">View on Interactive Map</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 mb-14">
          {CITY_GROUPS.map((group, idx) => (
            <motion.div
              key={group.city}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: (idx % 2) * 0.06 }}
              className="rounded-[32px] border border-warm-cream/10 bg-neutral-900 p-5 sm:p-8 md:p-10 lg:p-12 shadow-2xl"
            >
              <div className="flex items-center gap-3 text-sacred-red mb-6">
                <Landmark size={18} />
                <p className="text-xs tracking-[0.35em] uppercase">{group.city}</p>
              </div>
              {group.institutions.length === 1 ? (
                <InstitutionRowWide institution={group.institutions[0]} />
              ) : group.institutions.length === 2 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {group.institutions.map(inst => (
                    <InstitutionRow key={`${inst.name}-${inst.location}`} institution={inst} />
                  ))}
                </div>
              ) : (
                <InstitutionCarousel institutions={group.institutions} />
              )}
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="rounded-[36px] border border-spiritual-gold/20 bg-neutral-900 p-5 sm:p-8 md:p-10 lg:p-12 shadow-2xl mb-14"
        >
          <div className="flex items-center gap-3 text-spiritual-gold mb-4">
            <Flame size={20} />
            <p className="text-xs tracking-[0.35em] uppercase">Ongole — Andhra Pradesh</p>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">
            Sri Shirdi Sai Baba Mandir, Lawerpet
          </h2>

          <div className="aspect-[3/2] w-full rounded-3xl overflow-hidden bg-neutral-950 border border-warm-cream/10 mb-8">
            <img
              src={shriShiridiSaiBabaMandirLawerpetImg}
              alt="Sri Shirdi Sai Baba Mandir, Lawerpet"
              loading="lazy"
              className="h-full w-full object-cover object-top"
            />
          </div>

          <div className="space-y-5 text-warm-cream/70 leading-relaxed text-base max-w-4xl">
            <p>
              Founded by the great Sadhaka and Baba Upasaka Late Acharya Sri Ekkirala Bharadwaja Master, the Mandir is under the control of Sri Siddheswari Peetham. It is currently run by the Shirdi Sai Cultural Mission and Charitable Trust under the management of Sri Gali Subba Rao.
            </p>
            <p>
              Apart from Sri Shirdi Sai Baba's temple, the campus has a Sri Raja Rajeswari Temple, a Datha Mandir, and the Samadhi Mandir of Sri Ekkirala Bharadwaja Master. The Dhuni brought from Shirdi's Dwarakamayee is maintained here around the clock.
            </p>
            <p>
              H.H. Sri Siddheswarananda Bharathi Mahaswami conducts Anugraha Bhashanams here on a regular basis.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 mt-10">
            <div className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
              <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-3">Regular Events</p>
              <ul className="space-y-2">
                {ONGOLE_EVENTS.map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm text-warm-cream/70 leading-relaxed">
                    <Sparkles size={13} className="text-spiritual-gold/70 flex-shrink-0 mt-1" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
              <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-3">Philanthropic Services</p>
              <ul className="space-y-2">
                {ONGOLE_SEVA.map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm text-warm-cream/70 leading-relaxed">
                    <HeartHandshake size={13} className="text-spiritual-gold/70 flex-shrink-0 mt-1" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-2">Contact</p>
              <p className="text-sm text-warm-cream/70 leading-relaxed">
                The Shirdi Sai Baba Mandir, Lawerpeta, Ongole, Prakasam District, Andhra Pradesh
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <a
                href="tel:08592237178"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-sacred-red/30 bg-sacred-red/10 hover:bg-sacred-red/20 transition-colors text-sm text-warm-cream"
              >
                <Phone size={15} className="text-sacred-red" />
                08592 – 237178
              </a>
              <a
                href={ONGOLE_MAIN_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-spiritual-gold/30 bg-spiritual-gold/10 hover:bg-spiritual-gold/20 transition-colors text-sm text-warm-cream"
              >
                <Navigation size={15} className="text-spiritual-gold" />
                Get Directions
              </a>
            </div>
          </div>

          <div className="mt-10">
            <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-4">Also in Ongole</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ONGOLE_AFFILIATES.map(inst => (
                <InstitutionRow key={`${inst.name}-${inst.location}`} institution={inst} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="bg-neutral-900 overflow-hidden py-14 border-y border-warm-cream/5">
        <ScrollVelocity
          texts={['Peetha Paalithas • Guntur • Hyderabad • Khammam • Nellore • Ongole • Vijayawada • Visakhapatnam • ']}
          velocity={28}
          className="font-serif text-2xl italic text-warm-cream/20 mx-24 tracking-widest"
          numCopies={4}
        />
      </div>
    </section>
  );
};

export default PeethaPaalithasPage;
