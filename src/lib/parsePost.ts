export type NewsPost = {
  slug: string;
  title: string;
  date: Date;
  summary: string;
  body: string;
  /** Where the rest of the story is, with the words for its button. */
  link?: { href: string; label: string };
};

export function parsePost(path: string, raw: string): NewsPost {
  const match = raw.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`News post ${path} is missing frontmatter`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  for (const key of ['title', 'date', 'summary']) {
    if (!meta[key]) throw new Error(`News post ${path} is missing "${key}"`);
  }
  const date = new Date(meta.date);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== meta.date) {
    throw new Error(`News post ${path} has an invalid date "${meta.date}" (use YYYY-MM-DD)`);
  }
  if (Boolean(meta.link) !== Boolean(meta.linkLabel)) throw new Error(`News post ${path} needs both "link" and "linkLabel", or neither`);
  if (meta.link && !meta.link.startsWith('https://')) throw new Error(`News post ${path} has a link that doesn't start with https://`);
  return {
    slug: path.split(/[\\/]/).pop()!.replace(/\.md$/, ''),
    title: meta.title,
    date,
    summary: meta.summary,
    body: match[2].replace(/^## .*$/gm, '\n$&\n').trim(),
    ...(meta.link && { link: { href: meta.link, label: meta.linkLabel } }),
  };
}
