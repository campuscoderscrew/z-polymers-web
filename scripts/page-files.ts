/**
 * Writes one HTML file per page after the build, each with its own title, description and picture.
 * Apps that show link previews read only that file. They never run the site's code, so they never see <Seo>.
 * The file also names the scripts its page needs, so the browser fetches them together and not one after the other.
 * The words come from the <Seo> tag in each page, and from the news posts, so there is nothing to keep in step by hand.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { Plugin, Rollup } from 'vite';
import { parsePost } from '../src/lib/parsePost.ts';
import { seoTags, type SeoProps } from '../src/lib/seo.ts';

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Puts one page's tags in the HTML, in place of the fallback ones. `data-seo` marks them, so src/main.tsx can hand over to <Seo>. */
export function pageHtml(template: string, page: SeoProps, scripts: string[] = []): string {
  const { title, canonical, meta } = seoTags(page);
  const tags = [
    `<title>${escape(title)}</title>`,
    ...(canonical ? [`<link data-seo rel="canonical" href="${escape(canonical)}" />`] : []),
    ...meta.map(({ content, ...key }) => {
      const [[name, value]] = Object.entries(key);
      return `<meta data-seo ${name}="${value}" content="${escape(content)}" />`;
    }),
    ...scripts.filter((script) => !template.includes(script)).map((script) => `<link rel="modulepreload" crossorigin href="/${script}" />`),
  ];
  const bare = template.replace(/\s*<title>[\s\S]*?<\/title>/, '').replace(/\s*<(?:meta|link)\s+data-seo\b[^>]*>/g, '');
  // A function, because "$&" in a news title would mean something special in a plain replacement string.
  return bare.replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`);
}

/** The <Seo> values of one page file. Undefined for pages whose words are only known later, such as a news post. */
export function readSeo(source: string): SeoProps | undefined {
  const tag = source.match(/<Seo\b[\s\S]*?\/>/)?.[0] ?? '';
  const value = (name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  const title = value('title');
  const description = value('description');
  const [code] = `${title} ${description}`.match(/&#?\w+;/) ?? [];
  if (code) throw new Error(`<Seo title="${title}">: type the character itself, not "${code}". Link previews would show the code.`);
  return title && description ? { title, description, path: value('path'), noindex: /\snoindex\b/.test(tag) } : undefined;
}

/** A page's own script and the ones it imports. Empty for a page that is part of the main script. */
export function pageScripts(bundle: Rollup.OutputBundle, source: string): string[] {
  const own = Object.values(bundle).find((output) => output.type === 'chunk' && output.facadeModuleId?.endsWith(source));
  return own?.type === 'chunk' ? [own.fileName, ...own.imports] : [];
}

/** Every file to write: its name in dist/, what goes in it and the component that draws it. */
export function pageFiles(root: string): { file: string; page: SeoProps; source: string }[] {
  const read = (folder: string, end: string) =>
    readdirSync(join(root, folder))
      .filter((name) => name.endsWith(end))
      .map((name) => ({ name, source: readFileSync(join(root, folder, name), 'utf8') }));

  const files = read('src/pages', '.tsx').flatMap(({ name, source }) => {
    const page = readSeo(source);
    if (page && name === 'NotFound.tsx') return [{ file: '404.html', page, source: `src/pages/${name}` }];
    if (!page?.path) return [];
    return [{ file: page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`, page, source: `src/pages/${name}` }];
  });
  const posts = read('src/content/news', '.md').map(({ name, source }) => {
    const { slug, title, summary } = parsePost(name, source);
    return {
      file: `news/f/${slug}.html`,
      page: { title, description: summary, path: `/news/f/${encodeURIComponent(slug)}` },
      source: 'src/pages/NewsPost.tsx',
    };
  });
  return [...files, ...posts];
}

export default function writePageFiles(): Plugin {
  let root = '';
  let out = '';
  return {
    name: 'page-files',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      out = resolve(config.root, config.build.outDir);
    },
    writeBundle(_, bundle) {
      const template = readFileSync(join(out, 'index.html'), 'utf8');
      for (const { file, page, source } of pageFiles(root)) {
        mkdirSync(dirname(join(out, file)), { recursive: true });
        writeFileSync(join(out, file), pageHtml(template, page, pageScripts(bundle, source)));
      }
    },
  };
}
