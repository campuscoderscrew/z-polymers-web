#!/usr/bin/env node
/**
 * PDF guard: the files people download must agree with the pages.
 *  mismatch   A number in a PDF differs from the same number in tullomer.json.
 *  marked     A public PDF is still marked confidential.
 *  retired    A PDF gives a number that Z-Polymers no longer wants used.
 * Needs pdftotext (Mac: brew install poppler. Ubuntu: apt install poppler-utils).
 * Run: npm run check:pdfs
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { finish } from './lib/known.mjs';

const { filament } = JSON.parse(readFileSync('src/data/tullomer.json', 'utf8'));
const needs = filament.printerRequirements;

// [file, name, the pattern that finds the number, the number the pages show]
const numbers = [
  ['tullomer-tds-1.8.pdf', 'tensile strength', /Tensile Stress at Break\s+D3039\s+([\d.]+)/, filament.tensileStrength],
  ['tullomer-tds-1.8.pdf', 'tensile modulus', /Tensile Modulus\s+D3039\s+([\d.]+)/, filament.tensileModulus],
  ['tullomer-tds-1.8.pdf', 'elongation at break', /Tensile Elongation at Break\s+D3039\s+([\d.]+)/, filament.elongationAtBreak],
  ['tullomer-tds-1.8.pdf', 'flexural strength', /Flexural Strength\s+D790\s+([\d.]+)/, filament.flexuralStrength],
  ['tullomer-tds-1.8.pdf', 'flexural modulus', /Flexural Modulus\s+D790\s+([\d.]+)/, filament.flexuralModulus],
  ['tullomer-tds-1.8.pdf', 'density', /Density\s+-\s+([\d.]+)/, filament.density],
  ['tullomer-tds-1.8.pdf', 'melting point', /Melting Point\s+([\d.]+)/, filament.meltingPoint],
  ['tullomer-tds-1.8.pdf', 'lowest nozzle temperature', /Nozzle \(.C\)\s+(\d+)/, needs.pure.nozzleTemp],
  ['tullomer-tds-1.8.pdf', 'lowest bed temperature', /Bed \(.C\)\s+(\d+)/, needs.pure.bedTemp],
  ['tullomer-product-guide-v2.pdf', 'lowest nozzle temperature', /nozzle that reaches at least (\d+)/, needs.reinforcement.nozzleTemp],
  ['tullomer-product-guide-v2.pdf', 'lowest bed temperature', /heated bed of at least (\d+)/, needs.reinforcement.bedTemp],
  // The guide's table: reinforcement first, then pure Tullomer on consumer printers.
  ['tullomer-product-guide-v2.pdf', 'nozzle temperature for reinforcement', /Nozzle \(.C\)\s+(\d+)/, needs.reinforcement.nozzleTemp],
  ['tullomer-product-guide-v2.pdf', 'nozzle temperature for pure Tullomer', /Nozzle \(.C\)\s+\d+\s+(\d+)/, needs.pure.nozzleTemp],
  ['tullomer-product-guide-v2.pdf', 'highest nozzle temperature for pure Tullomer', /Nozzle \(.C\)\s+\d+\s+\d+.(\d+)/, needs.pure.nozzleTempHigh],
  ['tullomer-product-guide-v2.pdf', 'bed temperature for reinforcement', /Bed \(.C\)\s+(\d+)/, needs.reinforcement.bedTemp],
  ['tullomer-product-guide-v2.pdf', 'bed temperature for pure Tullomer', /Bed \(.C\)\s+\d+\s+(\d+)/, needs.pure.bedTemp],
];

const folder = 'public/downloads';
const problems = [];
const text = {};
for (const file of readdirSync(folder).filter((f) => f.endsWith('.pdf'))) {
  text[file] = execFileSync('pdftotext', ['-layout', `${folder}/${file}`, '-'], { encoding: 'utf8' });
  if (/confidential/i.test(text[file])) problems.push({ rule: 'marked', file, what: 'Confidential', fix: 'Ask Z-Polymers for a copy without the mark, or take the file down.' });
  if (/\b230 ?°C/.test(text[file])) problems.push({ rule: 'retired', file, what: '230 °C', fix: 'Heat deflection temperature is published as 180 °C. Use the new edition.' });
}
for (const [file, name, pattern, { value }] of numbers) {
  const inPdf = text[file]?.match(pattern)?.[1];
  if (Number(inPdf) !== value) {
    problems.push({ rule: 'mismatch', file, what: `${name}: ${inPdf ?? 'not found'} in the PDF, ${value} on the site`, fix: 'Ask Z-Polymers which one is right, then change the other. If the PDF is new, update the pattern in this script.' });
  }
}

finish('pdfs', problems);
