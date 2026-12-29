import assert from 'node:assert/strict';
import test from 'node:test';
import { intentFor, intents, mailtoLink, sendContact } from '../src/lib/contact.ts';

test('the contact form addresses info@z-polymers.com and keeps every answer', () => {
  const data = new FormData();
  data.set('name', 'Ana & Bo');
  data.set('email', 'ana@example.com');
  data.set('phone', '  ');
  data.set('intent', 'Become a reseller');
  data.set('message', 'Line one\nLine two? 100% #1');
  data.set('updates', 'on');

  const url = new URL(mailtoLink(data));
  assert.equal(url.pathname, 'info@z-polymers.com');
  assert.equal(url.searchParams.get('subject'), 'Website: Become a reseller');
  assert.equal(
    url.searchParams.get('body'),
    "Name: Ana & Bo\r\nEmail: ana@example.com\r\nI'd like to: Become a reseller\r\nMessage: Line one\r\nLine two? 100% #1\r\nSend me product updates: Yes",
  );
});

test('a full-length message still fits in an email link', () => {
  const data = new FormData();
  data.set('name', 'Ana Example');
  data.set('jobTitle', 'Senior materials engineer');
  data.set('email', 'ana.example@company.com');
  data.set('intent', 'Request an application review');
  data.set('interest', 'Gears and brackets');
  data.set('message', 'word '.repeat(200));
  assert.ok(mailtoLink(data).length < 2000);
});

const answer = (body: string, init: ResponseInit) => (async () => new Response(body, init)) as typeof fetch;
const json = { headers: { 'content-type': 'application/json' } };

test('the form service gets every answer as JSON', async () => {
  const data = new FormData();
  data.set('name', ' Ana ');
  data.set('intent', 'Become a reseller');
  data.set('updates', 'on');
  const calls: RequestInit[] = [];
  const ok = await sendContact('https://forms.example/zp', data, (async (_url, init) => {
    calls.push(init!);
    return new Response('{"success":true}', json);
  }) as typeof fetch);
  assert.equal(ok, true);
  assert.equal(calls[0].method, 'POST');
  const body = JSON.parse(String(calls[0].body));
  assert.deepEqual([body.subject, body.name, body.updates], ['Website: Become a reseller', 'Ana', true]);
});

test('the form never claims success unless the service confirms', async () => {
  const data = new FormData();
  assert.equal(await sendContact('/x', data, answer('{}', { ...json, status: 500 })), false);
  assert.equal(await sendContact('/x', data, answer('<!doctype html>', { headers: { 'content-type': 'text/html' } })), false);
  assert.equal(await sendContact('/x', data, (async () => { throw new TypeError('offline'); }) as typeof fetch), false);
});

test('a 200 answer counts as sent only when its body says so', async () => {
  const send = (body: string) => sendContact('/x', new FormData(), answer(body, json));
  for (const yes of ['{"success":true}', '{"success":"true"}', '{"ok":true}', '{"ok":true,"next":"/thanks"}']) {
    assert.equal(await send(yes), true, yes);
  }
  const refused = ['{"success":false}', '{"success":"false"}', '{"ok":false}', '{"success":true,"ok":false}'];
  const unclear = ['{}', '{"error":"Form not found"}', '{"message":"Success"}', '{"success":1}', 'null', '[]', '"ok"', '', '{"ok":tr'];
  for (const no of [...refused, ...unclear]) assert.equal(await send(no), false, no);
});

test("a link's topic picks the matching choice, and a wrong one falls back to the first", () => {
  assert.equal(intentFor('reseller'), 'Become a reseller');
  for (const topic of [null, '', 'nope', 'Reseller', '__proto__', 'constructor']) assert.equal(intentFor(topic), intents[0]);
});
