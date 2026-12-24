import assert from 'node:assert/strict';
import test from 'node:test';
import { mailtoLink } from '../src/lib/contact.ts';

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
