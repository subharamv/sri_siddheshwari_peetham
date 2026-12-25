/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react';
import { ChevronDown,
  X,
  LayoutGrid,
  ChevronRight,
  Leaf,
  Heart,
  Eye,
  Music,
  Users,
  MapPin,
  Mail,
  Phone,
  Facebook,
  Instagram,
  Youtube,
  Calendar as CalendarIcon,
  Clock,
  Tag,
  ChevronLeft,
  Play,
  Headphones,
  Filter,
  Search,
  Volume2,
  VolumeX,
  Video,
  MessageCircle,
  Lock,
  Sparkles,
  BookOpen,
  Sprout,
  UtensilsCrossed,
  Sun,
  Moon,
  Ticket,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Download
} from 'lucide-react';
import React, { useState, useRef, useMemo, useEffect, useLayoutEffect, useCallback } from 'react';
import SpotlightCard from './components/SpotlightCard';
import ScrollVelocity from './components/ScrollVelocity';
import TiltedCard from './components/TiltedCard';
import FlowingMenu from './components/FlowingMenu';
import HeroCarousel from './components/HeroCarousel';
import { DEFAULT_SLIDES, HeroLayout, HeroSlide } from './lib/heroSlides';
import { swamiIndexFromPath, swamiPath } from './lib/swamis';
import ScrollStack, { ScrollStackItem } from './components/ScrollStack';
import Grainient from './components/Grainient/Grainient';
import BorderGlow from './components/BorderGlow';
import MagicRings from './components/MagicRings';
import SpiritualChatbot from './components/SpiritualChatbot';
import SevaBookingModal from './components/SevaBookingModal';
import VirtualTourMap from './components/VirtualTourMap';
import BookingStatusPage from './components/BookingStatusPage';
import CardNav from './components/CardNav';
import LanguageSwitcher, { reapplyGoogleTranslate } from './components/LanguageSwitcher';
import { supabase } from './lib/supabase';
import { ONLINE_SERVICES } from './lib/features';
import OfficeContactPage, { OfficeContactLinks } from './components/OfficeContactPage';
import DonationPage from './components/DonationPage';
import AboutPage from './components/AboutPage';
import VisitPage from './components/VisitPage';
import ContactPage from './components/ContactPage';
import SwamyPage from './components/SwamyPage';
import ActivitiesPage from './components/ActivitiesPage';
import PublicationsPage from './components/PublicationsPage';
import SpiritualUpdatesPage from './components/SpiritualUpdatesPage';
import TridevaPage from './components/TridevaPage';
import PeethaPaalithasPage from './components/PeethaPaalithasPage';
import GalleryPage from './components/GalleryPage';
import GitaMagazine from './components/GitaMagazine';
import logoImage from './assets/shared/logo1.webp';
import mounaSwamiPortrait from './assets/guru-lineage/mouna-swami-portrait-1.jpg';
import vimalanandaPortrait from './assets/guru-lineage/vimalananda-bharati-portrait.jpg';
import trivikramaPortrait from './assets/guru-lineage/trivikrama-ramananda-standing.jpg';
import sivaChidanandaPortrait from './assets/guru-lineage/siva-chidananda-standing.jpg';
import peethadhipathiImage from './assets/guru-lineage/peethadhipathi-updated.webp';
import datteshwaranandaImage from './assets/guru-lineage/datteshwarananda-final.jpg';
import mounaSwamiImage from './assets/guru-lineage/mouna-swamy.jpg';
import dandayudhapaniImage from './assets/guru-lineage/dandayudhapani.webp';
import courtallomTempleImage from './assets/shared/courtallam-temple-gopuram-and-peetham-campus.webp';
import tridevaLogoImage from './assets/shared/trideva-logo.webp';
import mounasamadhiImage from './assets/guru-lineage/mounaswamy-samadhi-mandir.jpg';
import himalaya from './assets/home/himalaya.jpg';
import swamiMeditation from './assets/home/swami_meditation.webp';
import heroSwami from './assets/home/hero-swami-logo.webp';
import heroSwamiWide from './assets/home/hero-swami-wide.webp';
import lineageVimalananda from './assets/home/lineage-vimalananda.webp';
import meditationNewImg from './assets/home/meditation-new.webp';
import pathalingaCaves from './assets/shared/pathalinga_caves.jpg';
import deitiesShrines from './assets/shared/deities-shrines-card.webp';
import naadiGanapathi from './assets/deities/naadi-ganapathi-exact.jpg';
import darshanBg2 from './assets/home/Untitled (12).webp';
import darshanBg2Mobile from './assets/home/Untitled (13).webp';
import annadanamSevaImg from './assets/shared/annadanam-seva-peetham.webp';
import goSevaService2Img from './assets/shared/go-seva-service-2.webp';
import sriRajaRajeswariImg from './assets/deities/sri-raja-rajeswari-exact.webp';
import mahaMeruImg from './assets/deities/maha-meru-worship-with-lamps.webp';
import pratyangiraDeviImg from './assets/deities/pratyangira-devi-elaborate.webp';
import kalaBhairavaImg from './assets/deities/kala-bhairava-exact.webp';
import kameswaraSwamiImg from './assets/deities/kameswara-swami.webp';
import narasimhaSwamiImg from './assets/deities/narasimha-swami-exact.webp';
import radhaKrishnaImg from './assets/deities/radha-krishna-new.webp';
import sanjeevarayaHanumanImg from './assets/deities/sanjeevaraya-hanuman-final.webp';
import swethaKaliImg from './assets/deities/swetha-kali-exact.webp';
import nagaDevathaImg from './assets/deities/naga-devatha.webp';
import dandaayudhaPaniImg from './assets/deities/dandaayudha-pani.webp';
import seethaRamaImg from './assets/deities/seetha-rama.webp';
import mounaSwamiTapasImg from './assets/guru-lineage/mouna-swami-tapas.webp';
import siddheswaranandaBharatiImg from './assets/guru-lineage/siddheswarananda-bharati-current.jpg';

// --- Constants ---
const AUDIO_TRACKS = [
  { id: 'Veziy5HKVQ8', name: 'Om Chants' },
  { id: 'CKATBj4xn9g', name: 'Temple Rhythms' },
  { id: 'auu2JkFM03A', name: 'Meditation Music' },
];

const NAVIGATION = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Swamiji', href: '/swami' },
  { name: 'Teachings', href: '/teachings' },
  { name: 'Discourses', href: '/discourses' },
  { name: 'Calendar', href: '/calendar' },
  { name: 'Activities', href: '/activities' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Updates', href: '/spiritual-updates' },
];

const CARD_NAV_ITEMS = [
  {
    label: 'Peetham',
    bgColor: '#6B1A14',
    grad: 'linear-gradient(145deg, #5C0F09, #A02D23)',
    textColor: '#FDFBF7',
    links: [
      { label: 'Home', href: '/', ariaLabel: 'Go to Home' },
      { label: 'About', href: '/about', ariaLabel: 'About the Peetham' },
      { label: 'Peetha Paalithas', href: '/peetha-paalithas', ariaLabel: 'Peethams and institutions under our care' },
      { label: 'Visit', href: '/visit', ariaLabel: 'Visit the Peetham' },
    ],
  },
  {
    label: 'Dharma',
    bgColor: '#3E2B1C',
    grad: 'linear-gradient(145deg, #2A1508, #6B4226)',
    textColor: '#FDFBF7',
    links: [
      { label: 'Swamiji', href: '/swami', ariaLabel: 'About Swamiji' },
      { label: 'Teachings', href: '/teachings', ariaLabel: 'Teachings' },
      { label: 'Discourses', href: '/discourses', ariaLabel: 'Discourses' },
      { label: 'Updates', href: '/spiritual-updates', ariaLabel: 'Divine Updates & Resources' },
    ],
  },
  {
    label: 'Sangha',
    bgColor: '#1E1209',
    grad: 'linear-gradient(145deg, #0F0800, #3D2A00)',
    textColor: '#D4AF37',
    links: [
      { label: 'Calendar', href: '/calendar', ariaLabel: 'Event Calendar' },
      { label: 'Activities', href: '/activities', ariaLabel: 'Activities' },
      { label: 'Gallery', href: '/gallery', ariaLabel: 'Photo gallery — albums and event photographs' },
      { label: 'Publications', href: '/publications', ariaLabel: 'Books & Publications' },
    ],
  },
  {
    label: 'Dhaivam',
    bgColor: '#2C1654',
    grad: 'linear-gradient(145deg, #1A0940, #4A2E8B)',
    textColor: '#E8D5FF',
    links: [
      { label: 'Deities', href: '/deities', ariaLabel: 'Sacred Deities & Seva' },
      { label: 'Homam', href: '/homam', ariaLabel: 'Vedic Homam Rituals' },
      ONLINE_SERVICES
        ? { label: 'My Bookings', href: '/bookings', ariaLabel: 'View Seva Booking Status' }
        : { label: 'Book a Seva', href: '/bookings', ariaLabel: 'Book a seva through the temple office' },
    ],
  },
  {
    label: 'Trideva',
    bgColor: '#5C3A0E',
    grad: 'linear-gradient(145deg, #3A2205, #A9711E)',
    textColor: '#FCE7B0',
    icon: tridevaLogoImage,
    iconAlt: 'Trideva — Unity of the Divine emblem',
    links: [
      { label: 'Unity of the Divine', href: '/trideva', ariaLabel: 'Explore the Trideva — Unity of the Divine' },
    ],
  },
];

const DISCOURSES = [
  {
    id: 1,
    title: "The Alchemy of Silence",
    series: "Essentials of Mouna",
    topic: "Philosophy",
    date: "2024-03-10",
    duration: "45:20",
    type: "video",
    thumbnail: courtallomTempleImage,
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ" // Placeholder
  },
  {
    id: 2,
    title: "Vedas in the Modern Era",
    series: "Ancient Wisdom",
    topic: "Vedas",
    date: "2024-02-15",
    duration: "1:12:00",
    type: "audio",
    thumbnail: courtallomTempleImage,
    url: "#"
  },
  {
    id: 3,
    title: "Practicing Seva in Daily Life",
    series: "Dharma Path",
    topic: "Spirituality",
    date: "2024-01-20",
    duration: "38:45",
    type: "video",
    thumbnail: courtallomTempleImage,
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ"
  },
  {
    id: 4,
    title: "The Science of Mantras",
    series: "Vedic Science",
    topic: "Vedas",
    date: "2023-12-05",
    duration: "52:10",
    type: "audio",
    thumbnail: courtallomTempleImage,
    url: "#"
  },
  {
    id: 5,
    title: "Inner Awakening",
    series: "Dharma Path",
    topic: "Spirituality",
    date: "2023-11-22",
    duration: "1:05:30",
    type: "video",
    thumbnail: courtallomTempleImage,
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ"
  }
  // Entries without a real recording stay hidden until a proper link is added
].filter(d => d.url !== '#' && !d.url.includes('dQw4w9WgXcQ'));

// ── Bhagavad Gita Slokas ────────────────────────────────────────────────────────
const GITA_SHLOKAS = [
  {
    id: 1,
    chapter: 2,
    verse: 47,
    topic: 'Philosophy',
    sanskrit: `कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।
मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥`,
    transliteration: `karmaṇy-evādhikāras te mā phaleṣhu kadāchana
mā karma-phala-hetur bhūr mā te saṅgo 'stvakarmaṇi`,
    english: 'You have the right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself the cause of the results, nor be attached to inaction.',
    context: 'Karma Yoga — The Yoga of Action'
  },
  {
    id: 2,
    chapter: 2,
    verse: 20,
    topic: 'Philosophy',
    sanskrit: `न जायते म्रियते वा कदाचित्
नायं भूत्वा भविता वा न भूयः।
अजो नित्यः शाश्वतोऽयं पुराणो
न हन्यते हन्यमाने शरीरे॥`,
    transliteration: `na jāyate mriyate vā kadāchin
nāyaṁ bhūtvā bhavitā vā na bhūyaḥ
ajo nityaḥ śhāśhvato 'yaṁ purāṇo
na hanyate hanyamāne śharīre`,
    english: 'The soul is neither born nor does it die at any time. It is unborn, eternal, permanent, and primeval. It is not destroyed when the body is destroyed.',
    context: 'The Eternal Soul — Self-Realization'
  },
  {
    id: 3,
    chapter: 2,
    verse: 22,
    topic: 'Spirituality',
    sanskrit: `वासांसि जीर्णानि यथा विहाय
नवानि गृह्णाति नरोऽपराणि।
तथा शरीराणि विहाय जीर्णा
न्यन्यानि संयाति नवानि देही॥`,
    transliteration: `vāsānsi jīrṇāni yathā vihāya
navāni gṛihṇāti naro 'parāṇi
tathā śharīrāṇi vihāya jīrṇā
ny anyāni saṁyāti navāni dehī`,
    english: 'As a person sheds worn-out garments and puts on new ones, likewise the soul discards old bodies and takes on new ones.',
    context: 'The Eternal Soul — Reincarnation'
  },
  {
    id: 4,
    chapter: 2,
    verse: 23,
    topic: 'Philosophy',
    sanskrit: `नैनं छिन्दन्ति शस्त्राणि
नैनं दहति पावकः।
न चैनं क्लेदयन्त्यापो
न शोषयति मारुतः॥`,
    transliteration: `nainaṁ chindanti śhastrāṇi
nainaṁ dahati pāvakaḥ
na chainaṁ kledayanty āpo
na śhoṣhayati mārutaḥ`,
    english: 'The soul can never be cut by weapons, burned by fire, wet by water, nor dried by the wind. This individual soul is unbreakable and insoluble.',
    context: 'The Eternal Soul — Indestructible'
  },
  {
    id: 5,
    chapter: 4,
    verse: 7,
    topic: 'Vedas',
    sanskrit: `यदा यदा हि धर्मस्य
ग्लानिर्भवति भारत।
अभ्युत्थानमधर्मस्य
तदात्मानं सृजाम्यहम्॥`,
    transliteration: `yadā yadā hi dharmasya
glānir bhavati bhārata
ābhyutthānam adharmasya
tadātmānaṁ sṛijāmyaham`,
    english: 'Whenever there is a decline in righteousness and an increase in unrighteousness, O Arjun, at that time I manifest Myself on earth.',
    context: 'Divine Incarnation — Dharma Restoration'
  },
  {
    id: 6,
    chapter: 4,
    verse: 8,
    topic: 'Vedas',
    sanskrit: `परित्राणाय साधूनां
विनाशाय च दुष्कृताम्।
धर्मसंस्थापनार्थाय
सम्भवामि युगे युगे॥`,
    transliteration: `paritrāṇāya sādhūnāṁ
vināśhāya cha duṣhkṛitām
dharma-sansthāpanārthāya
sambhavāmi yuge yuge`,
    english: 'To deliver the pious and annihilate the miscreants, and to reestablish the principles of religion, I appear millennium after millennium.',
    context: 'Divine Incarnation — Cosmic Order'
  },
  {
    id: 7,
    chapter: 6,
    verse: 5,
    topic: 'Spirituality',
    sanskrit: `उद्धरेदात्मनाऽऽत्मानं
नात्मानमवसादयेत्।
आत्मैव ह्यात्मनो बन्धुः
आत्मैव रिपुरात्मनः॥`,
    transliteration: `uddhared ātmanātmānaṁ
nātmānam avasādayet
ātmaiva hyātmano bandhur
ātmaiva ripurātmanaḥ`,
    english: 'Let a man lift himself by his own Self alone, and let him not lower himself. For this Self alone is the friend of oneself, and this Self alone is the enemy of oneself.',
    context: 'Self-Mastery — The Mind as Friend & Foe'
  },
  {
    id: 8,
    chapter: 3,
    verse: 21,
    topic: 'Philosophy',
    sanskrit: `यद्यदाचरति श्रेष्ठः
तत्तदेवेतरो जनः।
स यत्प्रमाणं कुरुते
लोकस्तदनुवर्तते॥`,
    transliteration: `yad yad ācharati śhreṣhṭhas
tat tad evetaro janaḥ
sa yat pramāṇaṁ kurute
lokas tad anuvartate`,
    english: 'Whatever actions a great person performs, common people follow. Whatever standards they set, the world follows.',
    context: 'Leadership — Setting the Standard'
  },
  {
    id: 9,
    chapter: 10,
    verse: 20,
    topic: 'Spirituality',
    sanskrit: `अहमात्मा गुडाकेश
सर्वभूताशयस्थितः।
अहमादिश्च मध्यं च
भूतानामन्त एव च॥`,
    transliteration: `aham ātmā guḍākeśha
sarva-bhūtāśhaya-sthitaḥ
aham ādiśh cha madhyaṁ cha
bhūtānām anta eva cha`,
    english: 'I am the Self, O Gudakesha, seated in the hearts of all beings. I am the beginning, the middle, and the end of all beings.',
    context: 'The Supreme — In All Beings'
  },
  {
    id: 10,
    chapter: 12,
    verse: 13,
    topic: 'Spirituality',
    sanskrit: `अद्वेष्टा सर्वभूतानां
मैत्रः करुण एव च।
निर्ममो निरहङ्कारः
समदुःखसुखः क्षमी॥`,
    transliteration: `adveṣhṭā sarva-bhūtānāṁ
maitraḥ karuṇa eva cha
nirmamo nirahankāraḥ
sama-duḥkha-sukhaḥ kṣhamī`,
    english: 'One who is not envious but is a kind friend to all living beings, who is free from possessiveness and false ego, who is equal in happiness and distress — such a devotee is dear to Me.',
    context: 'Devotion — Qualities of a Saint'
  },
  {
    id: 11,
    chapter: 18,
    verse: 66,
    topic: 'Spirituality',
    sanskrit: `सर्वधर्मान्परित्यज्य
मामेकं शरणं व्रज।
अहं त्वा सर्वपापेभ्यो
मोक्षयिष्यामि मा शुचः॥`,
    transliteration: `sarva-dharmān parityajya
mām ekaṁ śharaṇaṁ vraja
ahaṁ tvāṁ sarva-pāpebhyo
mokṣhayiṣhyāmi mā śhuchaḥ`,
    english: 'Abandon all varieties of religion and just surrender unto Me. I shall deliver you from all sinful reactions. Do not fear.',
    context: 'Surrender — Ultimate Refuge'
  },
  {
    id: 12,
    chapter: 9,
    verse: 22,
    topic: 'Spirituality',
    sanskrit: `अनन्याश्चिन्तयन्तो मां
ये जनाः पर्युपासते।
तेषां नित्याभियुक्तानां
योगक्षेमं वहाम्यहम्॥`,
    transliteration: `ananyāśh chintayanto māṁ
ye janāḥ paryupāsate
teṣhāṁ nityābhiyuktānāṁ
yogakṣhemaṁ vahāmyaham`,
    english: 'To those who are constantly devoted and worship Me with love, I provide what they lack and preserve what they have.',
    context: 'Divine Grace — Yoga of Protection'
  },
  {
    id: 13,
    chapter: 2,
    verse: 14,
    topic: 'Philosophy',
    sanskrit: `मात्रास्पर्शास्तु कौन्तेय
शीतोष्णसुखदुःखदाः।
आगमापायिनोऽनित्यास्
तांस्तितिक्षस्व भारत॥`,
    transliteration: `mātrā-sparśhās tu kaunteya
śhītoṣhṇa-sukha-duḥkha-dāḥ
āgamāpāyino 'nityās
tāṁs titikṣhasva bhārata`,
    english: 'O son of Kunti, the contacts between the senses and sense objects give rise to fleeting perceptions of happiness and distress. These are non-permanent and come and go like the winter and summer seasons. One must learn to tolerate them without being disturbed.',
    context: 'Endurance — Tolerating Pleasure and Pain'
  },
  {
    id: 14,
    chapter: 3,
    verse: 27,
    topic: 'Vedas',
    sanskrit: `प्रकृतेः क्रियमाणानि
गुणैः कर्माणि सर्वशः।
अहङ्कारविमूढात्मा
कर्ताहमिति मन्यते॥`,
    transliteration: `prakṛiteḥ kriyamāṇāni
guṇaiḥ karmāṇi sarvaśhaḥ
ahaṅkāra-vimūḍhātmā
kartāham iti manyate`,
    english: 'All actions are carried out by the three modes of material nature. But in ignorance, the soul deluded by false identification with the body thinks of itself as the doer.',
    context: 'Ego — The Illusion of Doership'
  },
  {
    id: 15,
    chapter: 5,
    verse: 18,
    topic: 'Spirituality',
    sanskrit: `विद्याविनयसम्पन्ने
ब्राह्मणे गवि हस्तिनि।
शुनि चैव श्वपाके च
पण्डिताः समदर्शिनः॥`,
    transliteration: `vidyā-vinaya-sampanne
brāhmaṇe gavi hastini
śhuni chaiva śhvapāke cha
paṇḍitāḥ sama-darśhinaḥ`,
    english: 'The truly learned, with the eye of divine knowledge, see with equal vision a Brahmin, a cow, an elephant, a dog, and a dog-eater.',
    context: 'Equanimity — Equal Vision in All Beings'
  },
  {
    id: 16,
    chapter: 6,
    verse: 34,
    topic: 'Philosophy',
    sanskrit: `चञ्चलं हि मनः कृष्ण
प्रमाथि बलवद् दृढम्।
तस्याहं निग्रहं मन्ये
वायोरिव सुदुष्करम्॥`,
    transliteration: `chañchalaṁ hi manaḥ kṛiṣhṇa
pramāthi balavad dṛiḍham
tasyāhaṁ nigrahaṁ manye
vāyor iva su-duṣhkaram`,
    english: 'The mind is restless, turbulent, obstinate, and very strong, O Krishna. It seems to me that it is more difficult to control than the wind.',
    context: 'Mind Control — Taming the Restless Mind'
  },
  {
    id: 17,
    chapter: 13,
    verse: 28,
    topic: 'Spirituality',
    sanskrit: `समं सर्वेषु भूतेषु
तिष्ठन्तं परमेश्वरम्।
विनश्यत्स्वविनश्यन्तं
यः पश्यति स पश्यति॥`,
    transliteration: `samaṁ sarveṣhu bhūteṣhu
tiṣhṭhantaṁ parameśhvaram
vinaśhyatsv avinaśhyantaṁ
yaḥ paśhyati sa paśhyati`,
    english: 'One who sees the Supreme Lord dwelling equally in all beings, and not destroyed when they are destroyed — that person truly sees.',
    context: 'Divine Vision — God in All Beings'
  },
  {
    id: 18,
    chapter: 18,
    verse: 65,
    topic: 'Spirituality',
    sanskrit: `मन्मना भव मद्भक्तो
मद्याजी मां नमस्कुरु।
मामेवैष्यसि सत्यं ते
प्रतिजाने प्रियोऽसि मे॥`,
    transliteration: `man-manā bhava mad-bhakto
mad-yājī māṁ namaskuru
mām evaiṣhyasi satyaṁ te
pratijāne priyo 'si me`,
    english: 'Always think of Me, be devoted to Me, worship Me, and bow down to Me. So shall you come to Me. I promise you truly, for you are dear to Me.',
    context: 'Devotion — The Supreme Promise of Krishna'
  }
];

const EVENTS = [
  {
    id: 1,
    title: "Guru Purnima Celebrations",
    date: "2026-07-29",
    description: "A sacred day dedicated to honoring our Guru with special Abhishekam and spiritual discourses.",
    type: "Festival",
    time: "05:00 AM - 08:00 PM"
  },
  {
    id: 2,
    title: "Akshaya Tritiya",
    date: "2026-04-19",
    description: "A day of eternal prosperity; ideal for new beginnings, investments, and purchasing gold to invite lasting wealth.",
    type: "Festival",
    time: "05:30 AM - 06:00 PM"
  },
  {
    id: 3,
    title: "Buddha Purnima",
    date: "2026-05-01",
    description: "Commemorating the birth, enlightenment, and nirvana of Gautama Buddha; a day for meditation, peace, and acts of charity.",
    type: "Festival",
    time: "06:00 AM - 08:00 PM"
  },
  {
    id: 4,
    title: "Vedic Science Discourse",
    date: "2026-05-15",
    description: "Sri Siddheswarananda Bharathi Swamy speaks on the intersection of ancient Vedic wisdom and modern science.",
    type: "Discourse",
    time: "06:30 PM - 08:00 PM"
  },
  {
    id: 5,
    title: "Sravana Somavaram",
    date: "2026-08-10",
    description: "Special prayers and rituals performed during the auspicious Mondays of Sravana month.",
    type: "Activity",
    time: "04:30 AM - 10:00 AM"
  },
  {
    id: 6,
    title: "Varalakshmi Vratam",
    date: "2026-08-21",
    description: "A significant fast observed by married women for the well-being of their families and to seek the blessings of Goddess Lakshmi.",
    type: "Festival",
    time: "06:00 AM - 09:00 PM"
  },
  {
    id: 7,
    title: "Sri Krishna Janmashtami",
    date: "2026-09-04",
    description: "Celebrating the birth of Lord Krishna with midnight prayers, devotional songs, and the 'Dahi Handi' festivities.",
    type: "Festival",
    time: "12:00 AM - 11:59 PM"
  },
  {
    id: 8,
    title: "Srivari Annual Brahmotsavam",
    date: "2026-09-12",
    description: "The grand nine-day celestial celebration at Tirumala featuring spectacular Vahana Sevas, culminating in Chakra Snanam.",
    type: "Festival",
    time: "05:00 AM - 10:00 PM"
  },
  {
    id: 9,
    title: "Ganesh Chaturthi",
    date: "2026-09-14",
    description: "The arrival of Lord Ganesha to earth; characterized by the installation of clay idols and prayers for the removal of obstacles.",
    type: "Festival",
    time: "08:00 AM - 09:00 PM"
  },
  {
    id: 10,
    title: "Navaratri Brahmotsavam",
    date: "2026-10-12",
    description: "Nine nights of divine feminine energy worship with traditional Alankarams, spiritual music, and the special Garuda Seva.",
    type: "Festival",
    time: "06:00 AM - 09:00 PM"
  },
  {
    id: 11,
    title: "Deepavali (Diwali)",
    date: "2026-11-08",
    description: "The Festival of Lights celebrating the victory of light over darkness, featuring oil lamps, fireworks, and Lakshmi Puja.",
    type: "Festival",
    time: "05:30 PM - 10:00 PM"
  },
  {
    id: 12,
    title: "Kartika Purnima",
    date: "2026-11-24",
    description: "A highly sacred day dedicated to Lord Shiva and Lord Vishnu; marked by lighting lamps in temples and holy dips in rivers.",
    type: "Festival",
    time: "05:00 AM - 09:00 PM"
  },
  {
    id: 13,
    title: "Vaikunta Ekadasi",
    date: "2026-12-20",
    description: "The opening of the 'Gate of Vaikunta' (Uttara Dwara Darshanam); a day of intense fasting and prayer for spiritual liberation.",
    type: "Festival",
    time: "04:00 AM - 11:00 PM"
  },
  {
    id: 14,
    title: "Makara Sankranti",
    date: "2027-01-15",
    description: "The harvest festival marking the sun's transition into Capricorn; celebrated with kite flying, traditional sweets, and bonfires.",
    type: "Festival",
    time: "06:00 AM - 06:00 PM"
  },
  {
    id: 15,
    title: "Maha Shivaratri",
    date: "2027-03-06",
    description: "The Great Night of Shiva; observed with night-long vigils (Jagaram), meditation, and the chanting of 'Om Namah Shivaya'.",
    type: "Festival",
    time: "06:00 AM - 06:00 AM (Overnight)"
  },
  {
    id: 16,
    title: "Ugadi (Plavanga Nama Samvatsaram)",
    date: "2027-03-09",
    description: "The Telugu and Kannada New Year; celebrated with the tasting of 'Ugadi Pachadi' representing the six flavors of life experiences.",
    type: "Festival",
    time: "06:00 AM - 08:00 PM"
  },
  {
    id: 17,
    title: "Sri Rama Navami",
    date: "2027-03-16",
    description: "The birth anniversary of Lord Rama; celebrated with Sitarama Kalyanam (celestial wedding) and the distribution of Panakam.",
    type: "Festival",
    time: "09:00 AM - 02:00 PM"
  },
  {
    id: 18,
    title: "Akhanda Mouna Shivaratri",
    date: "2026-02-15",
    description: "A night of absolute silence and profound meditation dedicated to Lord Shiva.",
    type: "Meditation",
    time: "Full Day"
  }
];

const MARQUEE_ITEMS = [
  "VEDIC WISDOM", "PURA SEVA", "MOUNAVRATAM", "DHARMA PRACHARAM",
  "ANNADANAM", "GOSHALA", "VYASA PEETHAM", "LOKA KALYANAM",
  "SANATANA DHARMA", "ADVAITA VEDANTA", "BHAKTI YOGA", "JNANA MARGAM",
  "KARMA PHALAM", "SHANTI MANTRAM", "UPANISHADIC TRUTH", "GURU KRUPA"
];

const TEACHINGS = [
  {
    quote: "Silence is not the absence of sound, but the presence of the self.",
    context: "On Mounavratam"
  },
  {
    quote: "Service to humanity is the highest form of worship to the Divine.",
    context: "On Seva"
  },
  {
    quote: "When the mind is calm, the truth reflects like a clear lake.",
    context: "On Meditation"
  },
  {
    quote: "The Vedas are the breath of the Supreme Lord for the world's welfare.",
    context: "On Scriptures"
  },
  {
    quote: "True freedom comes from internal discipline, not external indulgence.",
    context: "On Dharma"
  },
  {
    quote: "The goal of life is to realize the Divinity within and express it in every action.",
    context: "On Self-Realization"
  },
  {
    quote: "Humility is the foundation of all spiritual progress; without it, knowledge is just an ornament.",
    context: "On Character"
  },
  {
    quote: "In the depth of silence, the heart speaks the language of the universe.",
    context: "On Mounam"
  },
  {
    quote: "Let your life be a message of peace, written in the ink of compassion.",
    context: "On Living"
  },
  {
    quote: "Wisdom is knowing that I am nothing; Love is knowing that I am everything.",
    context: "On Oneness"
  }
];

const ACTIVITIES = [
  {
    title: "Meditation",
    description: "The practice of silence (Mouna) as a path to inner peace and self-realization, as taught by Mouna Swamy.",
    icon: Leaf,
    image: meditationNewImg
  },
  {
    title: "Annadhanam",
    description: "Serving the community through the sacred tradition of providing free meals to those in need.",
    icon: UtensilsCrossed,
    image: annadanamSevaImg
  },
  {
    title: "Go Seva",
    description: "Support cow protection and care. Cows are sacred in our tradition, and their welfare brings divine blessings and prosperity.",
    icon: Sprout,
    image: goSevaService2Img
  },
  {
    title: "Veda Patasala",
    description: "Nurturing the future of Sanatana Dharma by preserving and teaching ancient Vedic scriptures.",
    icon: BookOpen,
    image: "https://vedapatashala.in/images/gallery/veda2.webp"
  }
];

const GURU_LINEAGE = [
  {
    year: "1916 - 1943",
    name: "Sri Mouna Swamy",
    title: "Founder & Silent Sage",
    description: "The founding light of Courtallam Peetham, who maintained absolute silence for over 50 years as a path to liberation.",
    longDescription: "A luminous soul who renounced speech to speak through silence, Sri Mouna Swamy established the sacred Peetham at Courtallam as a beacon of Advaita Vedanta.",
    swamiIndex: 0,
    image: mounaSwamiPortrait
  },
  {
    year: "1943 - 1950",
    name: "Sri Vimalananda Bharathi",
    title: "First Peethadhipathi (after Mounaswamy)",
    description: "A profound scholar of the Vedas who expanded the Peetham's reach and established the traditional Patasala structure.",
    longDescription: "A Vedic luminary who formalized the Peetham's scriptural mission, Sri Vimalananda Bharathi laid the foundation for the Veda Patasala and its living tradition of sacred learning.",
    swamiIndex: 1,
    image: lineageVimalananda
  },
  {
    year: "1950 - 1991",
    name: "Sri Trivikrama Ramananda",
    title: "Second Peethadhipathi",
    description: "Known for his boundless love and service, he streamlined the Peetham's charitable activities and social welfare programs.",
    longDescription: "With four decades of tireless compassion, Sri Trivikrama Ramananda expanded the Peetham's seva reach, touching thousands of lives through food, healthcare, and dharmic education.",
    swamiIndex: 2,
    image: trivikramaPortrait
  },
  {
    year: "1991 - 2002",
    name: "Sri Sivachidananda Bharathi Swamy",
    title: "Third Peethadhipathi",
    description: "A master of Yoga and Vedanta who guided thousands of seekers towards self-inquiry.",
    longDescription: "A master of Yoga and Vedanta, Sri Sivachidananda Bharathi Swamy guided thousands of seekers inward, kindling the flame of self-inquiry across the Tamil Nadu region.",
    swamiIndex: 3,
    image: sivaChidanandaPortrait
  },
  {
    year: "2002 - Present",
    name: "Sri Siddheswarananda Bharati Swamy",
    title: "Fourth Peethadhipathi (Current)",
    description: "The current Peethadhipathi, bridging ancient Vedic wisdom with modern scientific understanding.",
    longDescription: "The current Peethadhipathi seamlessly bridges Vedic antiquity with modern inquiry, inspiring a global community of devotees through discourses, rituals, and compassionate service.",
    swamiIndex: 4,
    image: peethadhipathiImage
  },
  {
    year: "Successor",
    name: "Sri Datteshwarananda Bharati",
    title: "Uttaradhikari (Successor)",
    description: "Designated successor, carrying the Guru Parampara of the Peetham forward.",
    longDescription: "Designated successor and embodiment of the unbroken Guru Parampara, Sri Datteshwarananda Bharati carries forward the Peetham's sacred flame into the generations ahead.",
    swamiIndex: 5,
    image: datteshwaranandaImage
  }
];

const DEITIES = [
  {
    id: 'raja-rajeswari',
    name: 'Sri Raja Rajeswari Devi',
    grad: 'linear-gradient(145deg,#6B1A14,#C2185B)',
    description: 'The supreme goddess of prosperity, wisdom, and divine grace. Sri Raja Rajeswari embodies the cosmic power of creation and is worshipped for material and spiritual abundance.',
    sevas: [],
    image: sriRajaRajeswariImg
  },
  {
    id: 'chakra-maha-meru',
    name: 'Sri Chakra Maha Meru',
    grad: 'linear-gradient(145deg,#5D1A00,#8B6914)',
    description: 'Sri Vidya upasana, Maha Meru worship, and Sri Lalita parayana on auspicious days.',
    sevas: [],
    image: mahaMeruImg
  },
  {
    id: 'naadi-ganapathi',
    name: 'Naadi Ganapathi',
    grad: 'linear-gradient(145deg,#7A3500,#D4690A)',
    description: 'Remover of obstacles. Special Sankatahara Chaturthi puja and archana.',
    sevas: [],
    image: naadiGanapathi
  },
  {
    id: 'pratyangira-devi',
    name: 'Paathala Pratyangira Devi',
    grad: 'linear-gradient(145deg,#0D0D1A,#4A0E2A)',
    description: 'Pratyangira Homam for protection and removal of negativities on select tithis.',
    sevas: [],
    image: pratyangiraDeviImg
  },
  {
    id: 'kaala-bhairava',
    name: 'Kaala Bhairava',
    grad: 'linear-gradient(145deg,#0A0A0A,#3D2020)',
    description: 'Kalashtami puja to the guardian of time and dharma.',
    sevas: [],
    image: kalaBhairavaImg
  },
  {
    id: 'kameswara-swami',
    name: 'Kameswara Swami',
    grad: 'linear-gradient(145deg,#1A1A5E,#4A2E8B)',
    description: 'Lord Shiva in the form of Kameswara, beautifully adorned and worshipped at the Peetham.',
    sevas: ['Abhishekam', 'Rudrabhishekam', 'Archana'],
    image: kameswaraSwamiImg
  },
  {
    id: 'ratnagarbha-ganapati',
    name: 'Ratnagarbha Ganapati',
    grad: 'linear-gradient(145deg,#5E3A00,#B8860B)',
    description: 'The jewel-bellied form of Lord Ganesha, bestowing prosperity and removing obstacles. Special worship and offerings on Chaturthi days.',
    sevas: ['Ganapathi Homam', 'Abhishekam', 'Modaka Offering'],
    image: naadiGanapathi // Using Naadi Ganapathi as placeholder if not provided
  },
  {
    id: 'narasimha-swami',
    name: 'Sri Narasimha Swami',
    grad: 'linear-gradient(145deg,#5E1A00,#8B4513)',
    description: 'The fierce half-man, half-lion avatar of Lord Vishnu, protector of devotees and destroyer of evil. Worshipped for courage, protection, and victory over obstacles.',
    sevas: ['Narasimha Homam', 'Abhishekam', 'Archana', 'Sahasranama Parayana'],
    image: narasimhaSwamiImg
  },
  {
    id: 'radha-krishna',
    name: 'Sri Radha Krishna',
    grad: 'linear-gradient(145deg,#0D3B5E,#1A6B5E)',
    description: 'The divine couple representing pure, eternal love and devotion. Worshipped together for spiritual bliss, devotion, and harmony.',
    sevas: ['Abhishekam', 'Archana', 'Bhagavad Gita Parayana', 'Bhajans'],
    image: radhaKrishnaImg
  },
  {
    id: 'sanjeevaraya-hanuman',
    name: 'Sanjeevaraya Hanuman',
    grad: 'linear-gradient(145deg,#5E2000,#C25020)',
    description: 'The mighty devotee of Lord Rama, symbol of strength, devotion, and selfless service. Worshipped for courage, protection, health, and overcoming obstacles.',
    sevas: ['Hanuman Chalisa', 'Abhishekam', 'Archana', 'Sundara Kanda Parayana'],
    image: sanjeevarayaHanumanImg
  },
  {
    id: 'swetha-kali',
    name: 'Swetha Kali',
    grad: 'linear-gradient(145deg,#1A1A1A,#4A4A5A)',
    description: 'The benevolent white form of Goddess Kali, radiating divine grace and compassion. Worshipped for protection, strength, and spiritual transformation.',
    sevas: ['Kali Puja', 'Abhishekam', 'Archana', 'Sahasranama Parayana', 'Special Friday Puja'],
    image: swethaKaliImg
  },
  {
    id: 'naga-devatha',
    name: 'Naga Devatha',
    grad: 'linear-gradient(145deg,#0D3B1A,#1A6B3A)',
    description: 'The sacred serpent deity worshipped under the sacred tree, embodying protection, fertility, and divine blessings. The five-headed cobra represents cosmic energy and spiritual awakening.',
    sevas: ['Naga Puja', 'Milk Abhishekam', 'Archana', 'Naga Kavacham', 'Special Panchami Puja'],
    image: nagaDevathaImg
  },
  {
    id: 'dandaayudha-pani',
    name: 'Dandaayudha Pani',
    grad: 'linear-gradient(145deg,#3B0D3B,#6B1A5E)',
    description: 'The divine form holding the sacred staff (danda), symbolizing righteousness, discipline, and divine authority. Worshipped for justice, protection, and upholding dharma.',
    sevas: ['Abhishekam', 'Archana', 'Special Puja', 'Danda Puja'],
    image: dandaayudhaPaniImg
  },
  {
    id: 'seetha-rama',
    name: 'Seetha Rama',
    grad: 'linear-gradient(145deg,#0D3B6B,#1A5E8B)',
    description: 'The divine couple from the Ramayana, representing ideal virtue, devotion, and dharma. Worshipped for righteousness, marital harmony, and spiritual strength.',
    sevas: ['Ramayana Parayana', 'Abhishekam', 'Archana', 'Sahasranama Parayana', 'Special Rama Navami Puja'],
    image: seethaRamaImg
  },
];

const DAILY_SEVA_SCHEDULE = [
  { time: '5:30 AM', name: 'Suprabhatam', description: 'Morning awakening prayers' },
  { time: '6:00 AM', name: 'Abhishekam', description: 'Sacred bathing ritual' },
  { time: '7:30 AM', name: 'Alankaram', description: 'Divine decoration' },
  { time: '12:00 PM', name: 'Madhyahna Puja', description: 'Noon worship' },
  { time: '6:00 PM', name: 'Sandhya Arati', description: 'Evening prayers' },
  { time: '8:00 PM', name: 'Sayana Arati', description: 'Night rest ritual' },
];

const HOMAM_PROCEDURE_STEPS = [
  'Purification: Āchamanam, Prāṇāyāma, Sankalpa.',
  'Setup: Kalasha preparation; Kunda Mekalā Pūjā (8 directions); Agni Pīṭha Pūjā (10 directions).',
  'Agni: Seat Agni, light camphor, invoke with beejas, shield, initial offerings.',
  'Pancha Pūjā to Agni: Water, sandal, flowers, incense, deepam, naivedyam; ghee and darbha.',
  'Ganapati & Guru Homam: Sequential aahutis for obstacle removal and guru grace.',
  'Main Deity: Invocation, Moola Mantra union, Nāḍi Sandhānam, Devatā Preetardham.',
  'Main Homam: Aahutis with ghee and dravyas; Mahā Vyāhṛti Homam.',
  'Offerings: Devatā Bali, Pūrṇāhuti (12 ghee), Dikpālaka Bali (10 directions), Bhūta Bali.',
  'Conclusion: Samarpanam, Udvāsanam, Raksha (apply sacred ash).',
];

const HOMAM_TYPES = [
  { id: 'pratyangira', name: 'Pratyangira Homam', icon: '🔥', description: 'Amavasya Homam is performed each new moon at Paathala Pratyangira Devi temple. Rahu Kala Pooja on Tuesdays 2:30–4:00 pm.' },
  { id: 'ganapathi', name: 'Ganapathi Homam', icon: '🪔', description: 'For auspicious beginnings and obstacle removal at the Naadi Ganapathi shrine; Vidya and Lakshmi variants available.' },
];

// --- Components ---

/* --- Particles --- */
function Particles() {
  const allDots = useMemo(() => {
    const smallDots = Array.from({ length: 30 }, (_, i) => ({
      id: i, x: Math.random() * 100, delay: i * 0.1,
      size: 2 + Math.random() * 4, duration: 4 + Math.random() * 5,
    }));
    const largeDots = Array.from({ length: 10 }, (_, i) => ({
      id: 100 + i, x: Math.random() * 100, delay: i * 0.2,
      size: 6 + Math.random() * 6, duration: 8 + Math.random() * 6,
    }));
    return [...smallDots, ...largeDots];
  }, []);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Glow aura */}
      <motion.div
        className="absolute inset-0 opacity-30"
        animate={{ opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.2) 0%, transparent 60%)' }}
      />
      {allDots.map(p => (
        <motion.div
          key={p.id} className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            width: p.size, height: p.size,
            background: `radial-gradient(circle, rgba(212,175,55,${p.size > 6 ? 0.8 : 0.4}), transparent)`,
            boxShadow: p.size > 6 ? '0 0 14px rgba(212,175,55,0.6), 0 0 40px rgba(212,175,55,0.2)' : undefined,
          }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: ['0%', '115vh'], opacity: [0, 0.9, 0.5, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

const CustomCursor = () => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Core spring: extremely reactive for the center point
  const coreX = useSpring(mouseX, { damping: 20, stiffness: 1000 });
  const coreY = useSpring(mouseY, { damping: 20, stiffness: 1000 });

  // Aura spring: softer and trailing for the fluid "floaty" look
  const auraX = useSpring(mouseX, { damping: 25, stiffness: 120 });
  const auraY = useSpring(mouseY, { damping: 25, stiffness: 120 });

  const [isHovering, setIsHovering] = useState(false);

  // The normal pointer is hidden only while this one is shown
  useEffect(() => {
    document.body.classList.add('has-custom-cursor');
    return () => document.body.classList.remove('has-custom-cursor');
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Target buttons, links, inputs, and elements with the group class
      if (target.closest('button, a, input, .group')) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [mouseX, mouseY]);

  return (
    <>
      {/* Core Dot: Highly precise and disappears on hover */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 bg-spiritual-gold rounded-full z-[10000] pointer-events-none hidden lg:block"
        style={{
          x: coreX,
          y: coreY,
          translateX: '-50%',
          translateY: '-50%',
          scale: isHovering ? 0 : 1,
        }}
      />

      {/* Trailing Aura: Follows with momentum and blooms on hover */}
      <motion.div
        className={`fixed top-0 left-0 w-10 h-10 border rounded-full z-[9999] pointer-events-none hidden lg:block transition-colors duration-500 ${isHovering ? 'bg-spiritual-gold/10 border-spiritual-gold' : 'border-spiritual-gold/60'
          }`}
        style={{
          x: auraX,
          y: auraY,
          translateX: '-50%',
          translateY: '-50%',
          scale: isHovering ? 1.5 : 1,
          boxShadow: '0 0 15px rgba(212,175,55,0.3)'
        }}
      />
    </>
  );
};

const ClassicNavGroup = ({ group, isDark }: { group: typeof CARD_NAV_ITEMS[number]; isDark: boolean }) => {
  const [open, setOpen] = useState(false);
  const linkLabelMap: Record<string, string> = {
    'Home': 'Home',
    'About': 'About',
    'Visit': 'Visit',
    'Swamiji': 'Swamiji',
    'Teachings': 'Teachings',
    'Discourses': 'Discourses',
    'Publications': 'Publications',
    'Calendar': 'Calendar',
    'Activities': 'Activities',
    'My Bookings': 'My Bookings',
    'Deities': 'Deities',
    'Homam': 'Homam',
    'Vedic Homam Rituals': 'Homam',
    'Sacred Deities & Seva': 'Deities',
  };
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button className={`flex items-center gap-1 font-ui text-xs tracking-widest uppercase font-bold hover:text-sacred-red transition-colors duration-300 ${isDark ? 'text-white' : 'text-[#2d1a0a]'}`}>
        {group.label}
        <ChevronRight size={11} className={`transition-transform duration-200 ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 w-44 pt-2 z-50">
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="bg-warm-cream/98 backdrop-blur-xl shadow-2xl rounded-xl border border-sacred-red/12 py-1.5"
          >
            {group.links.map(link => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 font-ui text-[10px] tracking-widest uppercase font-bold text-[#2d1a0a] hover:text-sacred-red hover:bg-sacred-red/5 transition-colors"
              >
                <ChevronRight size={10} className="text-sacred-red/50" />
                {linkLabelMap[link.label] || link.label}
              </a>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
};

const Navbar = ({ onDonate, onNavigate, closeSignal }: { onDonate: () => void; onNavigate: (href: string) => void; closeSignal?: number }) => {
  const [isDark, setIsDark] = useState(false);
  const [navStyle, setNavStyle] = useState<'card' | 'classic'>(() =>
    (localStorage.getItem('ssp-nav-style') as 'card' | 'classic') || 'card'
  );

  const toggleNavStyle = () => {
    const next = navStyle === 'card' ? 'classic' : 'card';
    localStorage.setItem('ssp-nav-style', next);
    setNavStyle(next);
  };

  useEffect(() => {
    const darkSectionIds = ['swamiji', 'teachings', 'discourses', 'darshan', 'activities', 'donate'];
    const checkBackground = () => {
      const navBottom = 80;
      let dark = false;
      for (const id of darkSectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= navBottom && rect.bottom > 0) {
            dark = true;
            break;
          }
        }
      }
      setIsDark(dark);
    };
    window.addEventListener('scroll', checkBackground, { passive: true });
    checkBackground();
    return () => window.removeEventListener('scroll', checkBackground);
  }, []);

  return (
    <>
      {/* ── Classic navbar: desktop only, shown when toggled ── */}
      {navStyle === 'classic' && (
        <nav className="hidden md:block fixed w-full z-[60] glass-nav transition-all duration-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20 items-center">
              <button onClick={() => onNavigate('/')} className="flex-shrink-0 flex items-center cursor-pointer">
                <img src={logoImage} alt="Sri Siddheswari Peetham Logo" loading="lazy" className="w-12 h-12 mr-2" />
                <span className="font-serif text-xl md:text-2xl font-bold text-sacred-red tracking-tight">
                  SRI SIDDHESHWARI <span className="font-light italic">PEETHAM</span>
                </span>
              </button>
              <div className="flex items-center gap-5">
                {CARD_NAV_ITEMS.map((group) => (
                  <ClassicNavGroup key={group.label} group={group} isDark={isDark} />
                ))}

                {/* Toggle back to card style */}
                <button
                  onClick={toggleNavStyle}
                  title={navStyle === 'classic' ? 'Switch to card navigation' : 'Switch to classic navigation'}
                  className={`flex items-center gap-1.5 px-3 py-1.5 font-ui text-[10px] tracking-widest uppercase font-semibold border rounded-lg transition-all duration-200 ${isDark ? 'border-white/30 text-white hover:bg-white/10' : 'border-sacred-red/30 text-sacred-red hover:bg-sacred-red/[0.07]'}`}
                >
                  <LayoutGrid size={12} />
                  <span>Card</span>
                </button>
                <button onClick={() => onNavigate('/contact')} className="bg-sacred-red text-white px-6 py-2 font-ui text-xs tracking-widest uppercase hover:bg-neutral-900 transition-all" type="button">Contact</button>
                <LanguageSwitcher variant={isDark ? 'dark' : 'light'} />
                <button
                  type="button"
                  onClick={onDonate}
                  className={`px-6 py-2 font-ui text-xs tracking-widest uppercase border transition-all ${isDark ? 'border-spiritual-gold text-spiritual-gold hover:bg-spiritual-gold hover:text-neutral-900' : 'border-sacred-red text-sacred-red hover:bg-sacred-red hover:text-white'}`}
                >Donate</button>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* ── CardNav pill: always on mobile/tablet; on desktop only when card style ── */}
      <div
        className={`fixed top-0 left-0 w-full z-[60] ${navStyle === 'classic' ? 'md:hidden' : ''}`}
        style={{ pointerEvents: 'none' }}
      >
        <CardNav
          logo={logoImage}
          logoAlt="Sri Siddheswari Peetham"
          logoTitle="SRI SIDDHESHWARI PEETHAM"
          items={CARD_NAV_ITEMS.map(item => ({
            ...item,
            links: item.links?.map(lnk => ({
              ...lnk,
              label: ({
                'Home': 'Home',
                'About': 'About',
                'Visit': 'Visit',
                'Swamiji': 'Swamiji',
                'Teachings': 'Teachings',
                'Discourses': 'Discourses',
                'Publications': 'Publications',
                'Calendar': 'Calendar',
                'Activities': 'Activities',
                'My Bookings': 'My Bookings',
                'Deities': 'Deities',
                'Homam': 'Homam',
                'Sacred Deities & Seva': 'Deities',
                'Vedic Homam Rituals': 'Homam',
              })[lnk.label] || lnk.label,
              onClick: lnk.href ? () => onNavigate(lnk.href!) : undefined,
            })),
          }))}
          baseColor="#FDFBF7"
          menuColor="#A02D23"
          buttonBgColor="#A02D23"
          buttonTextColor="#FDFBF7"
          ctaLabel='Contact'
          ctaHref="/contact"
          donateLabel='Donate'
          onDonate={onDonate}
          onCtaClick={() => onNavigate('/contact')}
          onHomeClick={() => onNavigate('/')}
          onStyleToggle={toggleNavStyle}
          closeSignal={closeSignal}
          languageSwitcher={<LanguageSwitcher variant="light" />}
        />

      </div>
    </>
  );
};

// Memoized so unrelated state changes elsewhere in the page (e.g. hero cursor-mask
// mouse tracking) never re-render this subtree — Google Translate rewrites these
// text nodes in place, and a React re-render mid-translation garbles the words.
//
// IMPORTANT: Words are grouped into coherent PHRASES (not individual words) so
// Google Translate sees meaningful chunks rather than 5 isolated tokens.
// This dramatically improves sentence-level translation accuracy.
// Homepage introduction: two lines plus "Read more" on phones, always complete on larger screens
const HeroIntro = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-xl mx-auto mb-8 md:mb-12">
      <p id="hero-intro" className={`text-warm-cream/75 font-sans text-lg md:text-xl leading-relaxed ${open ? '' : 'line-clamp-2 md:line-clamp-none'}`}>
        'Sri Siddheswari Peetham was founded in 1916 by the revered Sri Mouna Swamy, under the guidance of His Holiness Jagadguru Sringeri Sri Sacchidananda Siva Abhinava Narasimha Bharati. It was established to provide a safe, serene space and spiritual guidance for sadhakas seeking the ultimate goal of Self-realisation.'
      </p>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls="hero-intro"
        className="md:hidden mx-auto mt-1 min-h-11 px-4 inline-flex items-center gap-1.5 text-sm font-semibold text-warm-cream"
      >
        {open ? 'Show less' : 'Read more'}
        <ChevronDown size={18} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
};

const HeroTitle = React.memo(({ dark }: { dark: boolean }) => (
  <motion.h1
    initial="hidden"
    animate="visible"
    variants={{
      visible: {
        transition: {
          staggerChildren: 0.25,
          delayChildren: 0.3
        }
      }
    }}
    className={`text-4xl md:text-5xl lg:text-6xl ${dark ? 'text-warm-cream' : 'text-[#2D1A0A]'} font-serif leading-[1.2] mb-6 lg:mb-8`}
  >
    <span className="inline-flex mr-2 md:mr-4 whitespace-nowrap">
      <motion.span
        variants={{
          hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
          visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }
        }}
        className="inline-flex"
      >Silence is the</motion.span>
    </span>
    <br />
    <span className="inline-flex italic font-light opacity-60 whitespace-nowrap">
      <motion.span
        variants={{
          hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
          visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }
        }}
        className="inline-flex"
      >Greatest Speech</motion.span>
    </span>
  </motion.h1>
));

const SectionHeading = ({ subtitle, title, centered = false, dark = false }: { subtitle: string, title: string, centered?: boolean, dark?: boolean }) => (
  <div className={`mb-10 ${centered ? 'text-center' : ''}`}>
    <motion.span
      initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`font-ui text-[10px] tracking-[0.3em] uppercase ${dark ? 'text-sacred-red' : 'text-sacred-red/60'} font-semibold block mb-4`}
    >
      {subtitle}
    </motion.span>
    <div className={`flex items-center gap-6 ${centered ? 'justify-center' : ''}`}>
      {!centered && <div className="line-decoration" />}
      <motion.h2
        initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`text-4xl md:text-5xl lg:text-7xl ${dark ? 'text-warm-cream' : 'text-neutral-900'} leading-tight`}
      >
        {title}
      </motion.h2>
      <div className="line-decoration" />
    </div>
  </div>
);

const InfiniteMarquee = () => (
  <div className="bg-sacred-red py-6 overflow-hidden border-y border-warm-cream/10">
    <ScrollVelocity
      texts={[MARQUEE_ITEMS.join(' ॐ ')]}
      velocity={40}
      className="mx-8 font-ui text-xs tracking-[0.4em] text-warm-cream uppercase font-medium flex items-center"
      numCopies={8}
    />
  </div>
);

const TeachingsSlider = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const animFrameRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const isHoveringRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isActive) return;
    const autoScroll = () => {
      if (scrollRef.current && !isDraggingRef.current && !isHoveringRef.current) {
        scrollRef.current.scrollLeft += 0.8;
        const halfWidth = scrollRef.current.scrollWidth / 2;
        if (scrollRef.current.scrollLeft >= halfWidth) {
          scrollRef.current.scrollLeft -= halfWidth;
        }
      }
      animFrameRef.current = requestAnimationFrame(autoScroll);
    };
    animFrameRef.current = requestAnimationFrame(autoScroll);
    return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
  }, [isActive]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = e.pageX - scrollRef.current.offsetLeft;
    dragScrollLeftRef.current = scrollRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - dragStartXRef.current) * 1.5;
    scrollRef.current.scrollLeft = dragScrollLeftRef.current - walk;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const scrollBy = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'right' ? 480 : -480, behavior: 'smooth' });
  };

  const allItems = [...TEACHINGS, ...TEACHINGS];

  return (
    <section id="teachings" ref={sectionRef} className="py-16 md:py-24 bg-neutral-900">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading subtitle='Spiritual Essence' title='Divine Reflections' dark />
      </div>

      <div className="relative">
        <button
          onClick={() => scrollBy('left')}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-neutral-800/80 border border-warm-cream/10 rounded-full flex items-center justify-center text-warm-cream hover:bg-sacred-red transition-all shadow-lg"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={() => scrollBy('right')}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-neutral-800/80 border border-warm-cream/10 rounded-full flex items-center justify-center text-warm-cream hover:bg-sacred-red transition-all shadow-lg"
        >
          <ChevronRight size={20} />
        </button>

        <div
          ref={scrollRef}
          className={`overflow-x-scroll no-scrollbar py-12 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={() => { stopDragging(); isHoveringRef.current = false; }}
          onMouseEnter={() => { isHoveringRef.current = true; }}
        >
          <div className="flex gap-8 pl-6 md:pl-12 pr-6 md:pr-12" style={{ width: 'max-content' }}>
            {allItems.map((item, index) => {
              const isClone = index >= TEACHINGS.length;
              return (
                <BorderGlow
                  key={index}
                  glowColor="0 74 55"
                  backgroundColor="#1c1c1c"
                  borderRadius={16}
                  glowRadius={40}
                  glowIntensity={0.9}
                  coneSpread={25}
                  colors={['#dc2626', '#b45309', '#fbbf24']}
                  className="flex-shrink-0 w-[320px] md:w-[450px]"
                >
                  <div className="p-10 group">
                    <div className="h-12 w-12 bg-sacred-red/20 rounded-full flex items-center justify-center mb-8">
                      <Leaf className="text-sacred-red" size={24} />
                    </div>
                    <motion.p
                      initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
                      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: index * 0.05 }}
                      className="text-2xl md:text-3xl font-serif text-warm-cream leading-relaxed mb-8 italic"
                    >
                      "{item.quote}"
                    </motion.p>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-[1px] bg-sacred-red" />
                      <span className="font-ui text-[10px] tracking-widest uppercase text-warm-cream/40 group-hover:text-spiritual-gold transition-colors">
                        {item.context}
                      </span>
                    </div>
                  </div>
                </BorderGlow>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

const CalendarSection = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 6, 1)); // Start at July 2026 for demo
  const [selectedEventId, setSelectedEventId] = useState<number | null>(EVENTS[0].id);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const days = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const selectedEvent = EVENTS.find(e => e.id === selectedEventId);

  return (
    <section id="calendar" className="py-16 md:py-24 bg-warm-cream overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading subtitle='Upcoming Events' title='Sacred Almanac' centered />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white rounded-[40px] shadow-2xl overflow-hidden border border-neutral-100">
          {/* Calendar side */}
          <div className="lg:col-span-7 p-6 md:p-12 bg-neutral-900 overflow-x-auto no-scrollbar">
            <div className="min-w-[600px] lg:min-w-0">
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-4">
                  <button onClick={handlePrevMonth} className="w-10 h-10 rounded-full border border-warm-cream/10 flex items-center justify-center text-warm-cream hover:bg-sacred-red transition-all">
                    <ChevronLeft size={20} />
                  </button>
                  <h3 className="text-3xl font-serif text-warm-cream">
                    {monthName} <span className="opacity-40 italic">{year}</span>
                  </h3>
                  <button onClick={handleNextMonth} className="w-10 h-10 rounded-full border border-warm-cream/10 flex items-center justify-center text-warm-cream hover:bg-sacred-red transition-all">
                    <ChevronRight size={20} />
                  </button>
                </div>
                <div className="hidden sm:flex gap-2">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, index) => (
                    <div key={`${d}-${index}`} className="w-10 h-10 flex items-center justify-center text-[10px] font-ui tracking-widest text-warm-cream/40">
                      {d}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-7 gap-px bg-warm-cream/10 rounded-xl overflow-hidden border border-warm-cream/10">
                {Array.from({ length: 42 }).map((_, i) => {
                  const dayNumber = i - firstDay + 1;
                  const isCurrentMonth = dayNumber > 0 && dayNumber <= days;
                  const dateStr = `${year}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`;
                  const event = EVENTS.find(e => e.date === dateStr);

                  return (
                    <div
                      key={i}
                      className={`h-20 md:h-24 p-2 transition-all relative ${isCurrentMonth ? 'bg-neutral-900' : 'bg-neutral-800/50'}`}
                    >
                      {isCurrentMonth && (
                        <>
                          <span className="text-warm-cream/20 font-ui text-xs">{dayNumber}</span>
                          {event && (
                            <motion.button
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 1.2 }}
                              onClick={() => setSelectedEventId(event.id)}
                              className={`absolute inset-2 rounded-lg flex flex-col p-2 text-left transition-all ${selectedEventId === event.id ? 'bg-sacred-red shadow-lg scale-105' : 'bg-neutral-700 hover:bg-sacred-red/40'
                                }`}
                            >
                              <span className="text-[10px] font-ui tracking-tighter text-warm-cream leading-tight line-clamp-2">
                                {event.title}
                              </span>
                              <div className="mt-auto w-1.5 h-1.5 bg-spiritual-gold rounded-full" />
                            </motion.button>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Details side */}
          <div className="lg:col-span-5 p-8 md:p-12 flex flex-col">
            {selectedEvent ? (
              <motion.div
                key={selectedEvent.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1.2 }}
                className="h-full flex flex-col"
              >
                <div className="flex items-center gap-3 mb-6">
                  <span className="px-3 py-1 bg-sacred-red/10 text-sacred-red font-ui text-[10px] tracking-widest uppercase font-bold rounded-full">
                    {selectedEvent.type}
                  </span>
                  <div className="h-[1px] flex-1 bg-neutral-100" />
                </div>

                <h3 className="text-4xl md:text-5xl font-serif text-neutral-900 mb-8 leading-tight">
                  {selectedEvent.title}
                </h3>

                <div className="space-y-6 mb-12">
                  <div className="flex items-center gap-4 text-neutral-500">
                    <CalendarIcon size={20} className="text-sacred-red" />
                    <span className="font-ui text-sm tracking-wide">
                      {new Date(selectedEvent.date).toLocaleDateString('default', { dateStyle: 'long' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-neutral-500">
                    <Clock size={20} className="text-sacred-red" />
                    <span className="font-ui text-sm tracking-wide">{selectedEvent.time}</span>
                  </div>
                </div>

                <p className="text-neutral-600 text-lg leading-relaxed mb-12 flex-1">
                  {selectedEvent.description}
                </p>

                <div className="pt-8 border-t border-neutral-100 flex gap-4">
                  <button className="sacred-button !py-4 flex-1">Register Participation</button>
                  <button className="w-14 h-14 border border-neutral-200 rounded-full flex items-center justify-center text-neutral-400 hover:text-sacred-red hover:border-sacred-red transition-all">
                    <Heart size={20} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12">
                <CalendarIcon size={64} className="text-neutral-100 mb-6" />
                <p className="text-neutral-400 font-ui text-sm tracking-widest uppercase">Select an event date to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const DiscoursesSection = () => {
  const [activeFilter, setActiveFilter] = useState<'topic' | 'series' | 'type'>('topic');
  const [filterValue, setFilterValue] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [playingMedia, setPlayingMedia] = useState<typeof DISCOURSES[0] | null>(null);
  const [viewMode, setViewMode] = useState<'discourses' | 'shlokas'>('discourses');
  const [expandedShloka, setExpandedShloka] = useState<number | null>(null);
  const [shlokaPage, setShlokaPage] = useState(0);
  const [flowPage, setFlowPage] = useState(0);
  const [showGitaMagazine, setShowGitaMagazine] = useState(false);
  const [gitaFilterPage, setGitaFilterPage] = useState(0);
  const ITEMS_PER_PAGE = 5;
  const SHLOKAS_PER_PAGE = 6;
  const totalShlokaPages = Math.ceil(GITA_SHLOKAS.length / SHLOKAS_PER_PAGE);
  const paginatedShlokas = GITA_SHLOKAS.slice(shlokaPage * SHLOKAS_PER_PAGE, (shlokaPage + 1) * SHLOKAS_PER_PAGE);
  const totalGitaFilterPages = Math.ceil(GITA_SHLOKAS.length / ITEMS_PER_PAGE);
  const paginatedGitaFilter = GITA_SHLOKAS.slice(gitaFilterPage * ITEMS_PER_PAGE, (gitaFilterPage + 1) * ITEMS_PER_PAGE);

  const categories = useMemo(() => {
    const topics = [...Array.from(new Set(DISCOURSES.map(d => d.topic))), 'Gita'];
    const series = [...Array.from(new Set(DISCOURSES.map(d => d.series))), 'Gita'];
    const types = ['video', 'audio', 'Gita'];
    return { topic: topics, series: series, type: types };
  }, []);

  const filteredDiscourses = useMemo(() => {
    return DISCOURSES.filter(d => {
      const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.series.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterValue === 'All' || filterValue === 'Gita' || d[activeFilter] === filterValue;
      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, activeFilter, filterValue]);

  const allFlowItems = useMemo(() => {
    const discourseItems = filteredDiscourses.map(d => ({
      text: d.title,
      image: d.thumbnail,
      link: "#"
    }));
    if (filterValue === 'All') {
      const shlokaItems = GITA_SHLOKAS.map(s => ({
        text: s.context,
        hoverText: s.transliteration.replace(/\n/g, '  •  '),
        subtext: s.english,
        image: courtallomTempleImage,
        link: '#'
      }));
      return [...discourseItems, ...shlokaItems];
    }
    return discourseItems;
  }, [filteredDiscourses, filterValue]);

  const totalFlowPages = Math.ceil(allFlowItems.length / ITEMS_PER_PAGE);
  const paginatedFlowItems = allFlowItems.slice(flowPage * ITEMS_PER_PAGE, (flowPage + 1) * ITEMS_PER_PAGE);

  const activeFlowItems = paginatedFlowItems;

  useEffect(() => { setFlowPage(0); setGitaFilterPage(0); }, [filterValue, activeFilter, searchQuery]);

  return (
    <section id="discourses" className="py-16 md:py-24 bg-neutral-900 overflow-hidden border-t border-warm-cream/5">
      {/* Tab Toggle - Discourses / Gita Shlokas */}
      <div className="max-w-7xl mx-auto px-4 mb-12">
        <div className="flex flex-col items-center gap-4">
          <SectionHeading subtitle='Divine Library' title='Spiritual Discourses' dark />
          <div className="inline-flex bg-warm-cream/5 border border-warm-cream/10 p-1 rounded-full">
            <button
              onClick={() => setViewMode('discourses')}
              className={"px-8 py-2.5 rounded-full font-ui text-[10px] tracking-widest uppercase transition-all font-semibold " + (viewMode === 'discourses' ? 'bg-sacred-red text-warm-cream shadow-lg' : 'text-warm-cream/40 hover:text-warm-cream')}
            >
              <Video size={14} className="inline mr-2 -mt-0.5" />Discourses</button>
            <button
              onClick={() => setViewMode('shlokas')}
              className={"px-8 py-2.5 rounded-full font-ui text-[10px] tracking-widest uppercase transition-all font-semibold " + (viewMode === 'shlokas' ? 'bg-sacred-red text-warm-cream shadow-lg' : 'text-warm-cream/40 hover:text-warm-cream')}
            >
              <BookOpen size={14} className="inline mr-2 -mt-0.5" /> Gita Shlokas</button>
          </div>
          {/* Gita Magazine Button */}
          <motion.button
            onClick={() => setShowGitaMagazine(true)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, boxShadow: ['0 0 0px rgba(212,175,55,0.3)', '0 0 18px rgba(212,175,55,0.6)', '0 0 0px rgba(212,175,55,0.3)'] }}
            transition={{ duration: 0.6, delay: 0.2, boxShadow: { duration: 2, repeat: Infinity, ease: 'easeInOut' } }}
            className="mt-5 px-8 py-3 rounded-full bg-gradient-to-r from-spiritual-gold/15 to-sacred-red/15 border border-spiritual-gold/25 text-spiritual-gold font-ui text-[11px] tracking-widest uppercase font-semibold hover:from-spiritual-gold/25 hover:to-sacred-red/25 hover:border-spiritual-gold/50 hover:shadow-lg hover:shadow-spiritual-gold/10 transition-all duration-300 group"
          >
            <BookOpen size={15} className="inline mr-2 -mt-0.5 group-hover:scale-110 transition-transform" />
            Gita - Maha Granth
          </motion.button>
        </div>
      </div>

      {viewMode === 'discourses' ? (
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <div />

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative group flex-1 sm:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-cream/20 group-focus-within:text-sacred-red transition-colors" size={18} />
                <input
                  type="text"
                  placeholder='Search series or title...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-warm-cream/5 border border-warm-cream/10 rounded-full py-3 pl-12 pr-6 text-warm-cream font-sans text-sm focus:outline-none focus:border-sacred-red transition-all"
                />
              </div>
              <div className="flex items-center gap-3">
                <div className="flex bg-warm-cream/5 border border-warm-cream/10 p-1 rounded-full">
                  {(['topic', 'series', 'type'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => { setActiveFilter(filter); setFilterValue('All'); }}
                      className={`px-6 py-2 rounded-full font-ui text-[10px] tracking-widest uppercase transition-all ${activeFilter === filter ? 'bg-sacred-red text-warm-cream' : 'text-warm-cream/40 hover:text-warm-cream'
                        }`}
                    >
                      {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Filter Values */}
          <div className="flex flex-wrap gap-3 mb-12">
            <button
              onClick={() => setFilterValue('All')}
              className={`px-4 py-1.5 rounded-full border text-[11px] font-ui tracking-wider transition-all ${filterValue === 'All' ? 'bg-warm-cream text-neutral-900 border-warm-cream' : 'bg-transparent text-warm-cream/40 border-warm-cream/10 hover:border-warm-cream/30'
                }`}
            >ALL</button>
            {categories[activeFilter].map((val) => (
              <button
                key={val}
                onClick={() => setFilterValue(val)}
                className={`px-4 py-1.5 rounded-full border text-[11px] font-ui tracking-wider uppercase transition-all ${filterValue === val ? 'bg-sacred-red text-warm-cream border-sacred-red' : 'bg-transparent text-warm-cream/40 border-warm-cream/10 hover:border-warm-cream/30'
                  }`}
              >
                {val}
              </button>
            ))}
          </div>

          {filterValue === 'Gita' ? (
            /* ── Gita shlokas as FlowingMenu inside discourses view ── */
            <div>
              <div className="h-[70vh] min-h-[400px]">
                <FlowingMenu
                  items={paginatedGitaFilter.map(s => ({
                    text: s.context,
                    hoverText: s.transliteration.replace(/\n/g, '  •  '),
                    subtext: s.english,
                    image: courtallomTempleImage,
                    link: '#'
                  }))}
                />
              </div>
              {totalGitaFilterPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  {Array.from({ length: totalGitaFilterPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setGitaFilterPage(i)}
                      className={`w-8 h-8 rounded-full font-ui text-[11px] tracking-wider transition-all ${gitaFilterPage === i
                        ? 'bg-sacred-red text-warm-cream'
                        : 'bg-transparent text-warm-cream/40 border border-warm-cream/10 hover:border-warm-cream/30'
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* ── Regular discourses flowing menu ── */
            <div>
              <div className="h-[70vh] min-h-[400px]">
                <FlowingMenu items={activeFlowItems} />
              </div>
              {totalFlowPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  {Array.from({ length: totalFlowPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setFlowPage(i)}
                      className={`w-8 h-8 rounded-full font-ui text-[11px] tracking-wider transition-all ${flowPage === i
                        ? 'bg-sacred-red text-warm-cream'
                        : 'bg-transparent text-warm-cream/40 border border-warm-cream/10 hover:border-warm-cream/30'
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Media Player Modal */}
          {playingMedia && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-950/95 p-4 md:p-12 backdrop-blur-xl"
            >
              <div className="relative w-full max-w-6xl aspect-video bg-neutral-900 rounded-[40px] overflow-hidden shadow-2xl ring-1 ring-white/10">
                <button
                  onClick={() => setPlayingMedia(null)}
                  className="absolute top-8 right-8 z-20 w-12 h-12 bg-white/10 hover:bg-sacred-red rounded-full flex items-center justify-center text-white transition-all shadow-lg"
                >
                  <X size={24} />
                </button>

                {playingMedia.type === 'video' ? (
                  <iframe
                    src={playingMedia.url}
                    className="w-full h-full border-none"
                    title="Video player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center bg-gradient-to-br from-neutral-900 to-sacred-red/10">
                    <div className="w-32 h-32 bg-sacred-red/20 rounded-full flex items-center justify-center mb-12 animate-pulse">
                      <Volume2 size={64} className="text-sacred-red" />
                    </div>
                    <h2 className="text-4xl md:text-6xl text-warm-cream font-serif mb-4">{playingMedia.title}</h2>
                    <p className="text-sacred-red font-ui text-sm tracking-widest uppercase mb-12">{playingMedia.series}</p>

                    {/* Mock Audio Player Controls */}
                    <div className="w-full max-w-2xl bg-white/5 p-8 rounded-3xl border border-white/10">
                      <div className="h-1 bg-white/10 rounded-full mb-8 relative">
                        <div className="absolute left-0 top-0 h-full w-1/3 bg-sacred-red rounded-full" />
                        <div className="absolute left-1/3 top-1/2 -translate-y-1/2 w-4 h-4 bg-warm-cream rounded-full shadow-lg" />
                      </div>
                      <div className="flex items-center justify-center gap-12 text-warm-cream">
                        <button className="opacity-40 hover:opacity-100 transition-opacity"><ChevronLeft size={32} /></button>
                        <button className="w-20 h-20 bg-warm-cream rounded-full flex items-center justify-center text-neutral-900 transform hover:scale-110 transition-all shadow-xl">
                          <Play fill="currentColor" size={32} className="ml-1" />
                        </button>
                        <button className="opacity-40 hover:opacity-100 transition-opacity"><ChevronRight size={32} /></button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key="shlokas"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedShlokas.map((shloka) => {
                  const isExpanded = expandedShloka === shloka.id;
                  const transliterationLines = shloka.transliteration.split('\n');
                  return (
                    <motion.div
                      key={shloka.id}
                      layout
                      onClick={() => setExpandedShloka(isExpanded ? null : shloka.id)}
                      className="group cursor-pointer bg-warm-cream/5 border border-warm-cream/10 rounded-2xl p-6 hover:border-sacred-red/30 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <span className="font-ui text-[10px] tracking-widest uppercase text-sacred-red font-semibold">
                          Chapter {shloka.chapter}, Verse {shloka.verse}
                        </span>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ChevronRight size={16} className="text-warm-cream/20 group-hover:text-warm-cream/50 transition-colors" />
                        </motion.div>
                      </div>

                      <h3 className="font-serif text-warm-cream/90 text-base leading-snug mb-3">
                        {shloka.context}
                      </h3>

                      <div className="font-serif text-warm-cream leading-relaxed text-lg italic">
                        {transliterationLines.map((line, i) => (
                          <span key={i}>
                            {line}
                            {i < transliterationLines.length - 1 && <br />}
                          </span>
                        ))}
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pt-4 mt-4 border-t border-warm-cream/10">
                              <span className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/30 mb-1 block">Meaning</span>
                              <p className="font-sans text-warm-cream/80 text-sm leading-relaxed mt-1">
                                {shloka.english}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
          {totalShlokaPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8 pb-4">
              {Array.from({ length: totalShlokaPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setShlokaPage(i)}
                  className={`w-8 h-8 rounded-full font-ui text-[11px] tracking-wider transition-all ${shlokaPage === i
                    ? 'bg-sacred-red text-warm-cream'
                    : 'bg-transparent text-warm-cream/40 border border-warm-cream/10 hover:border-warm-cream/30'
                    }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {/* Gita Magazine Overlay */}
      <AnimatePresence>
        {showGitaMagazine && (
          <GitaMagazine onClose={() => setShowGitaMagazine(false)} />
        )}
      </AnimatePresence>
    </section>
  );
};

const InteractiveDarshan = () => {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const sectionRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <section id="darshan"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative py-16 md:py-24 min-h-[100svh] bg-black overflow-hidden cursor-crosshair group/darshan"
    >
      {/* Background Image Layer */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center origin-center transition-transform duration-700 group-hover/darshan:scale-105"
        style={{
          backgroundImage: `url("${courtallomTempleImage}")`,
          WebkitMaskImage: `radial-gradient(circle 385px at ${mousePos.x}% ${mousePos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0) 100%)`,
          maskImage: `radial-gradient(circle 385px at ${mousePos.x}% ${mousePos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0) 100%)`
        }}
      />

      {/* Ambient Vignette */}
      <div className="absolute inset-0 z-10 bg-black/40 pointer-events-none" />

      {/* Interactive Overlay Text */}
      <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="space-y-4"
        >
          <span className="font-ui text-[10px] tracking-[0.6em] uppercase text-sacred-red font-bold block mb-4"> Inner Sanctum</span>
          <h2 className="text-4xl md:text-6xl lg:text-8xl text-warm-cream font-serif italic font-light drop-shadow-[0_0_15px_rgba(253,251,247,0.3)]"> Seek the Light Within</h2>
          <p className="text-warm-cream/30 font-ui text-[10px] tracking-widest uppercase mt-8 animate-pulse"> Move your light across the darkness</p>
        </motion.div>
      </div>

      {/* Decorative Corners */}
      <div className="absolute top-12 left-12 w-24 h-24 border-t border-l border-white/5 pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-24 h-24 border-b border-r border-white/5 pointer-events-none" />
    </section>
  );
};

const InteractiveDarshan2 = () => {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const sectionRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <section id="darshan2"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative py-16 md:py-24 min-h-[100svh] bg-black overflow-hidden cursor-crosshair group/darshan2"
    >
      {/* Background Image Layer — desktop */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center origin-center transition-transform duration-700 group-hover/darshan2:scale-105 hidden sm:block"
        style={{
          backgroundImage: `url("${darshanBg2}")`,
          WebkitMaskImage: `radial-gradient(circle 385px at ${mousePos.x}% ${mousePos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0) 100%)`,
          maskImage: `radial-gradient(circle 385px at ${mousePos.x}% ${mousePos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0) 100%)`
        }}
      />
      {/* Background Image Layer — mobile */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center origin-center transition-transform duration-700 block sm:hidden"
        style={{
          backgroundImage: `url("${darshanBg2Mobile}")`,
          WebkitMaskImage: `radial-gradient(circle 385px at ${mousePos.x}% ${mousePos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0) 100%)`,
          maskImage: `radial-gradient(circle 385px at ${mousePos.x}% ${mousePos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0) 100%)`
        }}
      />

      {/* Ambient Vignette */}
      <div className="absolute inset-0 z-10 bg-black/40 pointer-events-none" />

      {/* Interactive Overlay Text */}
      <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="space-y-4"
        >
          <span className="font-ui text-[10px] tracking-[0.6em] uppercase text-sacred-red font-bold block mb-4"> Sacred Presence</span>
          <h2 className="text-2xl md:text-2xl lg:text-2xl text-warm-cream font-serif italic font-light drop-shadow-[0_0_15px_rgba(253,251,247,0.3)]"> Feel the Divine</h2>
          <p className="text-warm-cream/30 font-ui text-[10px] tracking-widest uppercase mt-8 animate-pulse"> Move your light across the darkness</p>
        </motion.div>
      </div>

      {/* Decorative Corners */}
      <div className="absolute top-12 left-12 w-24 h-24 border-t border-l border-white/5 pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-24 h-24 border-b border-r border-white/5 pointer-events-none" />
    </section>
  );
};

const SwamijiPortrait = () => {
  const [hovered, setHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: -((e.clientY - rect.top) / rect.height - 0.5),
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative aspect-square max-w-[500px] mx-auto"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setMousePos({ x: 0, y: 0 }); }}
      onMouseMove={handleMouseMove}
    >
      {/* Rings layer ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â radial mask fades rectangular canvas edges to transparent */}
      <div
        className="absolute inset-[-32%] z-0 pointer-events-none"
        style={{
          mixBlendMode: 'screen',
          maskImage: 'radial-gradient(ellipse 60% 60% at center, black 35%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at center, black 35%, transparent 78%)',
        }}
      >
        <MagicRings
          color="#F59E0B"
          colorTwo="#FDE68A"
          ringCount={4}
          speed={1.2}
          attenuation={5}
          lineThickness={3.5}
          baseRadius={0.30}
          radiusStep={0.10}
          scaleRate={0.10}
          opacity={1}
          noiseAmount={0.04}
          ringGap={1.4}
          fadeIn={0.6}
          fadeOut={0.45}
          followMouse={true}
          mouseInfluence={0.15}
          hoverScale={1.3}
          parallax={0.05}
          externalHovered={hovered}
          externalMousePos={mousePos}
        />
      </div>
      {/* Portrait on top */}
      <div className="relative z-10 w-full h-full">
        <TiltedCard
          imageSrc={peethadhipathiImage}
          altText="Sri Siddheswarananda Bharathi Swamy"
          captionText="Sri Siddheswarananda Bharathi Swamy"
          containerHeight="100%"
          containerWidth="100%"
          imageHeight="100%"
          imageWidth="100%"
          rotateAmplitude={12}
          scaleOnHover={1.05}
          showTooltip={true}
          displayOverlayContent={true}
          overlayContent={
            <div className="absolute inset-0 rounded-full border border-warm-cream/10 z-10 pointer-events-none" />
          }
        />
      </div>
    </div>
  );
};

// ── Deity card ────────────────────────────────────────────────────────────────
const DeityCard = ({
  deity, onBook, onSchedule,
}: {
  deity: typeof DEITIES[0];
  onBook: (d: typeof DEITIES[0]) => void;
  onSchedule: (d: typeof DEITIES[0]) => void;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col group"
    >
      {/* Image / gradient area */}
      <div className="relative h-64 flex items-end overflow-hidden" style={{ background: deity.grad }}>
        <div className="absolute inset-0 opacity-[0.1]" style={{
          backgroundImage: 'radial-gradient(circle, #fff 1.5px, transparent 1.5px)',
          backgroundSize: '20px 20px'
        }} />
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <motion.img
            src={deity.image}
            alt={deity.name}
            loading="lazy"
            className="h-full w-full object-cover object-top drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] z-10"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
        </div>
        <span className="absolute top-4 right-5 text-white/10 font-serif text-7xl select-none leading-none z-0">ॐ</span>
        {/* Action buttons */}
        <div className="absolute inset-x-0 bottom-0 z-20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/60 to-transparent p-4 flex gap-3">
          {ONLINE_SERVICES && <button
            onClick={() => onSchedule(deity)}
            className="flex-1 text-center bg-spiritual-gold text-neutral-900 font-ui text-[10px] tracking-widest uppercase font-bold py-2 rounded-lg hover:bg-white transition-colors"
          > View Schedule</button>}
          <button
            onClick={() => onBook(deity)}
            className="flex-1 text-center border border-white text-white font-ui text-[10px] tracking-widest uppercase font-bold py-2 rounded-lg hover:bg-white hover:text-neutral-900 transition-colors"
          >{ONLINE_SERVICES ? 'Book Seva' : 'Book via Office'}</button>
        </div>
      </div>

      {/* Text body */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif text-xl text-sacred-red font-semibold mb-2 leading-snug">{deity.name}</h3>
        <p className="text-neutral-600 text-sm leading-relaxed flex-1 line-clamp-3">{deity.description}</p>
        {deity.sevas.length > 0 && (
          <div className="mt-4">
            <p className="font-ui text-[9px] tracking-widest uppercase text-sacred-red/60 font-semibold mb-2">Sevas</p>
            <div className="flex flex-wrap gap-1.5">
              {deity.sevas.map(s => (
                <span key={s} className="bg-sacred-red/5 text-sacred-red font-ui text-[9px] tracking-wide px-2.5 py-0.5 rounded-full border border-sacred-red/10">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="mt-4 flex gap-2">
          {ONLINE_SERVICES && <button onClick={() => onSchedule(deity)}
            className="flex-1 py-2 rounded-xl bg-sacred-red/5 text-sacred-red font-ui text-[9px] tracking-widest uppercase font-bold border border-sacred-red/15 hover:bg-sacred-red hover:text-white transition-all">Schedule</button>}
          <button onClick={() => onBook(deity)}
            className="flex-1 py-2 rounded-xl bg-neutral-900 text-white font-ui text-[9px] tracking-widest uppercase font-bold hover:bg-sacred-red transition-all">{ONLINE_SERVICES ? 'Book Seva' : 'Book via Office'}</button>
        </div>
      </div>
    </motion.div>
  );
};

// ── Deities Section ────────────────────────────────────────────────────────────
const DeitiesSection = ({ onBook, onSchedule }: {
  onBook: (d: typeof DEITIES[0]) => void;
  onSchedule: (d: typeof DEITIES[0]) => void;
}) => {
  const [liveSchedule, setLiveSchedule] = useState<{ time: string; name: string; description: string }[]>([]);

  useEffect(() => {
    if (!ONLINE_SERVICES) return; // timings come from the built-in schedule
    const today = new Date().getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    (async () => {
      const { data } = await supabase
        .from('ref_slots')
        .select('time, name')
        .filter('available_days', 'cs', `{${today}}`)
        .eq('is_active', true)
        .order('sort_order');
      if (data && data.length > 0) {
        setLiveSchedule(
          (data as { time: string; name: string }[]).map(s => ({
            time: s.time,
            name: s.name,
            description: '',
          }))
        );
      }
    })();
  }, []);

  const displaySchedule = liveSchedule.length > 0 ? liveSchedule : DAILY_SEVA_SCHEDULE;
  return (
    <section id="deities" className="bg-warm-cream py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading subtitle='Sacred Worship' title='Deities & Nithya Seva' centered />
        <p className="text-center text-neutral-500 text-base max-w-2xl mx-auto -mt-6 mb-14 leading-relaxed"> Experience divine darshan of our sacred deities, each with their unique spiritual significance and daily worship rituals preserved for generations.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {DEITIES.map(d => <DeityCard key={d.id} deity={d} onBook={onBook} onSchedule={onSchedule} />)}
        </div>

        {/* Daily Seva Schedule */}
        <div className="mt-20">
          <SectionHeading subtitle='Temple Timings' title='Daily Seva Schedule' centered />
          <div className="relative max-w-3xl mx-auto mt-10">
            {/* vertical line */}
            <div className="absolute left-1/2 -translate-x-px top-0 bottom-0 w-px bg-sacred-red/20" />
            <div className="space-y-8">
              {displaySchedule.map((seva, i) => (
                <motion.div
                  key={seva.name}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -24 : 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.5, delay: i * 0.07 }}
                  className={`flex items-center gap-6 ${i % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                >
                  <div className={`flex-1 ${i % 2 === 0 ? 'text-right' : 'text-left'}`}>
                    <p className="font-ui text-[10px] tracking-widest uppercase text-sacred-red/70 font-semibold mb-0.5">{seva.time}</p>
                    <h4 className="font-serif text-xl text-neutral-900">{seva.name}</h4>
                    <p className="text-neutral-500 text-sm">{seva.description}</p>
                  </div>
                  <div className="w-3 h-3 rounded-full bg-sacred-red ring-4 ring-sacred-red/20 z-10 flex-shrink-0" />
                  <div className="flex-1" />
                </motion.div>
              ))}
            </div>
          </div>
          <p className="text-center text-neutral-400 text-xs mt-10 max-w-xl mx-auto"> Schedules are indicative and may vary on festival days. Please check Events for the latest timings and special celebrations.</p>
        </div>
      </div>
    </section>
  );
};

// ── Timeline Section ───────────────────────────────────────────────────────────
const TimelineSection = () => {
  const timelineEvents = [
    {
      year: '1868',
      title: 'Birth of Sri Mounaswamy',
      description: 'Born in Nunnevari Palem, Prakasam District, Andhra Pradesh as Pichayya',
      image: mounaSwamiPortrait
    },
    {
      year: '1894',
      title: 'Renunciation',
      description: 'Left worldly life after deep contemplation on Brahman and Arishadvargas',
      image: swamiMeditation
    },
    {
      year: '1894-1906',
      title: 'Himalayan Journey',
      description: 'Penance in Himalayas, service to Venkatachala Yogi, Sanyasa Deeksha from Achyutananda Saraswati Swami',
      image: himalaya
    },
    {
      year: '1906',
      title: 'Tiruvannamalai',
      description: 'Penance in Pathalalinga caves, association with Ramana Maharshi',
      image: pathalingaCaves
    },
    {
      year: '1916',
      title: 'Peetham Establishment',
      description: 'Founded Sri Dattatreya Matam, installed Sri Dandayudhapani with miraculous events',
      image: dandayudhapaniImage
    },
    {
      year: '1916',
      title: 'Main Deity Installation',
      description: 'Installed Sri Raja Rajeswari Devi and Sri Kameswara Swamy as principal deities',
      image: deitiesShrines
    },
    {
      year: '1936',
      title: 'Peetham Reorganization',
      description: 'Reorganized as Sri Siddheswari Peetham following Shankara Sampradaya',
      image: courtallomTempleImage
    },
    {
      year: '1938',
      title: 'Naadi Ganapathi Miracle',
      description: 'Installed Naadi Ganapathi idol with natural pulse-like sound',
      image: naadiGanapathi
    },
    {
      year: '1943',
      title: 'Mahasamadhi',
      description: 'Sri Mounaswamy attained Mahasamadhi on December 28, 1943',
      image: mounaSwamiImage
    },
    {
      year: '1951',
      title: 'Samadhi Lingam',
      description: 'Neelakanteswara Lingam established on Sri Mounaswamy\'s Samadhi',
      image: mounasamadhiImage
    },
  ];

  return (
    <section id="timeline" className="bg-neutral-950 py-16 md:py-24 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading subtitle='Historical Journey' title='Timeline of Sri Siddheswari Peetham' centered dark />
        <p className="text-center text-warm-cream/50 text-base max-w-2xl mx-auto -mt-6 mb-14 leading-relaxed"> From the birth of Sri Mounaswamy to the establishment of a living spiritual sanctuary, witness the divine unfoldment of our sacred lineage.</p>

        <div className="relative max-w-4xl mx-auto">
          {/* Vertical line */}
          <div className="absolute left-1/2 -translate-x-px top-0 bottom-0 w-px bg-sacred-red/20" />

          <div className="space-y-12">
            {timelineEvents.map((event, i) => (
              <motion.div
                key={event.year}
                initial={{ opacity: 0, x: i % 2 === 0 ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`flex items-center gap-8 ${i % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
              >
                <div className={`flex-1 ${i % 2 === 0 ? 'text-right' : 'text-left'}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-sacred-red/30 flex-shrink-0">
                      <img
                        src={event.image}
                        alt={event.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className={`${i % 2 === 0 ? 'text-right' : 'text-left'}`}>
                      <p className="font-ui text-xs tracking-widest uppercase text-sacred-red font-semibold">{event.year}</p>
                      <h4 className="font-serif text-lg text-warm-cream">{event.title}</h4>
                    </div>
                  </div>
                  <p className="text-warm-cream/60 text-sm leading-relaxed">{event.description}</p>
                </div>
                <div className="w-4 h-4 rounded-full bg-sacred-red ring-4 ring-sacred-red/20 z-10 flex-shrink-0" />
                <div className="flex-1" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ── Booking Status Widget (Homepage) ────────────────────────────────────────────
interface BookingStatusWidgetProps {
  onViewAll: () => void;
}

const BookingStatusWidget = ({ onViewAll }: BookingStatusWidgetProps) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<'idle' | 'found' | 'notfound' | 'error'>('idle');
  const [bookingCount, setBookingCount] = useState(0);
  const [latestBooking, setLatestBooking] = useState<{
    id: string;
    date: string;
    total: number;
    sevas: string[];
  } | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) return;
    const normalized = digits.length > 10 ? digits.slice(-10) : digits;

    setLoading(true);
    setResult('idle');
    try {
      const { data, error } = await supabase
        .from('seva_bookings')
        .select('id, seva_date, total, booking_deity_sevas(deity_name, seva_name)')
        .eq('devotee_phone', normalized)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;

      if (!data || data.length === 0) {
        setResult('notfound');
        setBookingCount(0);
        setLatestBooking(null);
      } else {
        setResult('found');
        setBookingCount(data.length);
        const latest = data[0];
        setLatestBooking({
          id: latest.id,
          date: latest.seva_date,
          total: latest.total,
          sevas: (latest.booking_deity_sevas || []).map((ds: any) => ds.seva_name),
        });
      }
    } catch {
      setResult('error');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPhone('');
    setResult('idle');
    setLatestBooking(null);
    setBookingCount(0);
  };

  return (
    <section className="bg-neutral-950 py-16 md:py-20 border-t border-white/5">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10"
        >
          <p className="font-ui text-[9px] tracking-[0.3em] uppercase text-spiritual-gold/50 mb-2">Quick Access</p>
          <h2 className="text-3xl md:text-4xl font-serif text-warm-cream mb-3">Check Your Booking</h2>
          <p className="text-warm-cream/40 font-ui text-sm max-w-lg mx-auto">
            Enter your phone number to quickly view your seva booking status
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-md mx-auto"
        >
          {result === 'idle' && (
            <form onSubmit={handleCheck} className="space-y-4">
              <div className="relative">
                <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-cream/25" />
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-11 pr-4 py-4 rounded-2xl text-sm text-warm-cream/80 outline-none transition-all placeholder-warm-cream/20 font-ui"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,175,55,0.15)', caretColor: '#D4AF37' }}
                  maxLength={15}
                />
              </div>
              <button
                type="submit"
                disabled={loading || phone.replace(/\D/g, '').length < 10}
                className="w-full py-4 rounded-2xl font-ui text-[11px] tracking-widest uppercase font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg,#A02D23,#7a2018)', border: '1px solid rgba(212,175,55,0.2)', boxShadow: '0 4px 20px rgba(160,45,35,0.3)' }}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Ticket size={16} />}
                {loading ? 'Checking...' : 'Check Status'}
              </button>
            </form>
          )}

          {result === 'found' && latestBooking && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(16,185,129,0.2)' }}
            >
              <div className="px-5 py-4 flex items-center gap-3" style={{ background: 'rgba(16,185,129,0.08)', borderBottom: '1px solid rgba(16,185,129,0.1)' }}>
                <CheckCircle2 size={20} className="text-emerald-400" />
                <div>
                  <p className="text-emerald-400 font-ui text-[11px] font-bold tracking-wider">
                    {bookingCount} Booking{bookingCount > 1 ? 's' : ''} Found
                  </p>
                  <p className="text-warm-cream/40 font-ui text-[9px]">Showing latest booking</p>
                </div>
              </div>
              <div className="px-5 py-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-spiritual-gold font-ui text-[11px] font-bold">{latestBooking.id}</span>
                  <span className="text-spiritual-gold font-bold">₹{latestBooking.total.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-warm-cream/50 text-xs flex items-center gap-1.5">
                  <CalendarIcon size={12} className="text-spiritual-gold/40" />
                  {latestBooking.date}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {latestBooking.sevas.map((seva, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full font-ui text-[8px] uppercase tracking-wider"
                      style={{ background: 'rgba(160,45,35,0.15)', color: 'rgba(253,251,247,0.55)', border: '1px solid rgba(160,45,35,0.2)' }}>
                      {seva}
                    </span>
                  ))}
                </div>
              </div>
              <div className="px-5 py-3 flex gap-3" style={{ borderTop: '1px solid rgba(212,175,55,0.08)' }}>
                <button
                  onClick={onViewAll}
                  className="flex-1 py-2.5 rounded-xl font-ui text-[9px] tracking-widest uppercase font-bold text-white transition-all"
                  style={{ background: 'linear-gradient(135deg,#A02D23,#7a2018)' }}
                >
                  View All & Download
                </button>
                <button
                  onClick={reset}
                  className="px-4 py-2.5 rounded-xl font-ui text-[9px] tracking-widest uppercase text-warm-cream/40 hover:text-warm-cream/70 transition-colors"
                  style={{ border: '1px solid rgba(212,175,55,0.1)' }}
                >
                  Reset
                </button>
              </div>
            </motion.div>
          )}

          {result === 'notfound' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl p-6 text-center"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <AlertCircle size={32} className="text-red-400/60 mx-auto mb-3" />
              <p className="text-red-400/70 font-ui text-[11px] tracking-wider mb-1">No bookings found</p>
              <p className="text-warm-cream/25 font-ui text-[9px] mb-4">Make sure you used the same number during booking</p>
              <button
                onClick={reset}
                className="px-6 py-2.5 rounded-xl font-ui text-[9px] tracking-widest uppercase text-warm-cream/50 hover:text-warm-cream/80 transition-colors"
                style={{ border: '1px solid rgba(212,175,55,0.15)' }}
              >
                Try Again
              </button>
            </motion.div>
          )}

          {result === 'error' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl p-6 text-center"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <AlertCircle size={32} className="text-red-400/60 mx-auto mb-3" />
              <p className="text-red-400/70 font-ui text-[11px] tracking-wider mb-4">Something went wrong. Please try again.</p>
              <button
                onClick={reset}
                className="px-6 py-2.5 rounded-xl font-ui text-[9px] tracking-widest uppercase text-warm-cream/50 hover:text-warm-cream/80 transition-colors"
                style={{ border: '1px solid rgba(212,175,55,0.15)' }}
              >
                Try Again
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

// ── Miracles Section ───────────────────────────────────────────────────────────
const MiraclesSection = () => {
  const omIcon = <span className="text-white text-2xl font-bold" style={{ fontFamily: 'serif', letterSpacing: '-1px' }}>ॐ</span>;

  const miracles = [
    {
      title: 'Naadi Ganapathi',
      description: 'In 1938, Sri Mounaswamy installed the idol of Sri Ganapathi. After the rituals concluded, devotees observed a pulse-like sound emanating from the idol. Scientists and local authorities inspected and confirmed the phenomenon, declaring that the sound was naturally occurring.',
      icon: omIcon,
      image: naadiGanapathi
    },
    {
      title: 'Divine Manifestation of Money',
      description: 'Sri Mounaswamy sustained his physical body with temple prasadam. The money required for purchasing prasadam was manifested by simply shaking his hands, demonstrating his complete surrender to divine will.',
      icon: omIcon,
      image: mounaSwamiTapasImg
    },
    {
      title: 'Locked Temple Samadhi',
      description: 'Mounaswamy frequently immersed in deep Samadhi. Unwilling to disturb him, temple authorities used to lock the doors from outside. Even if the doors were locked, Mounaswamy would still enter and exit, astounding devotees.',
      icon: omIcon,
      image: siddheswaranandaBharatiImg
    },
    {
      title: 'Divine Light During Installation',
      description: 'During the installation of Sri Dandayudhapani in 1916, Sri Mounaswamy miraculously created nine gems with his bare hands. A divine ray of light emanated from the idol and remained for a long time, blessing all devotees.',
      icon: omIcon,
      image: sriRajaRajeswariImg
    }
  ];

  return (
    <section id="miracles" className="bg-warm-cream py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading subtitle='Divine Experiences' title='Miracles & Spiritual Phenomena' centered />
        <p className="text-center text-neutral-500 text-base max-w-2xl mx-auto -mt-6 mb-14 leading-relaxed"> Witness the divine manifestations and miraculous events that have graced Sri Siddheswari Peetham through the grace of Sri Mounaswamy and our sacred deities.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {miracles.map((miracle, i) => (
            <motion.div
              key={miracle.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="aspect-video bg-neutral-100 relative overflow-hidden">
                <img
                  src={miracle.image}
                  alt={miracle.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 left-4 w-12 h-12 bg-sacred-red rounded-full flex items-center justify-center text-2xl">
                  {miracle.icon}
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl text-neutral-900 mb-3">{miracle.title}</h3>
                <p className="text-neutral-600 text-sm leading-relaxed">{miracle.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ── Homam Section ──────────────────────────────────────────────────────────────
const HomamSection = () => {
  const [form, setForm] = useState({ type: '', date: '', name: '', gotra: '', nakshatra: '', sankalpa: '' });
  const [submitted, setSubmitted] = useState(false);
  const [procedureOpen, setProcedureOpen] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="homam" className="bg-neutral-950 py-16 md:py-24 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading subtitle='Vedic Fire Ritual' title='Homam' centered dark />
        <p className="text-center text-warm-cream/50 text-base max-w-2xl mx-auto -mt-6 mb-14 leading-relaxed"> Homam (Havan) is a sacred Vedic fire ritual performed for purification, protection, and fulfillment of noble intentions.</p>

        {/* Procedure accordion */}
        <div className="max-w-3xl mx-auto mb-14">
          <button
            onClick={() => setProcedureOpen(o => !o)}
            className="w-full flex items-center justify-between px-6 py-4 bg-white/5 hover:bg-white/8 border border-white/10 rounded-xl text-warm-cream font-ui text-xs tracking-widest uppercase font-semibold transition-colors"
          >
            <span>Standard Homa Procedure (Overview)</span>
            <ChevronRight size={16} className={`transition-transform duration-300 ${procedureOpen ? 'rotate-90' : ''}`} />
          </button>
          {procedureOpen && (
            <motion.ol
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-3 bg-white/5 border border-white/10 rounded-xl px-6 py-5 space-y-3 list-decimal list-inside"
            >
              {HOMAM_PROCEDURE_STEPS.map((step, i) => (
                <li key={i} className="text-warm-cream/60 text-sm leading-relaxed">
                  {step}
                </li>
              ))}
              <li className="pt-2">
                <a href="#" className="text-spiritual-gold font-ui text-xs tracking-widest uppercase underline underline-offset-4"> Download: Homa Procedure (PDF)</a>
              </li>
            </motion.ol>
          )}
        </div>

        {/* Two column: Homam types + Booking form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-6xl mx-auto">
          {/* Left: Homam type cards */}
          <div>
            <h3 className="font-serif text-3xl text-warm-cream mb-8">Available Homams</h3>
            <div className="space-y-6">
              {HOMAM_TYPES.map(h => (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="bg-white/5 border border-white/10 rounded-2xl p-7 hover:border-sacred-red/30 hover:bg-white/8 transition-all group"
                >
                  <div className="flex items-start gap-5">
                    <div className="text-4xl flex-shrink-0 mt-1">{h.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-serif text-2xl text-warm-cream mb-2 group-hover:text-spiritual-gold transition-colors">{h.name}</h4>
                      <p className="text-warm-cream/50 text-sm leading-relaxed mb-5">{h.description}</p>
                      {ONLINE_SERVICES && <button
                        onClick={() => setForm(f => ({ ...f, type: h.id }))}
                        className="font-ui text-[10px] tracking-widest uppercase font-semibold text-sacred-red border border-sacred-red/40 px-4 py-2 rounded-lg hover:bg-sacred-red hover:text-white transition-all"
                      > Book Seva</button>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: Booking form */}
          <div>
            <h3 className="font-serif text-3xl text-warm-cream mb-8">Offer a Homam</h3>
            {!ONLINE_SERVICES ? (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-7">
                <p className="text-warm-cream/75 leading-relaxed mb-6">Homams are arranged through the temple office. Please call or email us with the homam, your preferred date, and the devotee's name, gotra and nakshatra.</p>
                <OfficeContactLinks subject="Homam enquiry" />
              </div>
            ) : submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 px-6 bg-white/5 border border-spiritual-gold/30 rounded-2xl"
              >
                <div className="text-4xl mb-4">🙏</div>
                <h4 className="font-serif text-2xl text-spiritual-gold mb-3">Request Received</h4>
                <p className="text-warm-cream/50 text-sm">Our team will contact you to confirm the schedule. May the divine blessings be upon you.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-7 space-y-5 sticky top-24">
                <div>
                  <label className="block font-ui text-[10px] tracking-widest uppercase text-warm-cream/50 mb-2">Homam</label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-warm-cream text-sm focus:outline-none focus:border-sacred-red/60 transition-colors"
                  >
                    <option value="" disabled>Select a Homam</option>
                    {HOMAM_TYPES.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-ui text-[10px] tracking-widest uppercase text-warm-cream/50 mb-2">Preferred Date</label>
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-warm-cream text-sm focus:outline-none focus:border-sacred-red/60 transition-colors"
                  />
                </div>
                {[
                  { name: 'name', label: 'Devotee Name', placeholder: 'Your full name' },
                  { name: 'gotra', label: 'Gotra', placeholder: 'Your gotra' },
                  { name: 'nakshatra', label: 'Nakshatra', placeholder: 'Your birth star' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="block font-ui text-[10px] tracking-widest uppercase text-warm-cream/50 mb-2">{f.label}</label>
                    <input
                      type="text"
                      name={f.name}
                      value={(form as Record<string, string>)[f.name]}
                      onChange={handleChange}
                      placeholder={f.placeholder}
                      className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-warm-cream text-sm placeholder-white/20 focus:outline-none focus:border-sacred-red/60 transition-colors"
                    />
                  </div>
                ))}
                <div>
                  <label className="block font-ui text-[10px] tracking-widest uppercase text-warm-cream/50 mb-2">Sankalpa / Notes</label>
                  <textarea
                    name="sankalpa"
                    value={form.sankalpa}
                    onChange={handleChange}
                    rows={3}
                    placeholder='Your intention or prayer...'
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-warm-cream text-sm placeholder-white/20 focus:outline-none focus:border-sacred-red/60 transition-colors resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-sacred-red text-white font-ui text-xs tracking-widest uppercase font-semibold py-3.5 rounded-xl hover:bg-neutral-900 transition-all active:scale-[0.98]"
                > Submit Request</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const GuruHorizontalTimeline = ({
  gurus,
  activeIndex,
  onSelect,
}: {
  gurus: typeof GURU_LINEAGE;
  activeIndex: number;
  onSelect?: (index: number) => void;
}) => {
  const lineProgress = gurus.length > 1 ? activeIndex / (gurus.length - 1) : 0;
  return (
    <div className="relative mb-2 select-none">
      {/* Track - z-0 to stay behind */}
      <div className="absolute top-[22px] md:top-[28px] left-[4%] right-[4%] h-px bg-[#2d1a0a]/10 z-0" />
      {/* Fill - z-0 to stay behind */}
      <div
        className="absolute top-[22px] md:top-[28px] left-[4%] h-px bg-sacred-red transition-all duration-700 ease-out z-0"
        style={{ width: `${lineProgress * 92}%` }}
      />
      <div className="relative flex justify-between px-[4%] z-10">
        {gurus.map((guru, i) => {
          const past = i < activeIndex;
          const current = i === activeIndex;
          return (
            <div
              key={i}
              className="flex flex-col items-center gap-1 cursor-pointer"
              role="button"
              tabIndex={0}
              onClick={() => onSelect?.(i)}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect?.(i); } }}
            >
              <motion.div
                animate={{ scale: current ? 1.08 : 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                className={`w-9 h-9 md:w-[44px] md:h-[44px] rounded-full overflow-hidden border-2 shadow-sm transition-all duration-500 bg-warm-cream ${current
                  ? 'border-sacred-red shadow-sacred-red/20'
                  : past
                    ? 'border-sacred-red/30'
                    : 'border-[#2d1a0a]/10'
                  }`}
              >
                <img
                  src={guru.image}
                  alt={guru.name}
                  loading="lazy"
                  className={`w-full h-full object-cover transition-all duration-500 ${past || current ? '' : 'grayscale opacity-30'
                    }`}
                />
              </motion.div>
              <span
                className={`font-ui text-[8px] md:text-[10px] tracking-[0.1em] uppercase text-center leading-tight transition-colors duration-400 ${past || current ? 'text-sacred-red font-bold' : 'text-[#2d1a0a]/30'
                  }`}
              >
                {guru.year}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PATH_PAGE_MAP: Record<string, 'home' | 'donate' | 'swami' | 'about' | 'visit' | 'contact' | 'activities' | 'publications' | 'spiritual-updates' | 'booking-status' | 'admin' | 'trideva' | 'peetha-paalithas' | 'gallery'> = {
  '/': 'home',
  '/about': 'about',
  '/donate': 'donate',
  '/visit': 'visit',
  '/contact': 'contact',
  '/swami': 'swami',
  '/activities': 'activities',
  '/publications': 'publications',
  '/spiritual-updates': 'spiritual-updates',
  '/bookings': 'booking-status',
  '/admin': ONLINE_SERVICES ? 'admin' : 'home',
  '/trideva': 'trideva',
  '/peetha-paalithas': 'peetha-paalithas',
  '/gallery': 'gallery',
};

export default function App() {
  const [isMuted, setIsMuted] = useState(true);
  const [currentTrack, setCurrentTrack] = useState(AUDIO_TRACKS[0].id);
  const [trackMenuOpen, setTrackMenuOpen] = useState(false);

  const getPageFromPath = () => {
    const p = window.location.pathname;
    if (p.startsWith('/swami/')) return 'swami' as const;
    if (p.startsWith('/gallery/')) return 'gallery' as const;
    return PATH_PAGE_MAP[p] || 'home';
  };

  const getSwamiIndexFromPath = () => swamiIndexFromPath(window.location.pathname);

  const getGallerySlugFromPath = () => {
    const match = window.location.pathname.match(/^\/gallery\/([\w-]+)\/?$/);
    return match ? match[1] : null;
  };

  const [page, setPage] = useState<'home' | 'donate' | 'swami' | 'about' | 'visit' | 'contact' | 'activities' | 'publications' | 'spiritual-updates' | 'booking-status' | 'admin' | 'trideva' | 'peetha-paalithas' | 'gallery'>(() => {
    if (typeof window === 'undefined') return 'home';
    return getPageFromPath();
  });

  const [heroStyle, setHeroStyle] = useState<'primary' | 'secondary'>('secondary');
  // Hero layout chosen at /admin: v1 = centred with a dark overlay, v2 = side by side, v3 = carousel.
  // The last known choice is remembered so returning visitors do not see it change while loading.
  const [hero, setHero] = useState<{ heroStyle: HeroLayout; heroSlides: HeroSlide[] | null }>(() => {
    try {
      const h = JSON.parse(localStorage.getItem('hero-settings') ?? '');
      if (['v1', 'v2', 'v3'].includes(h?.heroStyle)) return h;
    } catch { /* nothing saved, or storage blocked */ }
    return { heroStyle: 'v1', heroSlides: null };
  });
  useEffect(() => {
    fetch('/api/settings').then(r => r.ok ? r.json() : null).then(h => {
      if (!['v1', 'v2', 'v3'].includes(h?.heroStyle)) return;
      setHero(h);
      try { localStorage.setItem('hero-settings', JSON.stringify(h)); } catch { /* storage blocked */ }
    }).catch(() => { /* keep the default layout */ });
  }, []);
  const heroLayout = hero.heroStyle;
  const heroCentred = heroLayout === 'v1';

  // ── Admin auth state ──────────────────────────────────────────────────────────
  const [adminAuthState, setAdminAuthState] = useState<'login' | 'dashboard'>('login');
  const [adminProfile, setAdminProfile] = useState<{ id: string; user_id: string; name: string; email: string; user_role: string } | null>(null);

  const checkAdminProfile = React.useCallback(async (userId: string) => {
    const { data } = await supabase.from('admin_profiles').select('*').eq('user_id', userId).single();
    if (data) { setAdminProfile(data); setAdminAuthState('dashboard'); }
    else { await supabase.auth.signOut(); setAdminAuthState('login'); }
  }, []);

  useEffect(() => {
    if (page !== 'admin') return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) checkAdminProfile(session.user.id);
      else setAdminAuthState('login');
    });
  }, [page, checkAdminProfile]);

  const handleAdminLogout = async () => {
    await supabase.auth.signOut();
    setAdminAuthState('login');
    setAdminProfile(null);
  };
  const [selectedSwamiIndex, setSelectedSwamiIndex] = useState(() => {
    if (typeof window === 'undefined') return 0;
    return getSwamiIndexFromPath();
  });

  const [galleryAlbumSlug, setGalleryAlbumSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return getGallerySlugFromPath();
  });

  const syncPageFromURL = React.useCallback(() => {
    const path = window.location.pathname;
    if (path.startsWith('/swami/')) {
      const idx = getSwamiIndexFromPath();
      setSelectedSwamiIndex(idx);
      setPage('swami');
    } else if (path.startsWith('/gallery')) {
      setGalleryAlbumSlug(getGallerySlugFromPath());
      setPage('gallery');
    } else {
      setGalleryAlbumSlug(null);
      setPage(PATH_PAGE_MAP[path] || 'home');
    }
  }, []);

  const [activeGuruIndex, setActiveGuruIndex] = useState(0);

  // ── Seva Booking Modal state ──────────────────────────────────────────────
  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    deity: typeof DEITIES[0] | null;
    mode: 'schedule' | 'book';
  }>({ open: false, deity: null, mode: 'book' });

  const openBookSeva = (deity: typeof DEITIES[0]) => {
    if (ONLINE_SERVICES) setBookingModal({ open: true, deity, mode: 'book' });
    else navigate('/bookings');
  };
  const openSchedule = (deity: typeof DEITIES[0]) =>
    setBookingModal({ open: true, deity, mode: 'schedule' });
  const closeBookingModal = () => setBookingModal(s => ({ ...s, open: false }));

  const [isVirtualTourOpen, setIsVirtualTourOpen] = useState(false);

  const NAVBAR_HEIGHT = 80;
  const STACK_TOP = NAVBAR_HEIGHT + 200;
  const PANEL_BOTTOM_SPACING = 40;
  const heroRef = useRef<HTMLElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 22 });
  const handleHeroMouse = useCallback((e: React.MouseEvent) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    }
  }, []);
  // A section link such as /#deities scrolls to that section on first load
  const pendingScrollTarget = useRef<string | null>(
    typeof window !== 'undefined' && /^#[a-z][\w-]*$/i.test(window.location.hash) ? window.location.hash : null
  );
  const aboutRef = useRef(null);
  const guruSectionRef = useRef<HTMLDivElement>(null);
  const guruHeaderRef = useRef<HTMLDivElement>(null);
  const guruPlaceholderRef = useRef<HTMLDivElement>(null);
  const guruCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const scrollToGuruCard = (index: number) => {
    const card = guruCardRefs.current[index];
    if (!card) return;

    setActiveGuruIndex(index);
    const rect = card.getBoundingClientRect();
    const headerHeight = guruHeaderRef.current?.getBoundingClientRect().height ?? 0;
    const offset = NAVBAR_HEIGHT + 12 + headerHeight + 24;

    window.scrollTo({
      top: Math.max(0, window.scrollY + rect.top - offset),
      behavior: 'smooth'
    });
  };

  const [navCloseSignal, setNavCloseSignal] = useState(0);
  const closeNav = () => setNavCloseSignal(s => s + 1);

  const navigate = (path: string) => {
    closeNav();
    window.history.pushState(null, '', path);
    syncPageFromURL();
    window.scrollTo({ top: 0, behavior: 'auto' });
    // Re-trigger Google Translate after SPA page transition so newly rendered
    // text nodes get translated instead of appearing in the original language.
    window.setTimeout(reapplyGoogleTranslate, 100);
  };

  const goToDonatePage = () => navigate('/donate');
  const goToHomePage = () => navigate('/');
  const goToSwamiPage = (index: number) => {
    setSelectedSwamiIndex(index);
    navigate(swamiPath(index));
  };
  const goToAboutPage = () => navigate('/about');
  const goToVisitPage = () => navigate('/visit');
  const goToContactPage = () => navigate('/contact');
  const goToPeethaPaalithasPage = () => navigate('/peetha-paalithas');
  const goToActivitiesPage = () => navigate('/activities');
  const goToPublicationsPage = () => navigate('/publications');
  const goToSpiritualUpdatesPage = () => navigate('/spiritual-updates');
  const goToTridevaPage = () => navigate('/trideva');
  const goToGalleryPage = () => navigate('/gallery');
  const goToGalleryAlbum = (slug: string) => navigate(`/gallery/${slug}`);

  useEffect(() => {
    if (page === 'home' && pendingScrollTarget.current) {
      const target = pendingScrollTarget.current;
      pendingScrollTarget.current = null;
      const id = setTimeout(() => {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return () => clearTimeout(id);
    }
  }, [page]);

  // Listen for browser back/forward — path-based
  useEffect(() => {
    const onPopState = () => {
      closeNav();
      syncPageFromURL();
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [syncPageFromURL]);

  // Lock scroll restoration so the browser doesn't jump to a cached position on refresh
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    window.history.scrollRestoration = 'manual';
  }, []);

  // Ensure scroll is at top when page changes, but not on every render
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  // Use window-level scroll so we never need a mounted target ref
  // (target-ref useScroll throws when the element hasn't rendered, e.g. on /admin)
  const { scrollY } = useScroll();
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const scrollYProgress = useTransform(scrollY, [0, vh], [0, 1]);
  const aboutScroll = useTransform(scrollY, [vh * 2, vh * 4], [0, 1]);

  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const aboutY = useTransform(aboutScroll, [0, 1], ["-5%", "5%"]);

  useEffect(() => {
    const handleScroll = () => {
      const el = guruSectionRef.current;
      const header = guruHeaderRef.current;
      const placeholder = guruPlaceholderRef.current;
      if (!el || !header) return;

      const sectionRect = el.getBoundingClientRect();
      const sectionTop = sectionRect.top + window.scrollY;
      const sectionHeight = sectionRect.height;
      const headerHeight = header.getBoundingClientRect().height;
      const topOffset = NAVBAR_HEIGHT + 12;
      const stickyStart = sectionTop - topOffset;
      const stickyEnd = sectionTop + sectionHeight - topOffset - headerHeight;
      const isFixed = window.scrollY >= stickyStart && window.scrollY < stickyEnd;

      // Direct DOM mutation — no React re-render, no layout shift between frames
      if (isFixed) {
        header.style.position = 'fixed';
        header.style.top = `${topOffset}px`;
        header.style.left = '0';
        header.style.right = '0';
        if (placeholder) placeholder.style.height = `${headerHeight}px`;
      } else {
        header.style.position = '';
        header.style.top = '';
        header.style.left = '';
        header.style.right = '';
        if (placeholder) placeholder.style.height = '0px';
      }

      // Derive card positions analytically from known layout constants.
      // card i absolute Y = sectionTop + headerHeight + mt(640) + i * (54vh + itemDistance(70))
      // card i becomes active 40% into its pin phase so the panel lags slightly behind the card entering
      const cardHeight = 0.54 * window.innerHeight;
      const card0Top = sectionTop + headerHeight + 640;
      let newActiveIndex = 0;
      for (let i = 0; i < GURU_LINEAGE.length; i++) {
        const cardTop = card0Top + i * (cardHeight + 70);
        // Changed threshold from 0.4 to 0.15 for more immediate coordination
        if (window.scrollY >= cardTop - 300 - 24 * i + cardHeight * 0.15) newActiveIndex = i;
      }
      setActiveGuruIndex(newActiveIndex);

    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);


  const baseUrl = 'https://srisiddheshwaripeetham.com';
  const seo = useMemo(() => {
    const defaults = {
      title: 'Sri Siddheswari Peetham | Courtallam - Spiritual Sanctuary of Silence',
      description: 'Official website of Sri Siddheswari Peetham, Courtallam. A sacred spiritual sanctuary founded by Sri Mounaswamy, preserving Sanatana Dharma through meditation, Vedic rituals, and selfless service.',
      image: `${baseUrl}/courtallam-temple-gopuram-and-peetham-campus.png`,
    };
    const pages: Record<string, { title: string; description: string }> = {
      home: {
        title: 'Sri Siddheswari Peetham | Courtallam - Spiritual Sanctuary of Silence',
        description: 'Founded by Sri Mounaswamy in Courtallam, Sri Siddheswari Peetham preserves Sri Vidya tradition, Vedic wisdom, and the transformative power of Mouna (sacred silence).',
      },
      about: {
        title: 'About | Sri Siddheswari Peetham - History & Lineage',
        description: 'Discover the sacred history and Guru Parampara of Sri Siddheswari Peetham, from Sri Mounaswamy to the current Peethadhipathi Sri Siddheswarananda Bharathi Swamy.',
      },
      swami: {
        title: `${GURU_LINEAGE[selectedSwamiIndex]?.name || 'Swamiji'} | Guru Parampara - Sri Siddheswari Peetham`,
        description: `Learn about ${GURU_LINEAGE[selectedSwamiIndex]?.name || 'Swamiji'} of Sri Siddheswari Peetham. ${GURU_LINEAGE[selectedSwamiIndex]?.description || ''}`,
      },
      visit: {
        title: 'Visit | Sri Siddheswari Peetham - Courtallam Temple Timings',
        description: 'Plan your visit to Sri Siddheswari Peetham in Courtallam, Tenkasi District. Find temple timings, location, and how to reach this sacred spiritual sanctuary.',
      },
      contact: {
        title: 'Contact | Sri Siddheswari Peetham - Get in Touch',
        description: 'Contact Sri Siddheswari Peetham for seva bookings, event inquiries, and spiritual guidance. Reach us by phone, email, or visit us in Courtallam.',
      },
      donate: {
        title: 'Donate | Support Sri Siddheswari Peetham - Seva & Contributions',
        description: 'Support the divine mission of Sri Siddheswari Peetham. Your contributions help maintain the temple, Veda Patasala, Annadhanam, and social service activities.',
      },
      activities: {
        title: 'Activities | Sri Siddheswari Peetham - Seva & Community Service',
        description: 'Explore the spiritual and charitable activities of Sri Siddheswari Peetham including Meditation, Annadhanam, Go Seva, and Veda Patasala.',
      },
      publications: {
        title: 'Publications | Sri Siddheswari Peetham - Books & Teachings',
        description: 'Explore spiritual publications, books, and teachings from Sri Siddheswari Peetham and the Guru Parampara lineage.',
      },
      'booking-status': {
        title: ONLINE_SERVICES ? 'My Bookings | Sri Siddheswari Peetham - Seva Booking Status' : 'Book a Seva | Sri Siddheswari Peetham',
        description: !ONLINE_SERVICES ? 'Book sevas and homams at Sri Siddheswari Peetham, Courtallam, by phone or email through the temple office.' : 'Check the status of your seva bookings at Sri Siddheswari Peetham. View and manage your upcoming puja and homam reservations.',
      },
      admin: {
        title: 'Admin | Sri Siddheswari Peetham - Dashboard',
        description: 'Administration dashboard for Sri Siddheswari Peetham.',
      },
    };
    const info = pages[page] || defaults;
    const resolvedPath = page === 'home' ? '/' : page === 'swami' ? swamiPath(selectedSwamiIndex) : page === 'booking-status' ? '/bookings' : `/${page}`;
    return { ...defaults, ...info, url: `${baseUrl}${resolvedPath}` };
  }, [page, selectedSwamiIndex, baseUrl]);

  const schemaData = useMemo(() => [{
    "@context": "https://schema.org",
    "@type": "ReligiousOrganization",
    "name": "Sri Siddheswari Peetham",
    "alternateName": "Sri Siddheswari Peetham, Courtallam",
    "description": "A sacred spiritual sanctuary preserving Sanatana Dharma through the teachings of Sri Mounaswamy and the Guru Parampara lineage.",
    "url": baseUrl,
    "logo": `${baseUrl}/logo.png`,
    "image": seo.image,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Sri Siddheswari Peetham",
      "addressLocality": "Courtallam",
      "addressRegion": "Tenkasi District",
      "postalCode": "627802",
      "addressCountry": "IN"
    },
    "telephone": "+919443184738",
    "email": "feedback@srisiddheshwaripeetham.com",
    "foundingDate": "1916",
    "founder": {
      "@type": "Person",
      "name": "Sri Mouna Swamy"
    },
    "sameAs": [
      "https://www.youtube.com/@srisiddheswaripeetham",
      "https://www.facebook.com/srisiddheswaripeetham",
      "https://www.instagram.com/srisiddheswaripeetham",
      "https://srisiddheshwaripeetham.com"
    ],
    "knowsAbout": ["Sanatana Dharma", "Advaita Vedanta", "Sri Vidya", "Mouna (Sacred Silence)", "Vedic Rituals"],
    "areaServed": "Courtallam, Tamil Nadu, India",
    "foundingLocation": {
      "@type": "Place",
      "name": "Courtallam, Agasthya Kshethram"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Sri Siddheswari Peetham",
    "description": "A sacred Hindu temple and spiritual sanctuary in Courtallam, Tamil Nadu, preserving Sanatana Dharma through daily pujas, Vedic rituals, and meditation.",
    "url": baseUrl,
    "image": seo.image,
    "telephone": "+919443184738",
    "email": "feedback@srisiddheshwaripeetham.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Sri Siddheswari Peetham",
      "addressLocality": "Courtallam",
      "addressRegion": "Tenkasi District",
      "postalCode": "627802",
      "addressCountry": "IN"
    },
    "openingHoursSpecification": [
      { "@type": "OpeningHoursSpecification", "dayOfWeek": "Monday", "opens": "05:30", "closes": "20:30" },
      { "@type": "OpeningHoursSpecification", "dayOfWeek": "Tuesday", "opens": "05:30", "closes": "20:30" },
      { "@type": "OpeningHoursSpecification", "dayOfWeek": "Wednesday", "opens": "05:30", "closes": "20:30" },
      { "@type": "OpeningHoursSpecification", "dayOfWeek": "Thursday", "opens": "05:30", "closes": "20:30" },
      { "@type": "OpeningHoursSpecification", "dayOfWeek": "Friday", "opens": "05:30", "closes": "20:30" },
      { "@type": "OpeningHoursSpecification", "dayOfWeek": "Saturday", "opens": "05:30", "closes": "20:30" },
      { "@type": "OpeningHoursSpecification", "dayOfWeek": "Sunday", "opens": "05:30", "closes": "20:30" }
    ],
    "hasMap": "https://maps.app.goo.gl/1bxYbmGL6ZYdbYJE9",
    "foundingDate": "1916",
    "currenciesAccepted": "INR",
    "paymentAccepted": ["Cash", "UPI", "Bank Transfer"],
    "priceRange": "Free - Donation Based",
    "areaServed": {
      "@type": "City",
      "name": ["Courtallam", "Tenkasi", "Tamil Nadu"]
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Sri Siddheswari Peetham",
    "url": "https://srisiddheshwaripeetham.com",
    "description": "Official website of Sri Siddheswari Peetham, Courtallam - a sacred spiritual sanctuary preserving Sanatana Dharma.",
    "inLanguage": ["en", "te"],
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://srisiddheshwaripeetham.com/?s={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "name": "Breadcrumb",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "item": { "@id": baseUrl, "name": "Home" } },
      { "@type": "ListItem", "position": 2, "item": { "@id": baseUrl + "/" + (page === 'home' ? '' : page), "name": page === 'home' ? 'Home' : page.charAt(0).toUpperCase() + page.slice(1) } }
    ]
  },
  ...EVENTS.filter(e => e.date).map(e => ({
    "@context": "https://schema.org",
    "@type": "Event",
    "name": e.title,
    "description": e.description,
    "startDate": e.date + "T00:00:00+05:30",
    "location": {
      "@type": "Place",
      "name": "Sri Siddheswari Peetham",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Sri Siddheswari Peetham",
        "addressLocality": "Courtallam",
        "addressRegion": "Tenkasi District",
        "postalCode": "627802",
        "addressCountry": "IN"
      }
    },
    "organizer": {
      "@type": "ReligiousOrganization",
      "name": "Sri Siddheswari Peetham",
      "url": baseUrl
    },
    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
    "eventStatus": "https://schema.org/EventScheduled"
  }))
  ], [baseUrl, seo.image, page]);

  return (
    <div className="relative" style={{ overflow: 'clip' }}>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <meta name="keywords" content="Sri Siddheswari Peetham, Courtallam, Mouna Swamy, spiritual ashram, Vedic temple, silence meditation, Sanatana Dharma, Tenkasi, Sri Vidya, Guru Parampara, Mounavratam, Annadhanam, Veda Patasala" />
        <meta property="og:locale" content="en_IN" />
        <meta property="og:site_name" content="Sri Siddheswari Peetham" />
        <meta name="twitter:site" content="@SSPeetham" />
        <meta name="geo.region" content="IN-TN" />
        <meta name="geo.placename" content="Courtallam, Tenkasi District" />
        <meta name="geo.position" content="8.9333;77.2833" />
        <meta name="ICBM" content="8.9333, 77.2833" />
        <link rel="canonical" href={seo.url} />
        <link rel="alternate" hrefLang="en" href={seo.url} />
        <link rel="alternate" hrefLang="x-default" href={seo.url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={seo.url} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:image" content={seo.image} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seo.title} />
        <meta name="twitter:description" content={seo.description} />
        <meta name="twitter:image" content={seo.image} />
        <meta name="thumbnail" content={seo.image} />
        <script type="application/ld+json">
          {JSON.stringify(schemaData)}
        </script>
      </Helmet>
      <div className="min-h-screen relative" style={{ zIndex: 1, background: '#FDFBF7' }}>
        <CustomCursor />
        {/* Film Grain Overlay */}
        <div
          className="fixed inset-0 z-[9999] pointer-events-none opacity-[0.04] animate-grain"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundSize: '256px 256px'
          }}
        />

        {page !== 'admin' && <iframe
          key={currentTrack}
          className="hidden"
          title="Background music player"
          src={`https://www.youtube.com/embed/${currentTrack}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=${currentTrack}`}
          allow="autoplay"
        />}

        {/* Floating Audio Toggle + Track Picker */}
        {page !== 'admin' && <div
          className="fixed bottom-8 right-8 md:bottom-12 md:right-12 z-[100] flex flex-col items-end gap-2"
          onMouseEnter={() => setTrackMenuOpen(true)}
          onMouseLeave={() => setTrackMenuOpen(false)}
        >
          {/* Track picker popup */}
          <AnimatePresence>
            {trackMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.18 }}
                className="bg-neutral-900/95 backdrop-blur-xl border border-sacred-red/20 rounded-2xl overflow-hidden shadow-2xl"
              >
                <p className="px-4 pt-3 pb-1.5 font-ui text-[9px] tracking-[0.3em] uppercase text-warm-cream/30">Ambient Track</p>
                {AUDIO_TRACKS.map(track => (
                  <button
                    key={track.id}
                    onClick={() => setCurrentTrack(track.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-sacred-red/10 transition-colors text-left"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors ${currentTrack === track.id ? 'bg-sacred-red' : 'bg-warm-cream/20'}`} />
                    <span className={`font-ui text-[10px] tracking-widest uppercase whitespace-nowrap transition-colors ${currentTrack === track.id ? 'text-sacred-red' : 'text-warm-cream/50'}`}>
                      {track.name}
                    </span>
                  </button>
                ))}
                <div className="h-px bg-sacred-red/10 mx-3 my-1" />
                <button
                  onClick={() => setIsMuted(m => !m)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 pb-3 hover:bg-sacred-red/10 transition-colors text-left"
                >
                  <span className={`font-ui text-[9px] tracking-widest uppercase whitespace-nowrap ${isMuted ? 'text-warm-cream/30' : 'text-spiritual-gold'}`}>
                    {isMuted ? 'Unmuted off' : 'Playing'}
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main button */}
          <button
            onClick={() => setIsMuted(m => !m)}
            className="w-14 h-14 bg-sacred-red/10 backdrop-blur-xl border border-sacred-red/20 rounded-full flex items-center justify-center text-sacred-red hover:bg-sacred-red hover:text-white transition-all active:scale-95 shadow-2xl"
          >
            <div className="relative w-6 h-6">
              <motion.div
                animate={{ opacity: isMuted ? 1 : 0, scale: isMuted ? 1 : 0.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <VolumeX size={24} />
              </motion.div>
              <motion.div
                animate={{ opacity: !isMuted ? 1 : 0, scale: !isMuted ? 1 : 0.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Volume2 size={24} />
              </motion.div>
            </div>
          </button>
        </div>}

        {page !== 'admin' && <SpiritualChatbot />}

        {/* ── Seva Booking Modal ── */}
        {ONLINE_SERVICES && page !== 'admin' && <SevaBookingModal
          isOpen={bookingModal.open}
          onClose={closeBookingModal}
          initialDeity={bookingModal.deity ? {
            id: bookingModal.deity.id,
            name: bookingModal.deity.name,
            sevas: bookingModal.deity.sevas,
            grad: bookingModal.deity.grad,
          } : null}
          mode={bookingModal.mode}
        />}

        {/* ── Virtual Tour Map Modal ── */}
        {page !== 'admin' && <VirtualTourMap
          isOpen={isVirtualTourOpen}
          onClose={() => setIsVirtualTourOpen(false)}
        />}

        {page !== 'admin' && <Navbar onDonate={goToDonatePage} closeSignal={navCloseSignal} onNavigate={(href) => {
          const scrollToSection = (sectionId: string) => {
            closeNav();
            if (page !== 'home') {
              pendingScrollTarget.current = sectionId;
              navigate('/');
            } else {
              const el = document.querySelector(sectionId);
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }
          };
          const pageHandlers: Record<string, () => void> = {
            '/': goToHomePage,
            '/about': goToAboutPage,
            '/donate': goToDonatePage,
            '/visit': goToVisitPage,
            '/contact': goToContactPage,
            '/swami': () => goToSwamiPage(0),
            '/activities': goToActivitiesPage,
            '/publications': goToPublicationsPage,
            '/spiritual-updates': goToSpiritualUpdatesPage,
            '/bookings': () => navigate('/bookings'),
            '/trideva': goToTridevaPage,
            '/peetha-paalithas': goToPeethaPaalithasPage,
            '/gallery': goToGalleryPage,
          };
          const sectionHandlers: Record<string, string> = {
            '/teachings': '#teachings',
            '/discourses': '#discourses',
            '/calendar': '#calendar',
            '/deities': '#deities',
            '/homam': '#homam',
            '/swamiji': '#swamiji',
          };
          const fn = pageHandlers[href];
          if (fn) {
            fn();
          } else if (sectionHandlers[href]) {
            scrollToSection(sectionHandlers[href]);
          } else if (href) {
            scrollToSection(href.startsWith('/') ? `#${href.slice(1)}` : href);
          }
        }} />}

        {page === 'swami' ? (
          <SwamyPage
            swamiIndex={selectedSwamiIndex}
            onBack={goToHomePage}
            onSelectSwami={goToSwamiPage}
            onDonate={goToDonatePage}
          />
        ) : page === 'donate' ? (
          ONLINE_SERVICES ? <DonationPage onBack={goToHomePage} /> : <OfficeContactPage kind="donate" onBack={goToHomePage} />
        ) : page === 'about' ? (
          <AboutPage onBack={goToHomePage} />
        ) : page === 'visit' ? (
          <VisitPage onBack={goToHomePage} />
        ) : page === 'contact' ? (
          <ContactPage onBack={goToHomePage} />
        ) : page === 'activities' ? (
          <ActivitiesPage onBack={goToHomePage} />
        ) : page === 'publications' ? (
          <PublicationsPage onBack={goToHomePage} />
        ) : page === 'spiritual-updates' ? (
          <SpiritualUpdatesPage onBack={goToHomePage} />
        ) : page === 'booking-status' ? (
          ONLINE_SERVICES ? <BookingStatusPage onBack={goToHomePage} /> : <OfficeContactPage kind="booking" onBack={goToHomePage} />
        ) : page === 'trideva' ? (
          <TridevaPage onBack={goToHomePage} />
        ) : page === 'peetha-paalithas' ? (
          <PeethaPaalithasPage onBack={goToHomePage} onOpenVirtualTour={() => setIsVirtualTourOpen(true)} />
        ) : page === 'gallery' ? (
          <GalleryPage
            albumSlug={galleryAlbumSlug}
            onBack={goToHomePage}
            onSelectAlbum={goToGalleryAlbum}
            onCloseAlbum={goToGalleryPage}
          />
        ) : (
          <div className="relative z-10 bg-warm-cream shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {/* Hero Section */}
            <AnimatePresence mode="wait">
              {heroLayout === 'v3' ? (
                <motion.div key="hero-carousel" id="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                  <HeroCarousel slides={hero.heroSlides?.length ? hero.heroSlides : DEFAULT_SLIDES} />
                </motion.div>
              ) : heroStyle === 'primary' ? (
                <motion.section
                  key="hero-primary"
                  id="home"
                  ref={heroRef}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="relative min-h-[100svh] pt-24 pb-32 flex items-center justify-center overflow-hidden"
                >
                  <div className="absolute inset-0 z-0">
                    <Grainient
                      color1="#FFFBEB"
                      color2="#B45309"
                      color3="#FFFBEB"
                      timeSpeed={0.25}
                      colorBalance={0}
                      warpStrength={1}
                      warpFrequency={5}
                      warpSpeed={2}
                      warpAmplitude={50}
                      blendAngle={0}
                      blendSoftness={0.05}
                      rotationAmount={500}
                      noiseScale={2}
                      grainAmount={0.1}
                      grainScale={2}
                      grainAnimated={false}
                      contrast={1.5}
                      gamma={1}
                      saturation={1}
                      centerX={0}
                      centerY={0}
                      zoom={0.9}
                    />
                  </div>

                  <div className="relative z-20 text-center px-4 max-w-4xl drop-shadow-2xl">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span className="font-ui text-xs tracking-[0.4em] uppercase text-[#2D1A0A]/80 mb-6 block"> Established 1916 • Courtallam, Agasthya Kshethram</span>
                      <HeroTitle dark={false} />
                      <p className="text-[#2D1A0A]/70 font-sans text-lg md:text-xl max-w-xl mx-auto mb-12 leading-relaxed">
                        'Sri Siddheswari Peetham was founded in 1916 by the revered Sri Mouna Swamy, under the guidance of His Holiness Jagadguru Sringeri Sri Sacchidananda Siva Abhinava Narasimha Bharati. It was established to provide a safe, serene space and spiritual guidance for sadhakas seeking the ultimate goal of Self-realisation.'
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <button onClick={goToAboutPage} className="sacred-button shadow-2xl shadow-sacred-red/20 active:scale-95 transition-transform">Explore Peetham</button>
                        <div className="hidden sm:block w-[1px] h-12 bg-gradient-to-b from-transparent via-sacred-red to-transparent opacity-50"></div>
                        <button onClick={() => setIsVirtualTourOpen(true)} className="px-8 py-3 border border-sacred-red/10 text-[#2D1A0A] font-ui text-sm tracking-widest uppercase hover:bg-warm-cream/30 transition-all backdrop-blur-[20px] bg-warm-cream/20 shadow-xl active:scale-95 rounded-sm"> Virtual Tour</button>
                      </div>
                    </motion.div>
                  </div>

                  {/* Hero style toggle */}
                  <div className="absolute bottom-8 left-8 z-30 flex items-center gap-2">
                    <Sun size={14} className="text-[#2D1A0A]/40" />
                    <button
                      onClick={() => setHeroStyle('secondary')}
                      className="relative w-[52px] h-[26px] rounded-full bg-neutral-300 transition-colors duration-300"
                    >
                      <span className="absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300 translate-x-0" />
                    </button>
                    <Moon size={14} className="text-[#2D1A0A]/40" />
                  </div>
                </motion.section>
              ) : (
                <motion.section
                  key="hero-secondary"
                  id="home"
                  ref={heroRef}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  onMouseMove={handleHeroMouse}
                  className={`relative min-h-[100svh] pt-24 pb-32 flex items-center justify-center overflow-hidden bg-neutral-950 ${heroCentred ? '' : 'lg:justify-start'}`}
                >
                  {/* Swami and gopuram from the Peetham logo: above the text on phones; on computers, beside it (v2) */}
                  <div
                    role="img"
                    aria-label="Swami seated in meditation before the temple gopuram, as in the Peetham logo"
                    className={`absolute left-1/2 top-0 aspect-square -translate-x-1/2 bg-cover bg-center [mask-image:linear-gradient(to_bottom,black_70%,transparent_97%)] lg:bg-center lg:left-auto lg:right-0 lg:top-0 lg:h-full lg:w-[60%] lg:max-w-none lg:aspect-auto lg:translate-x-0 lg:[mask-image:linear-gradient(to_right,transparent,black_32%)] brightness-[0.8] ${heroCentred ? 'w-full sm:w-[78vw] sm:[mask-image:linear-gradient(to_bottom,black_70%,transparent_97%),linear-gradient(to_right,transparent,black_22%,black_78%,transparent)] sm:[mask-composite:intersect] lg:hidden' : 'w-[125vw] sm:w-full sm:aspect-[5/4] sm:bg-[center_60%]'}`}
                    style={{ backgroundImage: `url(${heroSwami})` }}
                  />
                  {/* v1 on computers: the wide painting across the whole section, dimmed; darkest behind the text */}
                  {heroCentred && <div aria-hidden="true" className="absolute inset-0 hidden lg:block bg-cover bg-center brightness-[0.6]" style={{ backgroundImage: `url(${heroSwamiWide})` }} />}
                  {/* Same picture, brighter around the cursor */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 hidden lg:block pointer-events-none"
                    style={{
                      WebkitMaskImage: `radial-gradient(circle 450px at ${mousePos.x}% ${mousePos.y}%, black 0%, ${heroCentred ? 'rgba(0,0,0,0.3) 50%, ' : ''}transparent 100%)`,
                      maskImage: `radial-gradient(circle 450px at ${mousePos.x}% ${mousePos.y}%, black 0%, ${heroCentred ? 'rgba(0,0,0,0.3) 50%, ' : ''}transparent 100%)`
                    }}
                  >
                    {heroCentred ? (
                      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroSwamiWide})` }} />
                    ) : (
                      <div className="absolute left-1/2 top-0 w-[125vw] aspect-square -translate-x-1/2 bg-cover bg-center [mask-image:linear-gradient(to_bottom,black_70%,transparent_97%)] sm:w-full sm:aspect-[5/4] sm:bg-[center_60%] lg:bg-center lg:left-auto lg:right-0 lg:top-0 lg:h-full lg:w-[60%] lg:max-w-none lg:aspect-auto lg:translate-x-0 lg:[mask-image:linear-gradient(to_right,transparent,black_32%)]" style={{ backgroundImage: `url(${heroSwami})` }} />
                    )}
                  </div>
                  {heroCentred && <div className="absolute inset-0 hidden lg:block pointer-events-none bg-[radial-gradient(ellipse_48%_62%_at_50%_50%,rgba(0,0,0,0.72)_45%,rgba(0,0,0,0.25)_100%)]" />}

                  {/* Falling sacred particles */}
                  <div className="absolute inset-0 z-[2] pointer-events-none">
                    <Particles />
                  </div>

                  {/* Main content */}
                  <div className={`relative z-20 text-center px-4 max-w-4xl drop-shadow-2xl lg:pt-0 ${heroCentred ? 'pt-[78vw] sm:pt-[62vw]' : 'pt-[90vw] sm:pt-[64vw] lg:w-[46%] lg:pl-[4vw]'}`}>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span className="font-ui text-[11px] sm:text-xs tracking-[0.2em] sm:tracking-[0.4em] uppercase text-warm-cream/80 mb-4 sm:mb-6 px-6 sm:px-0 block"> Established 1916 • Courtallam, Agasthya Kshethram</span>
                      <HeroTitle dark={true} />
                      <HeroIntro />
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-3 xl:gap-6">
                        <button onClick={goToAboutPage} className="sacred-button whitespace-nowrap lg:px-5 xl:px-8 shadow-2xl shadow-sacred-red/20 active:scale-95 transition-transform">Explore Peetham</button>
                        <div className="hidden sm:block w-[1px] h-12 bg-gradient-to-b from-transparent via-sacred-red/50 to-transparent opacity-50"></div>
                        <button onClick={() => setIsVirtualTourOpen(true)} className="px-8 lg:px-5 xl:px-8 whitespace-nowrap py-3 border border-warm-cream/10 text-warm-cream/70 font-ui text-sm tracking-widest uppercase hover:bg-warm-cream/5 transition-all backdrop-blur-[20px] bg-warm-cream/5 shadow-xl active:scale-95 rounded-sm"> Virtual Tour</button>
                      </div>
                    </motion.div>
                  </div>

                  {/* Hero style toggle */}
                  <div className="absolute bottom-8 left-8 z-30 flex items-center gap-2">
                    <Sun size={14} className="text-warm-cream/40" />
                    <button
                      onClick={() => setHeroStyle('primary')}
                      className="relative w-[52px] h-[26px] rounded-full bg-sacred-red transition-colors duration-300"
                    >
                      <span className="absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300 translate-x-[26px]" />
                    </button>
                    <Moon size={14} className="text-warm-cream/40" />
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            <InfiniteMarquee />

            {/* About Section */}
            <section id="about-teaser" ref={aboutRef} className="py-16 md:py-24 px-4 max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center mb-24">
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                >
                  <SectionHeading subtitle='Rooted in Tradition' title='The Legacy of Sri Siddheswari Peetham' />
                  <div className="space-y-6 text-neutral-600 leading-relaxed text-lg">
                    <p> Nestled in the peaceful and picturesque town of Courtallam, Sri Siddheswari Peetham stands as a sacred sanctuary for meditation, inner peace, and spiritual awakening. Sri Mouna Swamy, renowned for his unwavering vow of silence and profound spiritual wisdom, founded the Peetham as a place where sincere seekers could pursue self-realisation.</p>
                    <p> Since its inception, the Peetham has welcomed people from all walks of life who seek tranquillity, divine guidance, and a deeper connection with their spiritual path. It continues to uphold its enduring legacy of service, contemplation, and spiritual guidance.</p>
                    <div className="pt-2">
                      <a href="#about" onClick={(event) => { event.preventDefault(); goToAboutPage(); }} className="inline-flex items-center gap-2 text-sacred-red font-semibold group"> Learn about our history<ChevronRight className="transition-transform group-hover:translate-x-1" size={20} />
                      </a>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' }}
                  whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="relative aspect-[4/5] rounded-tl-[100px] rounded-br-[100px] overflow-hidden"
                >
                  <motion.img
                    style={{ y: aboutY }}
                    src={courtallomTempleImage}
                    alt="Temple Entrance"
                    loading="lazy"
                    className="w-full h-full object-cover scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 border-[20px] border-warm-cream/20 m-6 rounded-tl-[76px] rounded-br-[76px]" />
                </motion.div>
              </div>

              {/* Physical Stacking Timeline */}
              <div ref={guruSectionRef} className="relative mt-8 mb-[40vh]">
                <div
                  ref={guruHeaderRef}
                  className="z-[110] bg-warm-cream/95 backdrop-blur-md pt-4 pb-3 border-b border-sacred-red/5"
                >
                  <div className="max-w-7xl mx-auto px-4">
                    <span className="font-ui text-[9px] tracking-[0.28em] uppercase text-sacred-red/70 font-semibold block mb-2"> Succession of Wisdom</span>
                    <div className="flex items-center gap-4 mb-3">
                      <div className="h-[1px] bg-spiritual-gold/40 flex-1" />
                      <h2 className="text-3xl md:text-4xl lg:text-5xl text-neutral-900 leading-tight whitespace-nowrap font-serif"> Guru Parampara</h2>
                      <div className="h-[1px] bg-spiritual-gold/40 flex-1" />
                    </div>
                    <div className="mt-3">
                      <GuruHorizontalTimeline gurus={GURU_LINEAGE} activeIndex={activeGuruIndex} onSelect={scrollToGuruCard} />
                    </div>
                  </div>
                </div>
                <div ref={guruPlaceholderRef} style={{ height: '0px' }} aria-hidden="true" />

                <div className="mt-[640px] px-4 max-w-7xl mx-auto">
                  <div className="lg:grid lg:grid-cols-[1fr_340px] lg:gap-14 xl:gap-20 items-start">

                    {/* Left: stacking cards */}
                    <div>
                      <ScrollStack
                        itemDistance={70}
                        itemScale={0.04}
                        itemStackDistance={24}
                        stackPosition={300}
                        useWindowScroll={true}
                        className="relative"
                      >
                        {GURU_LINEAGE.map((guru, index) => (
                          <ScrollStackItem
                            key={index}
                            ref={(el) => { guruCardRefs.current[index] = el; }}
                          >
                            <div className="h-[54vh] w-[88%] md:w-[75%] lg:w-full mx-auto rounded-[32px] overflow-hidden relative shadow-[0_20px_60px_rgba(0,0,0,0.1)] group/card border border-white/5">
                              {/* Soft copy fills the card; the portrait itself is shown whole, beside the text on computers */}
                              <img src={guru.image} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl" />
                              <div className="absolute inset-0 bg-neutral-900/70" />
                              <img
                                src={guru.image}
                                alt={guru.name}
                                loading="lazy"
                                className="absolute inset-x-0 top-0 h-[72%] w-full object-cover object-top [mask-image:linear-gradient(to_bottom,black_65%,transparent)] lg:left-auto lg:right-0 lg:h-full lg:w-[54%] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/60 via-45% to-transparent to-70% lg:hidden" />

                              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 lg:right-auto lg:top-0 lg:flex lg:w-[50%] lg:items-center">
                                <motion.div
                                  initial={{ opacity: 0, y: 30 }}
                                  whileInView={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.8, delay: 0.2 }}
                                >
                                  <span className="font-ui text-spiritual-gold text-base tracking-[0.2em] font-bold block mb-1 drop-shadow-lg">
                                    {guru.year}
                                  </span>
                                  <h3 className="text-3xl md:text-4xl font-serif text-warm-cream leading-tight mb-4 drop-shadow-2xl">
                                    {guru.name}
                                  </h3>
                                  <p className="text-warm-cream/70 text-sm max-w-xl font-sans leading-relaxed border-l border-spiritual-gold/30 pl-4 italic">
                                    {guru.description}
                                  </p>
                                  {/* Mobile-only Read More */}
                                  <a
                                    href={swamiPath(index)}
                                    onClick={(e) => { e.preventDefault(); goToSwamiPage(index); }}
                                    className="lg:hidden inline-flex items-center gap-2 mt-5 text-spiritual-gold font-ui text-[10px] tracking-[0.2em] uppercase font-semibold hover:opacity-80 transition-opacity"
                                  > Read more about Swami<ChevronRight size={13} />
                                  </a>
                                </motion.div>
                              </div>

                              {/* Decorative Year Watermark */}
                              <div className="absolute top-8 right-8 font-serif text-4xl pointer-events-none select-none" style={{ color: 'rgba(253, 251, 247, 0.1)' }}>
                                {guru.year.split(' ')[0]}
                              </div>
                            </div>
                          </ScrollStackItem>
                        ))}
                      </ScrollStack>
                    </div>

                    {/* Right: sticky text panel — desktop only */}
                    <div className="hidden lg:block sticky self-start" style={{ top: `${STACK_TOP}px` }}>
                      <div
                        className="no-scrollbar"
                        style={{
                          marginTop: '20px',
                          maxHeight: `calc(100vh - ${STACK_TOP + PANEL_BOTTOM_SPACING}px)`,
                          transition: 'max-height 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
                          overflowY: 'auto',
                          paddingRight: '1rem'
                        }}
                      >
                        <div className="relative flex flex-col justify-center py-8">
                          {/* Decorative vertical rule */}
                          <div className="absolute -left-7 top-0 bottom-0 w-[1px] bg-gradient-to-b from-spiritual-gold/40 via-spiritual-gold/15 to-transparent pointer-events-none" />

                          <AnimatePresence mode="wait">
                            <motion.div
                              key={activeGuruIndex}
                              initial={{ opacity: 0, y: 18 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -14 }}
                              transition={{ duration: 0.42, ease: [0.4, 0, 0.2, 1] }}
                            >
                              <span className="font-ui text-[9px] tracking-[0.28em] uppercase text-sacred-red/70 font-semibold block mb-3">
                                {GURU_LINEAGE[activeGuruIndex].year}
                              </span>
                              <p className="font-ui text-xs tracking-[0.18em] uppercase text-neutral-500 font-medium mb-2">
                                {GURU_LINEAGE[activeGuruIndex].title}
                              </p>
                              <h3 className="text-3xl xl:text-4xl font-serif text-neutral-900 leading-tight mb-5">
                                {GURU_LINEAGE[activeGuruIndex].name}
                              </h3>
                              <div className="h-[1px] bg-spiritual-gold/30 mb-5" />
                              <p className="text-neutral-600 text-sm leading-relaxed font-sans">
                                {GURU_LINEAGE[activeGuruIndex].longDescription}
                              </p>
                              <a
                                href={swamiPath(activeGuruIndex)}
                                onClick={(e) => { e.preventDefault(); goToSwamiPage(activeGuruIndex); }}
                                className="inline-flex items-center gap-2 mt-7 text-sacred-red font-ui text-[10px] tracking-[0.2em] uppercase font-semibold hover:gap-3 transition-all duration-200"
                              > Read more about Swami<ChevronRight size={13} />
                              </a>
                            </motion.div>
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </section>

            {/* Swamiji Section */}
            <section id="swamiji" className="bg-neutral-900 py-16 md:py-24 overflow-hidden border-b border-warm-cream/5">
              <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                  <div className="lg:col-span-5 order-2 lg:order-1">
                    <SwamijiPortrait />
                  </div>
                  <div className="lg:col-span-7 order-1 lg:order-2">
                    <SectionHeading subtitle='The Living Tradition' title="Sri Siddheswarananda Bharathi Swamy" dark />
                    <div className="space-y-6 text-warm-cream/60 leading-relaxed text-lg italic font-serif border-l-2 border-sacred-red pl-8 mb-12">
                      "Spiritual realization is not about acquiring new things, but about revealing the eternal truth that is already within you."
                    </div>
                    <p className="text-warm-cream/40 text-lg leading-relaxed mb-8">
                      As the current Peethadhipathi, Swamiji continues the divine lineage with his profound wisdom in Vedas, Shastras, and modern science, bridging the gap for the contemporary seeker.
                    </p>
                    <button className="sacred-button !bg-warm-cream !text-neutral-900 border-none" onClick={() => document.querySelector('#discourses')?.scrollIntoView({ behavior: 'smooth' })}>Discourses & Teachings</button>
                  </div>
                </div>
              </div>
            </section>

            <TeachingsSlider />
            <DiscoursesSection />
            <DeitiesSection onBook={openBookSeva} onSchedule={openSchedule} />
            <TimelineSection />
            {/* MiraclesSection hidden from users (Divine Experiences / Miracles & Spiritual Phenomena) */}
            {false && <MiraclesSection />}
            <HomamSection />
            <CalendarSection />

            {/* Activities Section */}
            <section id="activities" className="bg-neutral-950 py-16 md:py-24 border-t border-white/5">
              <div className="max-w-7xl mx-auto px-4">
                <SectionHeading subtitle='Our Efforts' title='Compassion in Action' centered dark />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {ACTIVITIES.map((activity, index) => (
                    <SpotlightCard
                      key={activity.title}
                      spotlightColor="rgba(212, 175, 55, 0.15)"
                      className="group relative bg-white/5 rounded-3xl p-4 shadow-sm hover:shadow-2xl transition-all duration-500 border border-white/10"
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
                        whileHover={{ y: -10 }}
                      >
                        <div className="relative overflow-hidden mb-8 aspect-[4/5] rounded-2xl cinematic-grade">
                          <img
                            src={activity.image}
                            alt={activity.title}
                            loading="lazy"
                            className="w-full h-full object-cover object-top transition-transform duration-1000 group-hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-sacred-red/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          <div className="absolute top-4 left-4 h-12 w-12 bg-warm-cream/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg transform -translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                            <activity.icon className="text-sacred-red" size={20} />
                          </div>
                        </div>
                        <div className="px-2 pb-4">
                          <h3 className="text-2xl font-serif mb-4 text-warm-cream group-hover:text-spiritual-gold transition-colors">{activity.title}</h3>
                          <p className="text-warm-cream/60 text-sm leading-relaxed group-hover:text-warm-cream/90 transition-colors">
                            {activity.description}
                          </p>
                          <div className="mt-6 flex items-center gap-2 text-sacred-red opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="font-ui text-[10px] tracking-widest uppercase font-bold">Read Details</span>
                            <ChevronRight size={14} />
                          </div>
                        </div>
                      </motion.div>
                    </SpotlightCard>
                  ))}
                </div>
              </div>
            </section>

            <ActivitiesPage />

            {/* Darshan sections hidden from users (Inner Sanctum / Sacred Presence) */}
            {false && <InteractiveDarshan />}
            {false && <InteractiveDarshan2 />}

            {/* Booking Status Check Widget */}
            {ONLINE_SERVICES && <BookingStatusWidget onViewAll={() => navigate('/bookings')} />}

            {/* Donation Banner */}
            <section id="donate" className="relative py-16 md:py-24 bg-sacred-red">
              <div className="absolute inset-0 opacity-10">
                <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
              </div>
              <div className="relative z-10 max-w-4xl mx-auto text-center px-4">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2 }}
                >
                  <h2 className="text-4xl md:text-6xl text-warm-cream font-serif mb-8">Support the Mission</h2>
                  <p className="text-warm-cream/70 text-lg mb-12 max-w-2xl mx-auto"> Your contributions help us maintain the Peetham, run the Veda Patasala, and expand our social service activities. Become a part of this divine legacy.</p>
                  <button className="px-12 py-5 bg-warm-cream text-sacred-red font-ui text-sm tracking-[0.2em] uppercase font-bold hover:scale-105 transition-transform" onClick={() => goToDonatePage()}> Make a Donation</button>
                </motion.div>
              </div>
            </section>

            <div className="bg-neutral-900 overflow-hidden py-14 border-b border-warm-cream/5">
              <ScrollVelocity
                texts={['Sri Siddheswari Peetham • Courtallam • Silence is Peace • Mouna Swamy Mutt • Sanatana Dharma • ']}
                velocity={30}
                className="font-serif text-3xl italic text-warm-cream/20 mx-24 tracking-widest whitespace-nowrap"
                numCopies={4}
                parallaxClassName="overflow-hidden"
                scrollerClassName="whitespace-nowrap"
              />
            </div>
          </div>
        )}

      </div>
      {page !== 'admin' && <footer className="block w-full bg-neutral-900 pt-16 pb-16 px-4 border-t border-warm-cream/5">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6">
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src={logoImage} alt="Sri Siddheswari Peetham Logo" loading="lazy" className="w-[68px] h-[68px] object-contain" />
              <span className="font-serif text-2xl lg:text-3xl font-bold text-warm-cream tracking-tighter">
                SRI SIDDHESHWARI <span className="font-light italic opacity-50">PEETHAM</span>
              </span>
            </div>
            <p className="text-warm-cream/40 max-w-sm mb-6 leading-relaxed text-sm"> Devoted to Sanatana Dharma and the spiritual upliftment of all beings.</p>
            <div className="flex gap-3">
              <a href="https://www.facebook.com/people/Courtallam-Sri-Siddheshwari-Peetam-Mounaswamy-mutt/61576632191990/" target="_blank" rel="noopener noreferrer" className="w-9 h-9 border border-warm-cream/10 rounded-full flex items-center justify-center text-warm-cream/40 hover:text-sacred-red hover:border-sacred-red transition-all">
                <Facebook size={16} />
              </a>
              <a href="https://www.instagram.com/sri_siddheshwari_peetam" target="_blank" rel="noopener noreferrer" className="w-9 h-9 border border-warm-cream/10 rounded-full flex items-center justify-center text-warm-cream/40 hover:text-sacred-red hover:border-sacred-red transition-all">
                <Instagram size={16} />
              </a>
              <a href="https://www.youtube.com/@SriSiddeswaripeetham" target="_blank" rel="noopener noreferrer" className="w-9 h-9 border border-warm-cream/10 rounded-full flex items-center justify-center text-warm-cream/40 hover:text-sacred-red hover:border-sacred-red transition-all">
                <Youtube size={16} />
              </a>
              <a href="https://chat.whatsapp.com/CjrsFyJSZMHGIUG2ICwfLt?mode=ac_t" target="_blank" rel="noopener noreferrer" className="w-9 h-9 border border-warm-cream/10 rounded-full flex items-center justify-center text-warm-cream/40 hover:text-sacred-red hover:border-sacred-red transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              </a>
            </div>
          </div>

          {/* Peetham */}
          <div>
            <h4 className="font-ui text-[10px] tracking-[0.25em] uppercase text-spiritual-gold/80 font-semibold mb-4">Peetham</h4>
            <ul className="space-y-3">
              <li><a href="/" onClick={(e) => { e.preventDefault(); goToHomePage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Home</a></li>
              <li><a href="/about" onClick={(e) => { e.preventDefault(); goToAboutPage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">About</a></li>
              <li><a href="/peetha-paalithas" onClick={(e) => { e.preventDefault(); goToPeethaPaalithasPage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Peetha Paalithas</a></li>
              <li><a href="/visit" onClick={(e) => { e.preventDefault(); goToVisitPage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Visit</a></li>
              <li><a href="/contact" onClick={(e) => { e.preventDefault(); goToContactPage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Contact</a></li>
            </ul>
          </div>

          {/* Dharma */}
          <div>
            <h4 className="font-ui text-[10px] tracking-[0.25em] uppercase text-spiritual-gold/80 font-semibold mb-4">Dharma</h4>
            <ul className="space-y-3">
              <li><a href={swamiPath(0)} onClick={(e) => { e.preventDefault(); goToSwamiPage(0); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Swamiji</a></li>
              <li><a href="/teachings" onClick={(e) => { e.preventDefault(); if (page !== 'home') { pendingScrollTarget.current = '#teachings'; navigate('/'); } else document.querySelector('#teachings')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Teachings</a></li>
              <li><a href="/discourses" onClick={(e) => { e.preventDefault(); if (page !== 'home') { pendingScrollTarget.current = '#discourses'; navigate('/'); } else document.querySelector('#discourses')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Discourses</a></li>
              <li><a href="/deities" onClick={(e) => { e.preventDefault(); if (page !== 'home') { pendingScrollTarget.current = '#deities'; navigate('/'); } else document.querySelector('#deities')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Deities</a></li>
              <li><a href="/trideva" onClick={(e) => { e.preventDefault(); goToTridevaPage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Trideva</a></li>
            </ul>
          </div>

          {/* Sangha */}
          <div>
            <h4 className="font-ui text-[10px] tracking-[0.25em] uppercase text-spiritual-gold/80 font-semibold mb-4">Sangha</h4>
            <ul className="space-y-3">
              <li><a href="/calendar" onClick={(e) => { e.preventDefault(); if (page !== 'home') { pendingScrollTarget.current = '#calendar'; navigate('/'); } else document.querySelector('#calendar')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Calendar</a></li>
              <li><a href="/activities" onClick={(e) => { e.preventDefault(); goToActivitiesPage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Activities</a></li>
              <li><a href="/gallery" onClick={(e) => { e.preventDefault(); goToGalleryPage(); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Photo Gallery</a></li>
              <li><a href="/homam" onClick={(e) => { e.preventDefault(); if (page !== 'home') { pendingScrollTarget.current = '#homam'; navigate('/'); } else document.querySelector('#homam')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-warm-cream/40 hover:text-warm-cream/80 transition-colors text-sm">Homam</a></li>
              <li>
                <a href="/bookings"
                  onClick={(e) => { e.preventDefault(); navigate('/bookings'); }}
                  className="text-spiritual-gold/60 hover:text-spiritual-gold transition-colors text-sm font-semibold">{ONLINE_SERVICES ? 'My Bookings' : 'Book a Seva'}</a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="min-w-0">
            <h4 className="font-ui text-[10px] tracking-[0.25em] uppercase text-spiritual-gold/80 font-semibold mb-4">Contact</h4>
            <div className="space-y-4 text-warm-cream/40 text-sm">
              <div className="flex gap-2 items-start">
                <MapPin size={16} className="text-sacred-red mt-0.5 flex-shrink-0" />
                <span>Sri Siddheswari Peetham,<br />Courtallam - 627 802,<br />Tenkasi District, TN.</span>
              </div>
              <div className="flex gap-2 items-center">
                <Phone size={16} className="text-sacred-red flex-shrink-0" />
                <a href="tel:+919443184738" className="hover:text-warm-cream/80 transition-colors">+91 9443184738</a>
              </div>
              <div className="flex gap-2 items-center min-w-0">
                <Mail size={16} className="text-sacred-red flex-shrink-0" />
                <a href="mailto:feedback@srisiddheshwaripeetham.com" className="hover:text-warm-cream/80 transition-colors break-words min-w-0">feedback@srisiddheshwaripeetham.com</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="max-w-7xl mx-auto mt-12 pt-12 border-t border-warm-cream/5 text-center mb-2">
          <p className="text-warm-cream/20 font-ui text-[10px] tracking-widest uppercase">
            © {new Date().getFullYear()} Sri Siddheswari Peetham. 'All rights reserved.'
          </p>
        </div>
      </footer>}
    </div>
  );
}