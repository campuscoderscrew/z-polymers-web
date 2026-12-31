/** The rules in vercel.json protect visitors only while nobody loosens them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { formServiceProblem, policy } from '../scripts/form-service.ts';

test('the security policy keeps outside scripts out', () => {
  assert.deepEqual(policy.get('default-src'), ["'self'"]);
  for (const [name, sources] of policy) {
    // Styles may be inline, because React sets them on elements.
    const unsafe = sources.filter((source) => /^(?:\*|https?:|'unsafe-eval')$/.test(source) || (source === "'unsafe-inline'" && name !== 'style-src'));
    assert.deepEqual(unsafe, [], `${name} in vercel.json lets anyone's code or files in`);
  }
  for (const name of ['object-src', 'frame-ancestors']) assert.deepEqual(policy.get(name), ["'none'"], name);
  for (const name of ['base-uri', 'form-action']) assert.deepEqual(policy.get(name), ["'self'"], name);
});

test('the build stops when the browser would block the contact form', () => {
  const allowed = new Map([['connect-src', ["'self'", 'https://forms.example']]]);
  for (const fine of [undefined, '', '/send', 'https://forms.example/f/abc']) assert.equal(formServiceProblem(fine, allowed), undefined);
  assert.match(formServiceProblem('https://forms.example/f/abc', new Map())!, /add connect-src 'self' https:\/\/forms\.example;/);
  assert.match(formServiceProblem('https://forms.example.evil.test/f', allowed)!, /will block/);
  for (const typo of ['forms.example/f', '//forms.example/f', 'http://forms.example/f', 'https://']) {
    assert.match(formServiceProblem(typo, allowed)!, /must start with https/, typo);
  }
});
