#!/usr/bin/env node
/**
 * Content guard: finds places where two parts of the site disagree.
 * ESLint reads one file at a time, so it can't see these. This script reads them together.
 *  printer-fact   Printer requirements are typed into a page instead of read from tullomer.json.
 *  unconfirmed    A number marked with "source" (not confirmed) is shown without saying so.
 *  claim          "Lowest", "6 times stronger" and similar, with no source in the same sentence.
 *  same-label     Two links with the same words open different places.
 *  wrong-target   A link that names a file opens a page, or a link with a purpose opens a blank form.
 *  rating         A chemical rating is shown but never explained.
 *  csp            The page calls a server that vercel.json blocks.
 *  color          Two colors that must differ are the same.
 *  share          index.html is missing what link previews read.
 *  no-password    A host is set up that the password in middleware.ts doesn't cover.
 *  public-secret  A secret is named VITE_..., which puts it in the public code.
 * Run: npm run check:content (add -- --list to see the known problems too)
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import ts from 'typescript';
import { finish } from './lib/known.mjs';

const read = (file) => readFileSync(file, 'utf8');
const files = readdirSync('src', { recursive: true })
  .map((f) => `src/${f.replaceAll('\\', '/')}`)
  .filter((f) => /\.tsx?$/.test(f))
  .sort();
const specs = JSON.parse(read('src/data/tullomer.json'));
const vercel = JSON.parse(read('vercel.json'));

const problems = [];
const report = (rule, file, what, fix, line) => problems.push({ rule, file, what: what.replace(/\s+/g, ' ').trim(), fix, line });

const PRINTER_FACT = /\bAMS\b|\bdry box\b|\benclosure\b|\b(?:dual|two|one|single)[- ]nozzles?\b|\btool[- ]changer\b/gi;
const CLAIM = /\b(?:lowest|strongest|thinnest|lightest)\b|\b\d+ times\b|\bexceeds the \w+ of all\b/i;
const SOURCED = /ASTM|\bISO \d|University|data sheet/i;
const HEDGED = /expected|unconfirmed|\bmethod\b/i;
const CONTACT = /^contact( us| page)?$/i;

const csp = Object.fromEntries(
  vercel.headers[0].headers
    .find((h) => h.key === 'Content-Security-Policy')
    .value.split(';')
    .map((rule) => rule.trim().split(/\s+/))
    .map(([name, ...sources]) => [name, sources]),
);
const cspRule = { fetch: 'connect-src', iframe: 'frame-src', img: 'img-src', video: 'media-src', script: 'script-src' };

const links = [];

for (const file of files) {
  const tree = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lineOf = (node) => tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
  const text = (node) => (node && (ts.isStringLiteralLike(node) || ts.isTemplateHead(node)) ? node.text : undefined);
  const start = (node) => text(node) ?? (node && ts.isTemplateExpression(node) ? node.head.text : undefined);
  const address = (value) => /^(?:\/|https?:)/.test(value ?? '');
  const addLink = (node, label, to) => label?.trim() && address(to) && links.push({ file, line: lineOf(node), label: label.replace(/\s+/g, ' ').trim(), to });

  const needsCsp = (kind, url, node) => {
    const origin = url?.match(/^https?:\/\/[^/?#]+/)?.[0];
    const allowed = csp[cspRule[kind]] ?? csp['default-src'] ?? [];
    if (origin && !allowed.includes(origin)) report('csp', file, `${kind} ${origin}`, `Add ${origin} to ${cspRule[kind]} in vercel.json, or the browser blocks it.`, lineOf(node));
  };

  const facts = new Set();
  const visit = (node) => {
    // Words a visitor can read.
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateExpression(node)) {
      const words = ts.isTemplateExpression(node) ? node.getText(tree).slice(1, -1) : node.text;
      for (const [fact] of words.matchAll(PRINTER_FACT)) facts.add(fact === 'AMS' ? fact : fact.toLowerCase());
      if (CLAIM.test(words) && !SOURCED.test(words)) report('claim', file, words, 'Name the test in the same sentence, or use a softer claim that the data sheet backs.', lineOf(node));
    }

    if (ts.isCallExpression(node)) {
      const name = node.expression.getText(tree);
      const path = text(node.arguments[0]);
      if (name === 'spec' && path && !file.endsWith('/SpecTable.tsx')) {
        const { source } = path.split('.').reduce((obj, key) => obj?.[key], specs) ?? {};
        const around = ts.findAncestor(node, (n) => ts.isObjectLiteralExpression(n) || ts.isJsxElement(n)) ?? node;
        if (source && !HEDGED.test(around.getText(tree))) report('unconfirmed', file, path, `tullomer.json says: "${source}". Say it's unconfirmed, or don't show it.`, lineOf(node));
      }
      if (name === 'fetch') needsCsp('fetch', start(node.arguments[0]), node);
    }

    // Links: <Button href="/x">Label</Button>, { to: '/x', label: 'Label' } and ['/x', 'Label'].
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      const attribute = (name) => {
        const found = opening.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText(tree) === name)?.initializer;
        return start(found && ts.isJsxExpression(found) ? found.expression : found);
      };
      const label = ts.isJsxElement(node) ? node.children.filter(ts.isJsxText).map((c) => c.text).join(' ') : '';
      addLink(node, label, attribute('href') ?? attribute('to'));
      needsCsp(opening.tagName.getText(tree), cspRule[opening.tagName.getText(tree)] && attribute('src'), node);
    }
    if (ts.isObjectLiteralExpression(node)) {
      const value = (...names) => text(node.properties.find((p) => ts.isPropertyAssignment(p) && names.includes(p.name.getText(tree)))?.initializer);
      addLink(node, value('label', 'cta'), value('to', 'href'));
    }
    if (ts.isArrayLiteralExpression(node) && node.elements.length === 2) addLink(node, text(node.elements[1]), text(node.elements[0]));

    ts.forEachChild(node, visit);
  };
  visit(tree);
  if (facts.size) report('printer-fact', file, [...facts].sort().join(', '), 'Put the requirement in tullomer.json and read it from there, so every page says the same.');
}

const firstUse = new Map();
for (const { file, line, label, to } of links) {
  const key = label.toLowerCase();
  const first = firstUse.get(key) ?? { file, to };
  firstUse.set(key, first);
  if (first.to !== to) report('same-label', file, `"${label}" opens ${to}`, `In ${first.file} the same words open ${first.to}. Use different words or the same address.`, line);
  if (/data sheet|\bpdf\b/i.test(label) && !to.startsWith('/downloads/')) report('wrong-target', file, `"${label}" opens ${to}`, 'Link straight to the file in /downloads/.', line);
  if (to === '/contact' && !CONTACT.test(label)) report('wrong-target', file, `"${label}" opens ${to}`, 'Send the reason along, such as /contact?topic=reseller, and let the form pick it.', line);
}

const lookup = 'src/components/material/ChemicalLookup.tsx';
for (const rating of new Set(specs.chemicalResistance.items.map((item) => item.rating))) {
  if (!read(lookup).includes(`${rating} means`)) report('rating', lookup, rating, `Add a sentence that starts "${rating} means".`);
}

const css = read('src/styles/global.css');
const [dark, light] = css.split('@media (prefers-color-scheme: light)');
for (const [mode, block] of [['dark', dark], ['light', light]]) {
  const color = (name) => block.match(new RegExp(`--z-${name}:\\s*([^;]+);`))?.[1].toLowerCase();
  if (color('surface') === color('bg-alt')) report('color', 'src/styles/global.css', `${mode} mode: cards and grey bands are both ${color('surface')}`, 'Give --z-surface its own value, so cards stand out from the band.');
}

for (const tag of ['name="description"', 'property="og:title"', 'property="og:image"']) {
  if (!read('index.html').includes(tag)) report('share', 'index.html', tag, 'Link previews read this file only. They never run <Seo>.');
}

if (existsSync('netlify.toml') && !read('netlify.toml').includes('edge_functions')) {
  report('no-password', 'netlify.toml', 'Netlify ignores middleware.ts', 'A Netlify copy of the site is open to everyone. Delete the file, or add a password there too.');
}

for (const file of [...files, 'vite.config.ts', '.env.example'].filter(existsSync)) {
  for (const [name] of read(file).matchAll(/\bVITE_\w*(?:SECRET|PASSWORD|TOKEN|PRIVATE|API_KEY)\w*/g)) {
    report('public-secret', file, name, 'Vite copies every VITE_ value into the public code. Keep it on the server, without the prefix.');
  }
}

finish('content', problems);
