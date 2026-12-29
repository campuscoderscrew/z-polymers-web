import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

/** How far apart two colors are, from 1 (the same) to 21 (black on white). The formula is WCAG's contrast ratio. */
function contrast(a: string, b: string): number {
  const [light, dark] = [a, b].map(luminance).sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Cards also have a border, so they only need to be a visibly different shade. The palest pair today is 1.1. */
const CARD_FROM_BAND = 1.08;
/** WCAG AA for normal text. */
const TEXT = 4.5;

const [dark, light] = readFileSync('src/styles/global.css', 'utf8').split('@media (prefers-color-scheme: light)');

for (const [mode, css] of Object.entries({ dark, light })) {
  const color = (name: string) => {
    const hex = css.match(new RegExp(`--z-${name}:\\s*(#[0-9a-f]{6});`, 'i'))?.[1];
    assert.ok(hex, `${mode} mode: --z-${name} must be a six-digit hex color`);
    return hex;
  };
  // Each band, and the card color that sits on it (see .band-plain in global.css).
  const pairs = [
    ['bg', 'surface-on-plain'],
    ['bg-alt', 'surface'],
  ];

  test(`${mode} mode: cards stand out from their band`, () => {
    for (const [band, card] of pairs) {
      const ratio = contrast(color(band), color(card));
      assert.ok(ratio >= CARD_FROM_BAND, `--z-${card} on --z-${band} is ${ratio.toFixed(2)} to 1, too close to see`);
    }
  });

  test(`${mode} mode: text is readable on every band and card`, () => {
    for (const ground of pairs.flat()) {
      for (const text of ['fg-strong', 'fg', 'fg-muted', 'accent']) {
        const ratio = contrast(color(ground), color(text));
        assert.ok(ratio >= TEXT, `--z-${text} on --z-${ground} is ${ratio.toFixed(2)} to 1, below ${TEXT}`);
      }
    }
  });
}

test('a plain band really does switch the card color', () => {
  assert.match(dark + light, /\.band-plain \{[^}]*--z-surface: var\(--z-surface-on-plain\)/);
  assert.match(readFileSync('src/components/Band.tsx', 'utf8'), /'bg-bg-alt' : 'band-plain'/);
});
