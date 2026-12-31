import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { build, type Rollup } from 'vite';
import { pageFiles, pageHtml, pageScripts, readSeo } from '../scripts/page-files.ts';
import { SITE, seoTags } from '../src/lib/seo.ts';

const files = pageFiles(process.cwd());
const template = readFileSync('index.html', 'utf8');
const router = readFileSync('src/router.tsx', 'utf8');
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));

test('every address in the router has its own HTML file, or a redirect on the host', () => {
  const addresses = [...router.matchAll(/path:\s*['"`]([^'"`]+)/g)].map(([, path]) => path);
  assert.ok(addresses.length > 9);
  const redirects = vercel.redirects.map(({ source }: { source: string }) => source);
  const written = files.map(({ page }) => page.path);
  for (const address of addresses.filter((a) => a !== '*' && !a.includes(':'))) {
    assert.ok(
      written.includes(address) || redirects.includes(address),
      `${address} has no HTML file, so a shared link shows no title or picture. Give its page <Seo title="..." description="..." path="${address}" /> with plain text in quotes.`,
    );
  }
  assert.ok(files.some(({ file }) => file === '404.html'));
});

test('every page describes itself in its own words, with a picture that exists', () => {
  const seen = new Map<string, string>();
  for (const { file, page } of files) {
    const html = pageHtml(template, page);
    const { title } = seoTags(page);
    for (const words of [title, page.description]) {
      assert.equal(seen.get(words), undefined, `${file} and ${seen.get(words)} both say "${words}"`);
      seen.set(words, file);
    }
    for (const tag of ['<title>', 'name="description"', 'property="og:title"', 'property="og:description"', 'property="og:image"']) {
      assert.equal(html.split(tag).length, 2, `${file} needs exactly one ${tag}`);
    }
    const image = html.match(/property="og:image" content="([^"]+)"/)![1];
    assert.ok(existsSync(`public${image.replace(SITE, '')}`), `${file}: ${image} does not exist`);
  }
});

test('fallback tags are replaced, however the HTML is laid out', () => {
  const spread = template.replaceAll('<meta data-seo ', '<meta\n      data-seo\n      ');
  assert.notEqual(spread, template);
  const html = pageHtml(spread, { title: 'T', description: 'D' });
  assert.equal(html.split('name="description"').length, 2);
});

test('titles with quotes, tags or dollar signs stay plain text', () => {
  const html = pageHtml(template, { title: `"R&D" <script>alert(1)</script> $& $'`, description: `A "quoted" line` });
  assert.ok(html.includes('<title>&quot;R&amp;D&quot; &lt;script&gt;alert(1)&lt;/script&gt; $&amp; $\' | Z-Polymers</title>'));
  assert.ok(html.includes('content="A &quot;quoted&quot; line"'));
  assert.equal(html.split('</head>').length, 2);
});

test('a page whose words are only known later is not guessed at', () => {
  assert.equal(readSeo('<Seo title={post.title} description={post.summary} />'), undefined);
});

test('a character written as code is refused, because a link preview would show the code', () => {
  assert.throws(() => readSeo('<Seo title="News &amp; resources" description="d" />'), /&amp;/);
  assert.equal(readSeo('<Seo title="News & resources" description="d" />')?.title, 'News & resources');
});

test('every page that loads its own script names it in the HTML, so the browser fetches both at once', async () => {
  const { output } = (await build({ logLevel: 'error', build: { write: false } })) as Rollup.RollupOutput;
  const bundle = Object.fromEntries(output.map((part) => [part.fileName, part]));
  const loadedLate = [...router.matchAll(/import\('\.\/pages\/(\w+)'\)/g)].map(([, name]) => `src/pages/${name}.tsx`);
  assert.ok(loadedLate.length > 5);
  for (const { file, page, source } of files) {
    const scripts = pageScripts(bundle, source);
    assert.equal(scripts.length > 0, loadedLate.includes(source), `${file}: ${scripts.length} scripts found for ${source}`);
    const html = pageHtml('<script src="/assets/main.js"></script></head>', page, [...scripts, 'assets/main.js']);
    for (const script of scripts) assert.ok(html.includes(`<link rel="modulepreload" crossorigin href="/${script}" />`), `${file} doesn't name ${script}`);
    assert.equal(html.split('assets/main.js').length, 2, 'a script the page already loads is not named twice');
  }
});
