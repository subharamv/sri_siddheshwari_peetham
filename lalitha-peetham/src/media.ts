// Images used across the site, plus credits for the ones sourced from Wikimedia Commons.
// Commons files were downloaded at web size (src/assets/web) rather than hot-linked.
import ammavaru from './assets/lalitha-ammavaru.jpg';
import tripuraSundari from './assets/lalitha-tripura-sundari.jpg';
import lalithaDevi1 from './assets/lalitha-devi-1.jpg';
import lalithaDevi2 from './assets/lalitha-devi-2.jpg';
import peethamAlankaram from './assets/peetham-alankaram.webp';
import peethamAshram from './assets/peetham-ashram.webp';
import lalithaKameswari from './assets/lalitha-kameswari.webp';
import mahaMeruDeepam from './assets/maha-meru-deepam.webp';
import shivaKameswara from './assets/shiva-kameswara.webp';
import narasimha from './assets/narasimha.webp';
import anjaneya from './assets/anjaneya.webp';
import venkateswara from './assets/web/venkateswara.webp';
import durga from './assets/web/durga.webp';
import lakshmi from './assets/web/lakshmi.webp';
import saraswathi from './assets/web/saraswathi.webp';
import parvathi from './assets/web/parvathi.webp';
import saibaba from './assets/web/saibaba.webp';
import ayyappa from './assets/web/ayyappa.webp';
import deepmala from './assets/web/deepmala.webp';

export type Pic = { img: string; cap: string; pos?: string };

export const HERO_SLIDES: Pic[] = [
  { img: ammavaru, cap: 'Sri Lalitha Ammavaru' },
  { img: peethamAlankaram, cap: 'Ammavari Alankaram' },
  { img: tripuraSundari, cap: 'Sri Lalitha Tripura Sundari' },
  { img: lalithaKameswari, cap: 'Sri Lalitha Kameswari' },
  { img: lalithaDevi1, cap: 'Sri Lalitha Kameswari' },
  { img: lalithaDevi2, cap: 'Sri Chakra Raja Nilaya' },
];

/** Keyed by the deity `name` in data.ts DEITIES. `pos` is the CSS object-position for the crop. */
export const DEITY_IMAGES: Record<string, Pic> = {
  'Sri Lalitha Devi': { img: tripuraSundari, cap: 'Sri Lalitha Devi', pos: 'top' },
  'Lord Shiva': { img: shivaKameswara, cap: 'Sri Kameswara', pos: 'center' },
  'Lord Venkateswara': { img: venkateswara, cap: 'Sri Venkateswara with Sridevi & Bhudevi', pos: '45% 60%' },
  'Sri Lakshmi Narasimha': { img: narasimha, cap: 'Sri Lakshmi Narasimha', pos: 'center' },
  'Sri Anjaneya Swamy': { img: anjaneya, cap: 'Sri Anjaneya Swamy', pos: 'center' },
  'Sri Durga Devi': { img: durga, cap: 'Sri Durga Devi', pos: 'top' },
  'Sri Lakshmi Devi': { img: lakshmi, cap: 'Sri Lakshmi Devi', pos: 'top' },
  'Sri Saraswathi Devi': { img: saraswathi, cap: 'Sri Saraswathi Devi', pos: 'top' },
  'Sri Parvathi Devi': { img: parvathi, cap: 'Sri Parvathi Devi', pos: 'top' },
  'Sri Ayyappa Swamy': { img: ayyappa, cap: 'Sri Ayyappa Swamy temple', pos: 'center' },
  'Sri Saibaba': { img: saibaba, cap: 'Sri Shirdi Sai Baba', pos: 'top' },
};

export const GALLERY_TOP: Pic[] = [
  { img: peethamAshram, cap: 'Lalitha Peetam, Sri Dattatreya Ashram' },
  { img: peethamAlankaram, cap: 'Ammavari Alankaram' },
  { img: mahaMeruDeepam, cap: 'Maha Meru Deepa Aradhana' },
  { img: lalithaKameswari, cap: 'Sri Lalitha Kameswari' },
  { img: deepmala, cap: 'Deepa Stambhas at the temple courtyard' },
  { img: ammavaru, cap: 'Sri Lalitha Ammavaru' },
];

export const GALLERY_BOTTOM: Pic[] = [
  { img: lakshmi, cap: 'Sri Lakshmi Devi' },
  { img: shivaKameswara, cap: 'Sri Kameswara' },
  { img: saraswathi, cap: 'Sri Saraswathi Devi' },
  { img: anjaneya, cap: 'Sri Anjaneya Swamy' },
  { img: durga, cap: 'Sri Durga Devi' },
  { img: narasimha, cap: 'Sri Lakshmi Narasimha' },
  { img: parvathi, cap: 'Shiva, Parvathi & Ganesha' },
];

const COMMONS = 'https://commons.wikimedia.org/wiki/';
export const IMAGE_CREDITS: { what: string; file: string; author: string; license: string }[] = [
  { what: 'Sri Venkateswara', file: 'File:Idols of Lord venkateswara with sridevi and bhudevi at akasa ganga, Tirumala.jpg', author: 'K.Venkataramana', license: 'CC0' },
  { what: 'Durga', file: 'File:Durga by Raja Ravi Varma.jpg', author: 'Raja Ravi Varma', license: 'Public domain' },
  { what: 'Lakshmi', file: 'File:Raja Ravi Varma, Goddess Lakshmi, 1896.jpg', author: 'Raja Ravi Varma', license: 'Public domain' },
  { what: 'Saraswati', file: 'File:Goddess Saraswati by Raja Ravi Varma, 1896.jpg', author: 'Raja Ravi Varma', license: 'Public domain' },
  { what: 'Shiva, Parvati & Ganesha', file: 'File:Shiva Parvati Ganesha.jpg', author: 'Raja Ravi Varma', license: 'Public domain' },
  { what: 'Shirdi Sai Baba', file: 'File:Shirdi Sai Baba 3.jpg', author: 'Unknown author', license: 'Public domain' },
  { what: 'Ayyappa Swamy Temple, Dwarapudi', file: 'File:Ayyappa Swamy Temple Dwarapudi.jpg', author: 'Ch Maheswara Raju', license: 'CC BY-SA 4.0' },
  { what: 'Temple courtyard, Walawal', file: 'File:Deepmala at temple courtyard, Walawal.jpg', author: 'Art Projects MKCL KF', license: 'CC BY-SA 4.0' },
].map(c => ({ ...c, file: COMMONS + encodeURI(c.file.replace(/ /g, '_')) }));
