// Web addresses of the swami pages, in lineage order: /swami/<slug>
export const SWAMI_SLUGS = [
  'sri-mouna-swamy',
  'sri-vimalananda-bharathi',
  'sri-trivikrama-ramananda-bharathi',
  'sri-sivachidananda-bharathi-swamy',
  'sri-siddheswarananda-bharati-swamy',
  'sri-datteshwarananda-bharati',
];

export const swamiPath = (index: number) => `/swami/${SWAMI_SLUGS[index] ?? SWAMI_SLUGS[0]}`;

/** Accepts the name address and the older numbered one (/swami/5). */
export const swamiIndexFromPath = (path: string) => {
  const part = path.match(/^\/swami\/([\w-]+)\/?$/)?.[1] ?? '';
  const index = /^\d+$/.test(part) ? Number(part) : SWAMI_SLUGS.indexOf(part);
  return index >= 0 && index < SWAMI_SLUGS.length ? index : 0;
};
