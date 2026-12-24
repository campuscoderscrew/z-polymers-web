import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const { chemicalResistance } = JSON.parse(readFileSync('src/data/tullomer.json', 'utf8'));

test('every formula belongs to a chemical in the table', () => {
  const names = new Set(chemicalResistance.items.map((item: { chemical: string }) => item.chemical));
  assert.deepEqual(Object.keys(chemicalResistance.formulas).filter((name) => !names.has(name)), []);
});
