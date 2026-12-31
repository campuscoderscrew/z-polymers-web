import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePost } from '../src/lib/parsePost.ts';

const post = (date: string, title = 'T', body = 'x') => `---\ntitle: ${title}\ndate: ${date}\nsummary: s\n---\n\n${body}\n`;

test('a news date must be a real YYYY-MM-DD day', () => {
  assert.equal(parsePost('news/a.md', post('2027-01-15')).slug, 'a');
  for (const date of ['2027-13-01', '2027-02-30', 'January 15, 2027', '2027-1-5']) {
    assert.throws(() => parsePost('news/a.md', post(date)), /invalid date/);
  }
});

test('news posts survive common editor habits', () => {
  const { title, body } = parsePost('a.md', '\uFEFF' + post('2027-01-15', '"Quoted"', '## Heading\r\nText').replace(/(?<!\r)\n/g, '\r\n'));
  assert.equal(title, 'Quoted');
  assert.deepEqual(body.split(/\s*\n\s*\n\s*/), ['## Heading', 'Text']);
  assert.equal(parsePost('a.md', post('2027-01-15', '"Strong" parts')).title, '"Strong" parts');
});

test('a news post can link to where the story is', () => {
  const linked = (extra: string) => parsePost('a.md', post('2027-01-15', `T\n${extra}`));
  assert.deepEqual(linked('link: https://example.com/a\nlinkLabel: Listen').link, { href: 'https://example.com/a', label: 'Listen' });
  assert.equal(linked('').link, undefined);
  assert.throws(() => linked('link: https://example.com/a'), /needs both/);
  assert.throws(() => linked('link: http://example.com/a\nlinkLabel: Listen'), /https/);
});
