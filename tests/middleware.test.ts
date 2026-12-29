import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import middleware, { config } from '../middleware.ts';

const visit = (password?: string) =>
  middleware(
    new Request('https://preview.example/downloads/file.pdf', {
      headers: password === undefined ? {} : { authorization: `Basic ${Buffer.from(`zp:${password}`).toString('base64')}` },
    }),
  );

beforeEach(() => {
  delete process.env.SITE_LIVE;
  process.env.SITE_PASSWORD = 'a:b-é';
});

test('the preview needs the right password', () => {
  assert.equal(visit()?.status, 401);
  assert.equal(visit('wrong')?.status, 401);
  assert.equal(visit('a:b-é'), undefined);
});

test('the preview stays locked when no password is set', () => {
  delete process.env.SITE_PASSWORD;
  assert.equal(visit('')?.status, 401);
  assert.equal(visit('undefined')?.status, 401);
  process.env.SITE_PASSWORD = '';
  assert.equal(visit('')?.status, 401);
});

test('the site opens once it is marked live', () => {
  process.env.SITE_LIVE = 'true';
  assert.equal(visit(), undefined);
});

test('the password covers every address, not a list of them', () => {
  assert.equal('matcher' in config, false);
});
