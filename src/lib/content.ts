import { getCollection, type CollectionEntry } from 'astro:content';

export type LogItem = CollectionEntry<'logs'>['data'];
export type ArchiveItem = CollectionEntry<'archives'>['data'];
export type BlogItem = CollectionEntry<'blogs'>['data'];

export const ARCHIVE_FILTERS = [
  { id: 'all', label: 'ALL' },
  { id: 'music', label: 'MUSIC' },
  { id: 'video', label: 'VIDEO' },
  { id: 'works', label: 'WORKS' },
  { id: 'paper', label: 'PAPER' },
  { id: 'talk', label: 'CONF.' },
] as const;

const SOCIAL_ICON_RULES: ReadonlyArray<{ keywords: readonly string[]; iconClass: string }> = [
  { keywords: ['twitter', 'x.com'], iconClass: 'fa-brands fa-x-twitter' },
  { keywords: ['github'], iconClass: 'fa-brands fa-github' },
  { keywords: ['instagram'], iconClass: 'fa-brands fa-instagram' },
  { keywords: ['youtube'], iconClass: 'fa-brands fa-youtube' },
  { keywords: ['soundcloud'], iconClass: 'fa-brands fa-soundcloud' },
  { keywords: ['note'], iconClass: 'fa-solid fa-book-open' },
];

/**
 * Maps a social profile URL to its corresponding Font Awesome icon class.
 */
export function getSocialIconClass(url: string): string {
  const matched = SOCIAL_ICON_RULES.find((rule) =>
    rule.keywords.some((keyword) => url.includes(keyword)),
  );
  return matched ? matched.iconClass : 'fa-solid fa-link';
}

/**
 * Formats an ISO `YYYY-MM-DD` date string as `YYYY.MM.DD`.
 */
export function formatDotDate(isoDate: string): string {
  return isoDate.replaceAll('-', '.');
}

function compareByDateDescThenOrder(
  a: { date: string; order: number },
  b: { date: string; order: number },
): number {
  const dateDiff = b.date.localeCompare(a.date);
  return dateDiff !== 0 ? dateDiff : a.order - b.order;
}

/**
 * Returns log entries sorted newest-first, preserving JSON order for same-day items.
 */
export async function getLogs(): Promise<LogItem[]> {
  const entries = await getCollection('logs');
  return entries.map((entry) => entry.data).sort(compareByDateDescThenOrder);
}

/**
 * Returns archive items in the explicit display order defined in `src/data/archives.json`.
 */
export async function getArchives(): Promise<ArchiveItem[]> {
  const entries = await getCollection('archives');
  return entries.map((entry) => entry.data).sort((a, b) => a.order - b.order);
}

/**
 * Returns blog link entries sorted newest-first.
 */
export async function getBlogs(): Promise<BlogItem[]> {
  const entries = await getCollection('blogs');
  return entries.map((entry) => entry.data).sort(compareByDateDescThenOrder);
}

/**
 * Returns social profile URLs in the explicit display order defined in `src/data/social.json`.
 */
export async function getSocialLinks(): Promise<string[]> {
  const entries = await getCollection('social');
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => a.order - b.order)
    .map((item) => item.url);
}
