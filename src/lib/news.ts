import { parsePost, type NewsPost } from './parsePost';

const files = import.meta.glob('/src/content/news/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

// UTC because "2026-11-08" parses as UTC midnight; local time would show the day before in the US.
const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const formatDate = (d: Date) => dateFormat.format(d);

export const news: NewsPost[] = Object.entries(files)
  .map(([path, raw]) => parsePost(path, raw))
  .sort((a, b) => b.date.getTime() - a.date.getTime());
