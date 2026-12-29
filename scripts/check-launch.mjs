#!/usr/bin/env node
/**
 * Launch guard: run it before setting SITE_LIVE to true. It fails until nothing is left to do.
 * It isn't part of CI, because the list is meant to be long until launch day.
 * Run: npm run check:launch
 */
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(file, 'utf8');
const waiting = read('docs/HANDOFF.md').split('Waiting on Z-Polymers:')[1]?.split('On launch day')[0];
if (!waiting) throw new Error('docs/HANDOFF.md has no "Waiting on Z-Polymers:" list any more. Update this script.');

const left = [...waiting.matchAll(/^- \[ \] (.+)$/gm)].map(([, item]) => `waiting on Z-Polymers: ${item}`);
if (/<NoticeBar\b/.test(read('src/layouts/BaseLayout.tsx'))) left.push('the "Preview site" notice bar is still on');
for (const [name, list] of Object.entries(JSON.parse(read('scripts/known-problems.json')))) {
  if (list.length) left.push(`${list.length} known ${name} problems (npm run check:${name} -- --list)`);
}
for (const [file, rules] of Object.entries(JSON.parse(read('eslint-suppressions.json')))) {
  for (const [rule, { count }] of Object.entries(rules)) left.push(`${count} hidden lint problem in ${file} (${rule})`);
}

if (left.length) {
  console.error(`Not ready to launch, ${left.length} left:\n  - ${left.join('\n  - ')}`);
  process.exit(1);
}
console.log('Ready to launch, once Z-Polymers has approved this version in writing.');
