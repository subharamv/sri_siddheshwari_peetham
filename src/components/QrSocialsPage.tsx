import { ArrowUpRight, Download, Phone, Play, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import logo from '../assets/shared/Logo.png';
import campus from '../assets/shared/courtallam-temple-gopuram-and-peetham-campus.webp?w=960&format=webp&quality=72';
import yagam from '../assets/qr-socials/CJiZOXMMAEs.webp';
import amavasya from '../assets/qr-socials/7_7i9pPyC8o.webp';
import panchamrita from '../assets/qr-socials/KEISWNshnpQ.webp';
import bhairava from '../assets/qr-socials/iVrvcVUOBzk.webp';
import { OFFICE_PHONE, OFFICE_PHONE_HREF } from '../lib/features';

// Standalone page opened from the printed QR code (public/qr-socials.png).
// main.tsx loads it without the rest of the site so it opens fast on mobile data.
const PAGE_URL = 'https://srisiddheshwaripeetham.com/qr-socials';
const YOUTUBE = 'https://www.youtube.com/@SriSiddeswaripeetham';
const FACEBOOK = 'https://www.facebook.com/profile.php?id=61576632191990';

const CHANNELS = [
  { name: 'YouTube', action: 'Watch poojas and festivals', href: YOUTUBE + '?sub_confirmation=1', bg: '#FF0000',
    path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" },
  { name: 'Instagram', action: 'Follow for daily photos', href: 'https://www.instagram.com/sri_siddheshwari_peetam', bg: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
    path: "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" },
  { name: 'Facebook', action: 'Follow for news and events', href: FACEBOOK, bg: '#0866FF',
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" },
  { name: 'WhatsApp', action: 'Join the devotees\u2019 group', href: 'https://chat.whatsapp.com/CjrsFyJSZMHGIUG2ICwfLt', bg: '#1FA855',
    path: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" },
];

// To change the videos: use the id from the YouTube link and add a matching picture.
const MAIN_VIDEO = { id: 'CJiZOXMMAEs', title: 'Sri Satha Chandi Maha Yagam', note: '25th annual coronation festival, 21\u201324 December 2026', img: yagam };
const SHORTS = [
  { id: '7_7i9pPyC8o', title: 'Amavasya pooja', note: '9 December 2026', img: amavasya },
  { id: 'KEISWNshnpQ', title: 'Panchamrita abhishekam', note: '5 December 2026', img: panchamrita },
  { id: 'iVrvcVUOBzk', title: 'Kala Bhairava Jayanti', note: '1 December 2026', img: bhairava },
];

const QR_FILES = [
  { href: '/qr-socials.png', name: 'sri-siddheswari-peetham-qr.png', label: 'For most printing', note: 'PNG picture, 2000 \u00d7 2000' },
  { href: '/qr-socials.svg', name: 'sri-siddheswari-peetham-qr.svg', label: 'For large banners', note: 'SVG file, sharp at any size' },
];

type Video = { id: string; title: string; note: string; img: string };

/** Shows a picture first; YouTube's player only loads once someone taps play. */
function VideoCard({ video, tall, playing, onPlay }: { video: Video; tall?: boolean; playing: boolean; onPlay: () => void }) {
  return (
    <figure className={tall ? 'w-[44%] flex-shrink-0 snap-start sm:w-auto' : 'min-w-0'}>
      <div className={`relative overflow-hidden rounded-xl bg-[#4A0F14] ${tall ? 'aspect-[9/16]' : 'aspect-video'}`}>
        {playing ? (
          <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
            title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        ) : (
          <button type="button" onClick={onPlay} aria-label={`Play video: ${video.title}`} className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#D4AF37]">
            <img src={video.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
          </button>
        )}
      </div>
      <figcaption className="mt-2.5 flex items-start gap-2.5">
        {/* Beside the picture, not on it: the posters carry phone numbers and dates */}
        {!playing && (
          <button type="button" onClick={onPlay} tabIndex={-1} aria-hidden="true"
            className="grid h-9 w-9 flex-shrink-0 cursor-pointer place-items-center rounded-full bg-[#A02D23] text-white transition-colors hover:bg-[#4A0F14]">
            <Play size={15} fill="currentColor" className="translate-x-px" />
          </button>
        )}
        <span className="min-w-0">
          <span className="block font-semibold leading-snug text-[#3A0C10] text-[0.95rem]">{video.title}</span>
          <span className="block text-sm text-[#6B4B45]">{video.note}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function FacebookFeed() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  // Facebook needs an exact pixel width (180-500). Loads when scrolled near, and again if the phone is turned
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(180, Math.min(500, Math.floor(el.clientWidth))));
    const ro = new ResizeObserver(measure);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ro.observe(el);
      io.disconnect();
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => { io.disconnect(); ro.disconnect(); };
  }, []);
  return (
    <div ref={box} className="relative h-[820px] max-w-[500px] overflow-hidden rounded-xl bg-white">
      {/* Seen while the posts load, or if the phone blocks Facebook */}
      <p className="absolute inset-x-0 top-0 px-6 py-16 text-center text-[#6B4B45]">Loading posts from Facebook. If nothing appears, use the button below.</p>
      {width > 0 && <iframe key={width} title="Latest Facebook posts from the Peetham" width={width} height={820} className="relative block border-0"
        src={`https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(FACEBOOK)}&tabs=timeline&width=${width}&height=820&small_header=true&adapt_container_width=true&locale=en_US`} />}
      {/* On phones a swipe moves the page instead of getting stuck in Facebook's box, and a tap opens Facebook */}
      <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" className="absolute inset-0 hidden pointer-coarse:block" />
    </div>
  );
}

const linkCls = 'inline-flex items-center gap-1 font-semibold text-[#A02D23] underline underline-offset-4 hover:text-[#4A0F14]';

export default function QrSocialsPage() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: 'Sri Siddheswari Peetham', url: PAGE_URL }); return; }
      await navigator.clipboard.writeText(PAGE_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* the visitor closed the share sheet */ }
  };

  return (
    <div className="min-h-screen cursor-auto bg-[#FBF3E4] text-[#3A0C10] lg:grid lg:grid-cols-[minmax(340px,400px)_1fr]">
      <Helmet>
        <title>Follow Us | Sri Siddheswari Peetham, Courtallam</title>
        <meta name="description" content="Sri Siddheswari Peetham on YouTube, Instagram, Facebook and WhatsApp." />
        <link rel="canonical" href={PAGE_URL} />
      </Helmet>

      <header className="relative isolate overflow-hidden bg-[#4A0F14] px-6 pb-16 pt-9 text-center text-[#FBF3E4] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:items-center lg:justify-center lg:py-8">
        <img src={campus} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-[42%_30%] opacity-25" />
        <a href="/" aria-label="Go to the main website"><img src={logo} alt="Sri Siddheswari Peetham, Mounaswamy Mutt" width={128} height={128} className="mx-auto h-28 w-28 lg:h-32 lg:w-32" /></a>
        <h1 className="mt-4 font-serif text-[2.1rem] font-bold leading-[1.1]">Sri Siddheswari Peetham</h1>
        <p className="mt-2 text-[#F3DFC0]">Mounaswamy Mutt, Courtallam</p>
        <div className="mt-8 hidden lg:block">
          <img src="/qr-socials.svg" alt="QR code that opens this page" width={208} height={208} className="mx-auto h-52 w-52 rounded-xl" />
          <p className="mt-3 text-sm text-[#F3DFC0]">Scan to open this page on your phone</p>
          <a href="#download-qr" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4 hover:text-white"><Download size={15} /> Download QR code</a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-14 sm:px-8 lg:px-12 lg:pt-14">
        <nav aria-label="Social media channels" className="relative -mt-9 lg:mt-0">
          <h2 className="mb-5 hidden font-serif text-4xl font-bold lg:block">Follow the Peetham</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {CHANNELS.map(c => (
              <li key={c.name}>
                <a href={c.href} target="_blank" rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl bg-white p-3 pr-4 shadow-[0_2px_10px_rgba(74,15,20,0.12)] transition-shadow hover:shadow-[0_6px_20px_rgba(74,15,20,0.2)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#A02D23]">
                  <span className="grid h-14 w-14 flex-shrink-0 place-items-center rounded-xl" style={{ background: c.bg }}>
                    <svg viewBox="0 0 24 24" width="30" height="30" fill="#fff" aria-hidden="true"><path d={c.path} /></svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold leading-tight">{c.name}</span>
                    <span className="block text-sm text-[#6B4B45]">{c.action}</span>
                  </span>
                  <ArrowUpRight size={20} className="flex-shrink-0 text-[#A02D23]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section className="mt-12" aria-labelledby="videos">
          <h2 id="videos" className="mb-4 font-serif text-3xl font-bold">From our YouTube channel</h2>
          <VideoCard video={MAIN_VIDEO} playing={playing === MAIN_VIDEO.id} onPlay={() => setPlaying(MAIN_VIDEO.id)} />
          <div className="-mx-4 mt-6 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0">
            {SHORTS.map(v => <VideoCard key={v.id} video={v} tall playing={playing === v.id} onPlay={() => setPlaying(v.id)} />)}
          </div>
          <a href={YOUTUBE + '/videos'} target="_blank" rel="noopener noreferrer" className={linkCls + ' mt-6'}>See all videos on YouTube <ArrowUpRight size={16} /></a>
        </section>

        <section className="mt-12" aria-labelledby="posts">
          <h2 id="posts" className="mb-4 font-serif text-3xl font-bold">Latest on Facebook</h2>
          <FacebookFeed />
          <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-12 max-w-[500px] items-center justify-center gap-2 rounded-xl bg-[#A02D23] px-5 font-semibold text-white transition-colors hover:bg-[#4A0F14] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#A02D23]">See all posts on Facebook <ArrowUpRight size={18} aria-hidden="true" /></a>
        </section>

        <section id="download-qr" className="mt-12 scroll-mt-6" aria-labelledby="qr-title">
          <h2 id="qr-title" className="mb-4 font-serif text-3xl font-bold">Download the QR code</h2>
          <div className="flex flex-col gap-5 rounded-2xl bg-white p-4 sm:flex-row sm:items-center sm:p-5">
            <img src="/qr-socials.svg" alt="QR code that opens this page" width={160} height={160} loading="lazy" className="mx-auto h-40 w-40 flex-shrink-0 sm:mx-0" />
            <div className="grid flex-1 gap-3">
              {QR_FILES.map(f => (
                <a key={f.href} href={f.href} download={f.name}
                  className="flex min-h-14 items-center gap-3 rounded-xl border border-[#A02D23]/40 px-4 py-2.5 hover:border-[#A02D23] hover:bg-[#FBF3E4] transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#A02D23]">
                  <Download size={20} className="flex-shrink-0 text-[#A02D23]" aria-hidden="true" />
                  <span><span className="block font-semibold">{f.label}</span><span className="block text-sm text-[#6B4B45]">{f.note}</span></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <footer className="mt-12 border-t border-[#4A0F14]/20 pt-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={share} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#A02D23] px-5 font-semibold text-white hover:bg-[#4A0F14] transition-colors">
              <Share2 size={18} /> <span aria-live="polite">{copied ? 'Link copied' : 'Share this page'}</span>
            </button>
            <a href={OFFICE_PHONE_HREF} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#A02D23] px-5 font-semibold text-[#A02D23] hover:bg-white transition-colors">
              <Phone size={18} /> {OFFICE_PHONE}
            </a>
          </div>
          <a href="/" className={linkCls + ' mt-6'}>Visit the main website</a>
        </footer>
      </main>
    </div>
  );
}
