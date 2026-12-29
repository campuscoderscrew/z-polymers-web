#!/usr/bin/env node
/**
 * File guard: finds files that shouldn't be in the repository as they are.
 *  other-host  A host is set up that the password in middleware.ts doesn't cover.
 *  photo       A picture carries hidden details, such as where it was taken, or is too big for a phone.
 *  unused      Code that no page uses any more.
 * Run: npm run check:files (add -- --list to see the known problems too)
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path/posix';
import { finish } from './lib/known.mjs';

const problems = [];
const report = (rule, file, what, fix) => problems.push({ rule, file, what, fix });
const filesIn = (folder) =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath.replaceAll('\\', '/'), entry.name))
        .sort()
    : [];

const OTHER_HOSTS = ['netlify.toml', 'wrangler.toml', 'wrangler.json', 'wrangler.jsonc', 'firebase.json', 'render.yaml', 'public/CNAME'];
const noPassword = 'middleware.ts runs only on Vercel, so this copy of the site is open to everyone. Give that host its own password first (docs/HANDOFF.md).';
for (const file of OTHER_HOSTS.filter((file) => existsSync(file))) report('other-host', file, 'a host without the password', noPassword);
for (const file of filesIn('.github/workflows')) {
  const [action] = readFileSync(file, 'utf8').match(/deploy-pages|gh-pages|wrangler|netlify/i) ?? [];
  if (action) report('other-host', file, action, noPassword);
}

const TOO_BIG = 500_000;
for (const file of filesIn('public/images')) {
  // Cameras and phones write these markers in front of the date, the device and often the exact place.
  if (/Exif\0\0|eXIf|EXIF|ns\.adobe\.com\/xap/.test(readFileSync(file, 'latin1'))) report('photo', file, 'hidden camera details', 'Export the picture again without metadata or location.');
  if (statSync(file).size > TOO_BIG) report('photo', file, `over ${TOO_BIG / 1000} KB`, 'Make it smaller. 1600 pixels wide is enough.');
}

const code = filesIn('src').filter((file) => /(?<!\.d)\.tsx?$/.test(file));
const used = new Set(['src/main.tsx']);
for (const file of code) {
  for (const [, from] of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
    used.add(from.startsWith('@/') ? `src/${from.slice(2)}` : join(dirname(file), from));
  }
}
for (const file of code) {
  if (!used.has(file) && !used.has(file.replace(/\.tsx?$/, ''))) report('unused', file, 'nothing imports it', 'Delete it. Git keeps the old version.');
}

finish('files', problems);
