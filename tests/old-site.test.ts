/** The previous z-polymers.com has been online for years, so search engines and other sites link to its pages. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pageFiles, sitemap } from '../scripts/page-files.ts';
import { movedPages } from '../src/lib/oldAddresses.ts';
import { parsePost } from '../src/lib/parsePost.ts';
import { SITE } from '../src/lib/seo.ts';

/** Every address in its sitemap, read on December 31, 2026. */
const OLD_SITE = [
  '/',
  '/about',
  '/applications',
  '/careers',
  '/contact',
  '/news',
  '/product-info',
  '/product-specs',
  '/news/f/affoa-bridges-gap-helping-z-polymers-prototype-ultra-fine-fabric',
  '/news/f/affoa-names-nuream-and-z-polymers-the-new-awardees-of-the-product',
  '/news/f/awardees-of-product-accelerator-for-functional-fabrics---affoa',
  '/news/f/commercial-outcomes-from-consumer-3d-printers---asme',
  '/news/f/dynamism-is-now-offering-z-polymers-tullomer%E2%84%A2-filament',
  '/news/f/join-us-at-rapid-tct---la',
  '/news/f/lt-governor-karyn-polito-visits-umass-ihub-z-polymers',
  '/news/f/podcast-commercial-results-with-consumer-3d-printers',
  '/news/f/polymer-science-and-textile-problem-solving',
  '/news/f/white-house-ostp-visits-with-z-polymers-at-umass-lowell',
  '/news/f/z-polymers-engages-with-local-students-during-stem-week',
  '/news/f/z-polymers-successfully-graduated-from-cdl-program',
];

const files = pageFiles(process.cwd());
const pages = files.flatMap(({ page }) => (page.path ? [page.path] : []));
const redirects: { source: string; destination: string }[] = JSON.parse(readFileSync('vercel.json', 'utf8')).redirects;
/** Reads a source the way the host does: ":name(pattern)" stands for anything that fits the pattern. */
const matches = (source: string, address: string) => new RegExp(`^${source.replace(/:\w+(\([^)]*\))/g, '$1')}$`).test(address);
const redirectFor = (address: string) => redirects.find(({ source }) => matches(source, address))?.destination;

test('every address of the previous site still opens something', () => {
  for (const address of OLD_SITE) {
    const to = redirectFor(address) ?? address;
    assert.ok(to.startsWith('https://') || pages.includes(to), `${address} leads to ${to}, which does not exist. Add a page, or a redirect in vercel.json`);
  }
});

test('a redirect never hides a page or leads to another redirect', () => {
  for (const page of pages) assert.equal(redirectFor(page), undefined, `${page} exists, but a redirect in vercel.json sends visitors away from it`);
  for (const { source, destination } of redirects) assert.equal(redirectFor(destination), undefined, `${source} is sent on twice`);
});

test('the host and the router send old addresses to the same page', () => {
  for (const [from, to] of Object.entries(movedPages)) {
    // Some browsers and servers write "™" as "%E2%84%A2".
    for (const address of [from, encodeURI(from)]) assert.equal(redirectFor(address), to, `${address} in vercel.json`);
  }
});

test('a news story from somewhere else still links to it', () => {
  const stories = {
    'affoa-bridges-gap-helping-z-polymers-prototype-ultra-fine-fabric': 'www.sme.org',
    'affoa-names-nuream-and-z-polymers-the-new-awardees-of-the-product': 'www.prnewswire.com',
    'awardees-of-product-accelerator-for-functional-fabrics---affoa': 'affoa.org',
    'dynamism-is-now-offering-z-polymers-tullomer-filament': 'www.businesswire.com',
    'podcast-commercial-results-with-consumer-3d-printers': 'www.asme.org',
    'z-polymers-successfully-graduated-from-cdl-program': 'creativedestructionlab.com',
  };
  for (const [slug, host] of Object.entries(stories)) {
    const file = `src/content/news/${slug}.md`;
    const { body, link } = parsePost(file, readFileSync(file, 'utf8'));
    assert.ok(`${link?.href} ${body}`.includes(`https://${host}/`), `${file} no longer links to ${host}`);
  }
});

test('search engines get a list of every page, and only of pages they may show', () => {
  const xml = sitemap(files.map(({ page }) => page));
  const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, address]) => address);
  assert.deepEqual(listed, pages.map((path) => SITE + path));
  assert.equal(sitemap([{ title: 'T', description: 'D', path: '/hidden', noindex: true }]).includes('<loc>'), false);
  assert.match(readFileSync('public/robots.txt', 'utf8'), new RegExp(`^Sitemap: ${SITE}/sitemap\\.xml$`, 'm'));
});
