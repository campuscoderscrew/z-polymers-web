type NewsPost = {
  slug: string;
  title: string;
  date: Date;
  summary: string;
  body: string;
};

const files = import.meta.glob('/src/content/news/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

function parse(path: string, raw: string): NewsPost {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`News post ${path} is missing frontmatter`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ['title', 'date', 'summary']) {
    if (!meta[key]) throw new Error(`News post ${path} is missing "${key}"`);
  }
  if (Number.isNaN(new Date(meta.date).getTime())) {
    throw new Error(`News post ${path} has an invalid date "${meta.date}" (use YYYY-MM-DD)`);
  }
  return {
    slug: path.split('/').pop()!.replace(/\.md$/, ''),
    title: meta.title,
    date: new Date(meta.date),
    summary: meta.summary,
    body: match[2].trim(),
  };
}

// UTC because "2026-11-08" parses as UTC midnight; local time would show the day before in the US.
const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const formatDate = (d: Date) => dateFormat.format(d);

export const news: NewsPost[] = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => b.date.getTime() - a.date.getTime());
