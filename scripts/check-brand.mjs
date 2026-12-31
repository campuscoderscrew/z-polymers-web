#!/usr/bin/env node
/**
 * Brand guard: enforces the code-review rules that a machine can check.
 *  1. No hex color codes in pages, components or layouts (use semantic tokens).
 *  2. No spec-looking numbers typed into pages (they come from tullomer.json).
 *  3. No exclamation marks in visible copy of pages.
 *  4. Cream band at most once per page.
 *  5. Every page renders <Seo> with a description.
 *  6. No claim, address or article that Z-Polymers has ruled out.
 *  7. Every file named in the docs exists.
 *  8. Every image and download the site uses exists, and every news post can be read.
 *  9. News posts use only the formatting the site can show.
 * Run: npm run lint:brand
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parsePost } from '../src/lib/parsePost.ts';

const root = process.cwd();
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const errors = [];
const report = (file, line, msg) => errors.push(`${relative(root, file)}:${line}  ${msg}`);
const lineOf = (src, index) => src.slice(0, index).split('\n').length;

const codeDirs = ['src/pages', 'src/components', 'src/layouts'].map((d) => join(root, d));
const codeFiles = codeDirs.flatMap(walk).filter((f) => /\.(tsx?|jsx?|css)$/.test(f));

const HEX = /(?<![\w&/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const SPEC = /\b\d+(?:[.,]\d+)?\s?(?:MPa|GPa|°C|g\/cm³|g\/cm3|mm\/s|g\/den|denier)\b/g;

for (const file of codeFiles) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(HEX)) {
    report(file, lineOf(src, m.index), `hex color "${m[0]}": use a semantic token class instead`);
  }
  if (/\.tsx$/.test(file)) {
    for (const m of src.matchAll(SPEC)) {
      report(file, lineOf(src, m.index), `spec number "${m[0]}": read it from tullomer.json via @/lib/specs`);
    }
  }
}

const pages = walk(join(root, 'src/pages')).filter((f) => /.(tsx|jsx)$/.test(f));
for (const file of pages) {
  const src = readFileSync(file, 'utf8');
  const template = src.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  // Text between tags, and string attributes that render as copy.
  const copy = [...template.matchAll(/>([^<>{}]+)</g), ...template.matchAll(/\b(?:title|lede|heading|description|text)="([^"]*)"/g)];
  for (const m of copy) {
    if (/!(?!=)/.test(m[1]) && !/=>|&&/.test(m[1])) report(file, lineOf(src, src.indexOf(m[1])), 'exclamation mark in copy: brand voice says no');
  }
  const creamCount =
    (template.match(/tone="cream"/g) ?? []).length +
    (template.match(/<WhereToBuyBand\b/g) ?? []).length +
    (template.match(/\bband-cream\b|\bbg-cream\b/g) ?? []).length;
  if (creamCount > 1) report(file, 1, `cream used ${creamCount} times: at most once per page`);
  if (!/<Seo\b[\s\S]*?description=/.test(src)) {
    report(file, 1, 'page is missing <Seo> with a description');
  }
}

// The site shows these as raw symbols, or as a long address. See "Add a news post" in docs/HANDOFF.md.
const UNSUPPORTED = new RegExp(
  [
    /^(?:#(?!# )|[-*+] |\d+\. ).*$/, // lists and other headings
    /!\[[^\]\n]*\]\([^)\n]*\)/, // pictures
    /\[[^\]\n]+\]\((?!https:\/\/[^\s)]+\))[^)\n]*\)/, // links to anything but https://
    /(?<!\]\()https?:\/\/\S+/, // bare addresses
    /\*\*[^*\n]+\*\*/, // bold
  ]
    .map(({ source }) => source)
    .join('|'),
  'm',
);

const RETIRED = [
  [/Suite 206/, 'the address is Suite 103'],
  [/\b230 °C|"heatDeflectionTemp": \{ "value": (?!180\b)/, 'heat deflection temperature is published as 180 °C'],
  [/100 ?GHz/, 'no test data for the 100 GHz claim yet'],
  [/any printed plastic/i, 'say "any commercially available 3D printed polymer"'],
  [/wsimg\.com/, 'host files in public/downloads, not on GoDaddy'],
  [/Cathy Cecere|First published in Textile Technology Source/, 'no permission to repost this article yet'],
];
/** Each outside address in the code, and the first file that typed it. */
const typedIn = new Map();
for (const file of walk(join(root, 'src'))) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/['"](\/(?:images|downloads)\/[^'"]+)['"]/g)) {
    if (!existsSync(join(root, 'public', m[1]))) report(file, lineOf(src, m.index), `public${m[1]} does not exist`);
  }
  if (file.endsWith('.md')) {
    try {
      const symbols = parsePost(file, src).body.match(UNSUPPORTED);
      if (symbols) report(file, lineOf(src, src.indexOf(symbols[0])), `"${symbols[0].slice(0, 40)}": posts can only have paragraphs, ## headings and [words](https://...) links`);
    } catch (error) {
      report(file, 1, error.message.replace(file, '').replace('  ', ' '));
    }
  }
  const fact = !file.endsWith(join('lib', 'contact.ts')) && src.match(/Canal Street|info@z-polymers\.com/);
  if (fact) report(file, lineOf(src, fact.index), `"${fact[0]}": import it from @/lib/contact`);
  if (/\.tsx?$/.test(file)) {
    for (const m of src.matchAll(/(['"])(https:\/\/[^'"\s]+)\1/g)) {
      const address = m[2];
      if (!typedIn.has(address)) typedIn.set(address, file);
      const first = typedIn.get(address);
      if (first !== file) report(file, lineOf(src, m.index), `${address} is also in ${relative(root, first)}: put it in src/lib/links.ts`);
    }
  }
  for (const [pattern, why] of RETIRED) {
    const m = src.match(pattern);
    if (m) report(file, lineOf(src, m.index), `"${m[0]}": ${why}`);
  }
}

for (const doc of ['README.md', 'BRAND.md', 'docs/HANDOFF.md']) {
  const text = readFileSync(join(root, doc), 'utf8');
  for (const m of text.matchAll(/`((?:src|scripts|public|tests|e2e)\/[\w./-]+\.\w+)`/g)) {
    if (!m[1].includes('your-') && !existsSync(join(root, m[1]))) report(join(root, doc), lineOf(text, m.index), `${m[1]} does not exist`);
  }
}

// The brand guide lists the classes by name, so a class that is renamed has to be renamed there too.
const styles = readFileSync(join(root, 'src/styles/global.css'), 'utf8');
const guide = readFileSync(join(root, 'BRAND.md'), 'utf8');
for (const match of guide.matchAll(/`(bg|text|border|rounded|type)-([\w-]+)`/g)) {
  const [, kind, name] = match;
  const definition = { type: `@utility type-${name} `, rounded: `--radius-${name}:` }[kind] ?? `--color-${name}:`;
  if (!styles.includes(definition)) report(join(root, 'BRAND.md'), lineOf(guide, match.index), `${kind}-${name} is not in src/styles/global.css`);
}

if (errors.length) {
  console.error(`Brand check failed (${errors.length}):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`Brand check passed (${codeFiles.length} files).`);
