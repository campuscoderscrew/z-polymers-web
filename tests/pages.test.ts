/** Draws every page to HTML, the way a visitor first gets it, and checks what the words and buttons promise. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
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

test('a label above a heading adds something the page title has not said', () => {
  for (const [part, html] of drawn) {
    const page = html.match(/aria-current="page"[^>]*>([^<]+)/)?.[1];
    const labels = [...html.matchAll(/<p class="type-label[^>]*>([^<]+)<\/p>/g)].map(([, label]) => label);
    assert.ok(!page || !labels.includes(page), `${part}: a section is labeled "${page}", which is already the title of the page. Remove the label.`);
  }
});

/** What Z-Polymers asked the site to say, and where. A redesign may move these. Nothing may drop them. */
const ASKED_FOR: [what: string, parts: string[], wanted: RegExp][] = [
  ['both products are on Home', ['Home'], /Filament for 3D printing.*Fiber for textiles/],
  ['reinforcement is the most economical way', ['Home', 'Material', 'ZCad'], /most economical way to make continuous-fiber-strength parts on stock, open-source hardware/],
  ['the outgassing claim has its approved limit', ['Home', 'Applications'], /of any commercially available 3D printed polymer/],
  ['heat deflection temperature is 180 °C', ['Home', 'Material'], /Heat deflection temperature 180 °C/],
  ['the strength comparison is public', ['Home', 'Material'], /250 MPa PEI GF30 145 PEEK CF20 126 PEEK 100/],
  ['the reinforcement chart shows averages', ['ZCad'], /111 MPa.*140 MPa.*168 MPa.*137 MPa.*Average tensile strength/],
  ['the strength next to steel is about the fiber', ['Fiber'], /6 times stronger than common steel/],
  ['the founder and the Innovation Hub', ['Home', 'About'], /founded by Mike Zimmerman, PhD.*UMass Lowell Innovation Hub/],
  ['the weight next to steel is "about" one sixth', ['Home'], /about 1\/6 the weight of steel/],
  ['pure parts and reinforced parts need different printers', ['Home'], /325 °C to 350 °C and a bed at 120 °C.*300 °C nozzle and a 110 °C bed/],
  ['the three partners', ['Home', 'About'], /Our partners in growth AFFOA Advanced Functional Fabrics of America UMass Lowell Innovation Hub UMass Lowell/],
  ['the address is Suite 103', ['Contact'], /110 Canal Street, Suite 103/],
];
const LINKS_ASKED_FOR: [what: string, parts: string[], to: string][] = [
  ['the free Z-CAD app', ['Home', 'ZCad'], 'https://z-cad.com'],
  ['printing guides and profiles are on Z-CAD', ['Material', 'Resources'], 'https://z-cad.com/docs'],
  ['the outgassing study is a download', ['Home', 'Material', 'Resources'], '/downloads/lund-tullomer-outgassing-2025.pdf'],
  ['the chemical table is a download', ['Material', 'Resources'], '/downloads/tullomer-chemical-resistance-v1.pdf'],
  ['the 50 g sample', ['WhereToBuy'], 'https://www.dynamism.com/material/material-brands/z-polymers/z-polymers-tullomer-50g.html'],
  ['5 m lengths', ['WhereToBuy'], 'https://3dprintingcanada.com/products/z-polymers-tullomer-high-strength-filament-1-75mm-5-metres'],
  ['messages go to the info inbox', ['Contact'], 'mailto:info@z-polymers.com'],
];

test('the site still says what Z-Polymers asked for', () => {
  const page = (name: string) => drawn.get(`src/pages/${name}.tsx`) ?? assert.fail(`There is no page called ${name}`);
  for (const [what, parts, wanted] of ASKED_FOR) {
    for (const part of parts) assert.match(plain(page(part)), wanted, `${part} no longer says it: ${what}`);
  }
  for (const [what, parts, to] of LINKS_ASKED_FOR) {
    for (const part of parts) assert.ok(page(part).includes(`href="${to}"`), `${part} no longer links to ${to}: ${what}`);
  }
  for (const [part, html] of drawn) {
    if (!part.endsWith('/Fiber.tsx')) assert.doesNotMatch(plain(html), /times (?:stronger|the strength).{0,20}steel/i, `${part}: only the fiber is compared with steel this way`);
  }
  assert.ok(page('Resources').includes('/8T_hWH_OKig/'), 'Resources lost the 3D Printing Canada video');
  assert.ok(page('Fiber').includes('/cSQTCAYllfw/'), 'Fiber lost the video that z-polymers.com shows under "Stronger than steel"');
});

test('text follows the sizes and spacing in the Z-Polymers brand guide', () => {
  const styles = readFileSync('src/styles/global.css', 'utf8');
  const wanted = {
    'type-hero': ['weight: 600', '48–62px', 'line-height: 1.1;'],
    'type-section': ['weight: 500', '30–38px', 'line-height: 1.2;'],
    'type-card': ['weight: 600', '18–22px', 'line-height: 1.3;'],
    'type-label': ['weight: 600', '0.8125rem', 'letter-spacing: 0.14em', 'uppercase'],
    'type-body': ['weight: 400', 'font-size: 1rem', 'line-height: 1.75', 'max-width: 68ch'],
    'type-caption': ['weight: 400', '0.8125rem', 'line-height: 1.6;', 'max-width: 68ch'],
  };
  for (const [name, rules] of Object.entries(wanted)) {
    const style = styles.split(`@utility ${name} {`)[1]?.split('}')[0] ?? '';
    for (const rule of rules) assert.ok(style.includes(rule), `${name} in global.css should have ${rule}, from page 3 of the brand guide`);
  }
});

test('the layout follows the Z-Polymers brand guide', () => {
  for (const [part, html] of drawn) {
    for (const [, tag, words] of html.matchAll(/(<h\d\b[^>]*\btype-section\b[^>]*>)(.*?)<\/h\d>/g)) {
      assert.doesNotMatch(tag, /\btext-(?:left|right|start|end)\b/, `${part}: "${plain(words)}" should be centered, like every section heading (page 3)`);
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*\/images\/(?:applications|partners)\/[^>]*>/g)) {
      assert.match(tag, /\brounded-full\b/, `${part}: ${attribute(tag, 'src')} should be a circle. Add rounded-full (page 6)`);
    }
    // Buttons show capitals, which turns grams into G and meters into M.
    for (const [, words] of html.matchAll(/<(?:a|button)\b[^>]*\buppercase\b[^>]*>([\s\S]*?)<\/(?:a|button)>/g)) {
      assert.doesNotMatch(plain(words), /\d\s?(?:mm|cm|m|g|kg)\b/, `${part}: capitals change the unit in the button "${plain(words)}". Say it beside the button instead.`);
    }
  }
});
