import swamiGopuram from '../assets/home/hero-swami-logo.webp';
import asana from '../assets/gallery/datteshwarananda/seated-on-asana.webp';
import seated from '../assets/gallery/datteshwarananda/seated-portrait.webp';
import danda from '../assets/gallery/datteshwarananda/standing-with-danda.webp';
import kamandalu from '../assets/gallery/datteshwarananda/standing-with-kamandalu.webp';
import temple from '../assets/shared/courtallam-temple-gopuram-and-peetham-campus.webp';
import goSeva from '../assets/shared/go-seva-service-2.webp';

export type HeroLayout = 'v1' | 'v2' | 'v3';
export type ImageSide = 'left' | 'right' | 'full';
export type GradientStyle = 'full' | 'half' | 'minimal' | 'none';
export type CtaStyle = 'solid' | 'outline' | 'text';

export interface HeroSlide {
  id: string;
  /** "builtin:<key>" for a ready picture, or "/api/media/<id>" for an upload. */
  image: string;
  imageAlt: string;
  side: ImageSide;
  focus: 'top' | 'center' | 'bottom';
  gradient: GradientStyle;
  color1: string;
  color2: string;
  textColor: string;
  tagline: string;
  title: string;
  description: string;
  tags: string[];
  ctaOn: boolean;
  ctaLabel: string;
  ctaHref: string;
  ctaStyle: CtaStyle;
  ctaColor: string;
  ctaTextColor: string;
}

export const BUILTIN_IMAGES: Record<string, { label: string; src: string }> = {
  'swami-gopuram': { label: 'Swami with gopuram', src: swamiGopuram },
  'swamiji-asana': { label: 'Swamiji on asana', src: asana },
  'swamiji-seated': { label: 'Swamiji seated', src: seated },
  'swamiji-danda': { label: 'Swamiji with danda', src: danda },
  'swamiji-kamandalu': { label: 'Swamiji with kamandalu', src: kamandalu },
  temple: { label: 'Temple gopuram', src: temple },
  'go-seva': { label: 'Go Seva', src: goSeva },
};

export const imageSrc = (image: string) =>
  image.startsWith('builtin:') ? (BUILTIN_IMAGES[image.slice(8)]?.src ?? swamiGopuram) : image;

export const newSlide = (over: Partial<HeroSlide> = {}): HeroSlide => ({
  id: Math.random().toString(36).slice(2, 10),
  image: 'builtin:swami-gopuram', imageAlt: '', side: 'left', focus: 'center', gradient: 'half',
  color1: '#0a0a0a', color2: '#4a120c', textColor: '#fdfbf7',
  tagline: '', title: '', description: '', tags: [],
  ctaOn: false, ctaLabel: '', ctaHref: '/contact', ctaStyle: 'solid', ctaColor: '#a02d23', ctaTextColor: '#ffffff',
  ...over,
});

/** Shown when V3 is chosen before any slides have been saved. */
export const DEFAULT_SLIDES: HeroSlide[] = [
  newSlide({
    id: 'default-1', imageAlt: 'Swami seated in meditation before the temple gopuram',
    tagline: 'Established 1916 • Courtallam', title: 'Silence is the Greatest Speech',
    description: 'Founded by the revered Sri Mouna Swamy, the Peetham offers a serene space and spiritual guidance for sadhakas seeking Self-realisation.',
    tags: ['Meditation', 'Sri Vidya', 'Guru Parampara'], ctaOn: true, ctaLabel: 'Explore Peetham', ctaHref: '/about',
  }),
  newSlide({
    id: 'default-2', image: 'builtin:temple', imageAlt: 'Temple gopuram at the Peetham in Courtallam', side: 'right', color2: '#5a3a08',
    tagline: 'Plan your visit', title: 'Darshan at Courtallam',
    description: 'Find temple timings, directions and what to know before you come.',
    ctaOn: true, ctaLabel: 'Visit the Peetham', ctaHref: '/visit', ctaStyle: 'outline', ctaColor: '#f2cf7a',
  }),
  newSlide({
    id: 'default-3', image: 'builtin:go-seva', imageAlt: 'Cows cared for at the Goshala', color1: '#1c0f06', color2: '#6b3410',
    tagline: 'Go Seva', title: 'Support the Goshala',
    description: 'Help care for the cows at the Peetham.',
    ctaOn: true, ctaLabel: 'Donate', ctaHref: '/donate',
  }),
];
