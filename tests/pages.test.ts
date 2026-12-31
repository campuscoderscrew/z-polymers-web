/** Draws every page to HTML, the way a visitor first gets it, and checks what the words and buttons promise. */
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { createElement, type ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createServer, type ViteDevServer } from 'vite';
import { pageFiles } from '../scripts/page-files.ts';
import { topicKeys } from '../src/lib/contact.ts';

const parts = [
  ...readdirSync('src/pages').map((name) => `src/pages/${name}`),
  'src/components/shared/Header.tsx',
  'src/components/shared/Footer.tsx',
];
/** Addresses a link may use for a form that starts empty. Any other wording has a purpose, so the form must know it. */
const PLAIN_CONTACT = /^contact( us| page)?$/i;
const NAMES_A_FILE = /\bdata sheet\b|\bpdf\b/i;

let server: ViteDevServer;
const drawn = new Map<string, string>();

before(async () => {
  // Two pages ask the browser something first: is motion turned off, and did this page just reload?
  Object.assign(globalThis, {
    window: { matchMedia: () => ({ matches: false }) },
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  });
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  for (const part of parts) {
    const { default: Part } = (await server.ssrLoadModule(`/${part}`)) as { default: ComponentType };
    drawn.set(part, renderToString(createElement(MemoryRouter, null, createElement(Part))));
  }
});
after(() => server.close());

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1].replace(/&amp;/g, '&');

const links = () =>
  [...drawn].flatMap(([part, html]) =>
    [...html.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)].map(([, tag, inside]) => ({
      part,
      words: attribute(tag, 'aria-label') ?? plain(inside),
      to: attribute(tag, 'href') ?? '',
    })),
  );

test('links with the same words open the same place', () => {
  const first = new Map<string, { part: string; to: string }>();
  for (const { part, words, to } of links()) {
    const earlier = first.get(words.toLowerCase());
    if (!earlier) first.set(words.toLowerCase(), { part, to });
    else assert.equal(to, earlier.to, `"${words}" in ${part} and ${earlier.part} open different places. Change the words or the address.`);
  }
});

test('links open what they name', () => {
  const pages = pageFiles(process.cwd()).map(({ page }) => page.path);
  const ids = new Set([...drawn.values()].flatMap((html) => [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)));
  for (const { part, words, to } of links()) {
    assert.ok(!to.startsWith('http:'), `"${words}" in ${part} opens ${to}. Use https.`);
    if (!to.startsWith('/')) continue;
    const { pathname, searchParams, hash } = new URL(to, 'https://z-polymers.com');
    const where = `"${words}" in ${part} opens ${to}`;
    assert.ok(pages.includes(pathname) || existsSync(`public${pathname}`), `${where}, which does not exist`);
    if (hash) assert.ok(ids.has(hash.slice(1)), `${where}, but no page has a part with id="${hash.slice(1)}"`);
    // A news post may talk about a data sheet without being one.
    if (NAMES_A_FILE.test(words) && !pathname.startsWith('/news/')) assert.match(pathname, /^\/downloads\//, `${where}, not a file`);
    if (pathname !== '/contact') continue;
    const topic = searchParams.get('topic');
    if (topic === null) assert.match(words, PLAIN_CONTACT, `${where} with nothing filled in. Add ?topic=, so the form knows why they came`);
    else assert.ok(topicKeys.includes(topic), `${where}, but the form has no topic "${topic}". Use one of: ${topicKeys.join(', ')}`);
  }
});

test('every video can be paused', () => {
  const videos = [...drawn].flatMap(([part, html]) => [...html.matchAll(/<video\b[^>]*>/g)].map(([tag]) => ({ part, tag })));
  assert.ok(videos.length > 0);
  for (const { part, tag } of videos) assert.match(tag, /\scontrols(?:=|\s|>)/, `${part}: a video has no pause button. Add controls.`);
});

test('a page has one filled button for each place it sends people', () => {
  for (const [part, html] of drawn) {
    const filled = [...html.matchAll(/<a\b[^>]*>/g)].filter(([tag]) => /\bbg-steel\b/.test(attribute(tag, 'class') ?? '')).map(([tag]) => attribute(tag, 'href'));
    const twice = filled.filter((to, i) => filled.indexOf(to) !== i);
    assert.deepEqual(twice, [], `${part}: two filled buttons open the same place, so neither stands out. Make one variant="outline".`);
  }
});
