/**
 * Gallery album registry.
 *
 * Images are discovered from the filesystem with `import.meta.glob`, so adding
 * photographs to an album is a matter of dropping files into its folder — no
 * code change needed. To add a brand new album (e.g. a festival or event),
 * create `src/assets/gallery/<slug>/` , drop the photos in, and add one entry
 * to ALBUM_META below.
 */

export type AlbumCategoryId = 'parampara' | 'peetham' | 'deities' | 'seva' | 'events';

export interface GalleryImage {
  src: string;
  caption: string;
}

export interface GalleryAlbum {
  slug: string;
  title: string;
  subtitle: string;
  category: AlbumCategoryId;
  /** Free-text occasion / period shown on the album card, e.g. "Aradhana Mahotsavam 2024". */
  occasion?: string;
  cover: string;
  images: GalleryImage[];
}

export const ALBUM_CATEGORIES: { id: AlbumCategoryId; label: string }[] = [
  { id: 'parampara', label: 'Guru Parampara' },
  { id: 'events', label: 'Events & Utsavams' },
  { id: 'deities', label: 'Deities & Shrines' },
  { id: 'peetham', label: 'Peethams & Temples' },
  { id: 'seva', label: 'Seva & Activities' },
];

// ── Image sources ────────────────────────────────────────────────────────────
// Each glob is eager so the URLs resolve at build time and Vite fingerprints them.
// Vite requires the options argument to be an inline object literal.
const gallerySources = import.meta.glob<string>('../assets/gallery/*/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
const deitySources = import.meta.glob<string>('../assets/deities/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
const activitySources = import.meta.glob<string>('../assets/activities/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
const lineageSources = import.meta.glob<string>('../assets/guru-lineage/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
const paalithaSources = import.meta.glob<string>(
  '../assets/peetha-paalithas/*.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default' }
);

/** Turns `sri-raja-rajeswari-exact.png` into `Sri Raja Rajeswari`. */
const captionFromFilename = (fileName: string) =>
  fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b(exact|final|new|updated|card|elaborate|\d+)\b/gi, '')
    .trim()
    .replace(/\s{2,}/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Photograph';

const fileNameOf = (path: string) => path.split('/').pop() ?? path;
const folderOf = (path: string) => path.split('/').slice(-2, -1)[0] ?? '';

interface AlbumMeta {
  slug: string;
  title: string;
  subtitle: string;
  category: AlbumCategoryId;
  occasion?: string;
  /** Where the photographs come from. */
  source:
    | { kind: 'gallery-folder'; folder: string }
    | { kind: 'modules'; modules: Record<string, string> };
  /** Caption style — indexed captions suit archive scans with meaningless filenames. */
  captions: 'index' | 'filename';
  /** Filename (or fragment) to prefer as the album cover. */
  cover?: string;
}

const ALBUM_META: AlbumMeta[] = [
  {
    slug: 'present-swamiji',
    title: 'Present Swamiji',
    subtitle:
      'Darshan of H.H. Sri Siddheswarananda Bharati Swamiji — pooja, padayatra, discourse and daily life at the Peetham.',
    category: 'parampara',
    occasion: 'Peetham Archives',
    source: { kind: 'gallery-folder', folder: 'present-swamiji' },
    captions: 'index',
    cover: 'img-0044',
  },
  {
    slug: 'sri-datteshwarananda-bharati',
    title: 'Sri Datteshwarananda Bharati Swamy',
    subtitle: 'Portraits of H.H. Sri Datteshwarananda Bharati Swamy.',
    category: 'parampara',
    source: { kind: 'gallery-folder', folder: 'datteshwarananda' },
    captions: 'filename',
    cover: 'seated-on-asana',
  },
  {
    slug: 'peethadhipathis',
    title: 'Peethadhipathi Parampara',
    subtitle:
      'The unbroken lineage of Peethadhipathis who have graced the seat of Sri Siddheswari Peetham.',
    category: 'parampara',
    occasion: 'Peetham Archives',
    source: { kind: 'gallery-folder', folder: 'peethadhipathis' },
    captions: 'index',
    cover: 'picture0034',
  },
  {
    slug: 'guru-lineage',
    title: 'Gurus of the Lineage',
    subtitle:
      'Portraits and sacred sites of Sri Mouna Swamy, Sri Vimalananda Bharati, Sri Trivikrama Ramananda Bharati and the Acharyas who followed.',
    category: 'parampara',
    source: { kind: 'modules', modules: lineageSources },
    captions: 'filename',
    cover: 'mouna-swami-portrait-1',
  },
  {
    slug: 'deities-and-shrines',
    title: 'Deities & Shrines',
    subtitle:
      'The presiding deities of the Peetham — Sri Raja Rajeswari, Pratyangira Devi, Kala Bhairava, Naadi Ganapathi and more.',
    category: 'deities',
    source: { kind: 'modules', modules: deitySources },
    captions: 'filename',
    cover: 'sri-raja-rajeswari',
  },
  {
    slug: 'seva-and-activities',
    title: 'Seva & Activities',
    subtitle:
      'Annadanam, homams, the Vedic library, go-seva and the dharmic services carried out through the year.',
    category: 'seva',
    source: { kind: 'modules', modules: activitySources },
    captions: 'filename',
    cover: 'annadanam',
  },
  {
    slug: 'peethams-and-temples',
    title: 'Peethams & Temples',
    subtitle:
      'Temples and institutions under the care of Sri Siddheswari Peetham across Andhra Pradesh and Telangana.',
    category: 'peetham',
    source: { kind: 'modules', modules: paalithaSources },
    captions: 'filename',
    cover: 'omkara-kshethram',
  },
];

const buildImages = (meta: AlbumMeta): GalleryImage[] => {
  const entries =
    meta.source.kind === 'gallery-folder'
      ? Object.entries(gallerySources).filter(
          ([path]) => folderOf(path) === (meta.source as { folder: string }).folder
        )
      : Object.entries(meta.source.modules);

  return entries
    .sort(([a], [b]) => fileNameOf(a).localeCompare(fileNameOf(b), undefined, { numeric: true }))
    .map(([path, src], i) => ({
      src,
      caption:
        meta.captions === 'index'
          ? `${meta.title} — ${i + 1}`
          : captionFromFilename(fileNameOf(path)),
    }));
};

export const GALLERY_ALBUMS: GalleryAlbum[] = ALBUM_META.map((meta) => {
  const images = buildImages(meta);
  const cover =
    (meta.cover && images.find((img) => img.src.includes(meta.cover!))?.src) ??
    images[0]?.src ??
    '';
  return {
    slug: meta.slug,
    title: meta.title,
    subtitle: meta.subtitle,
    category: meta.category,
    occasion: meta.occasion,
    cover,
    images,
  };
}).filter((album) => album.images.length > 0);

export const TOTAL_PHOTO_COUNT = GALLERY_ALBUMS.reduce(
  (sum, album) => sum + album.images.length,
  0
);

export const findAlbum = (slug: string | null | undefined) =>
  GALLERY_ALBUMS.find((album) => album.slug === slug);
