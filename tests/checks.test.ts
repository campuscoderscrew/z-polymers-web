/**
 * Checks the checks. Each case plants one mistake in a copy of the site and expects the right rule to notice.
 * A check that no longer matches the code stays silent, and silence looks like success. That has happened here once.
 */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { ESLint } from 'eslint';

const PARTS = ['src', 'public', 'docs', 'README.md', 'BRAND.md', 'index.html', 'vercel.json', 'vite.config.ts', 'scripts', 'tests', 'e2e'];
const photo = 'public/images/sample-pack.jpg';

type Mistake = { script: 'content' | 'files' | 'brand'; expect: RegExp; file: string; from?: string; to: string | Buffer };
const mistakes: Record<string, Mistake> = {
  'a second copy of a known problem': {
    script: 'content',
    expect: /NEW +claim .*6 times stronger than common steel \(2\)/,
    file: 'src/pages/Fiber.tsx',
    from: "'Negligible",
    to: "'Up to 6 times stronger than common steel', 'Negligible",
  },
  'a brand guide class that was renamed': {
    script: 'brand',
    expect: /BRAND\.md:\d+.*type-lede is not in/,
    file: 'src/styles/global.css',
    from: '@utility type-lede ',
    to: '@utility type-intro ',
  },
  'a script from another site': {
    script: 'content',
    expect: /csp \| index\.html \| https:\/\/stats\.example/,
    file: 'index.html',
    from: '</head>',
    to: '<script async src="https://stats.example/tag.js"></script></head>',
  },
  'a script written into the page': {
    script: 'content',
    expect: /csp \| index\.html \| a script written/,
    file: 'index.html',
    from: '</head>',
    to: '<script>track()</script></head>',
  },
  'a font from another site': {
    script: 'content',
    expect: /csp \| src\/styles\/global\.css \| https:\/\/fonts\.example/,
    file: 'src/styles/global.css',
    from: '@import',
    to: "@import url('https://fonts.example/css');\n@import",
  },
  'visits sent to another site': {
    script: 'content',
    expect: /csp \| src\/main\.tsx \| fetch https:\/\/stats\.example/,
    file: 'src/main.tsx',
    from: 'createRoot(document',
    to: "navigator.sendBeacon('https://stats.example/hit');\ncreateRoot(document",
  },
  'a host without the password': { script: 'files', expect: /other-host \| wrangler\.toml/, file: 'wrangler.toml', to: 'name = "site"' },
  'a workflow that publishes the site elsewhere': {
    script: 'files',
    expect: /other-host \| \.github\/workflows\/pages\.yml/,
    file: '.github/workflows/pages.yml',
    to: 'uses: actions/deploy-pages@v4',
  },
  'an outside address typed in a second file': {
    script: 'brand',
    expect: /z-cad\.com is also in src.*links\.ts/,
    file: 'src/components/home/HomeHero.tsx',
    from: 'href={ZCAD_APP}',
    to: 'href="https://z-cad.com"',
  },
  'a photo with camera details': {
    script: 'files',
    expect: /photo \| public\/images\/sample-pack\.jpg \| hidden/,
    file: photo,
    to: Buffer.concat([readFileSync(photo), Buffer.from('Exif\0\0')]),
  },
  'a photo straight from a camera': {
    script: 'files',
    expect: /photo \| public\/images\/sample-pack\.jpg \| over 500 KB/,
    file: photo,
    to: Buffer.alloc(600_000),
  },
  'a component nobody uses': { script: 'files', expect: /unused \| src\/components\/OldCard\.tsx/, file: 'src/components/OldCard.tsx', to: 'export {}' },
  'a bare address in a news post': {
    script: 'brand',
    expect: /"https:\/\/a\.example\/long".*only have paragraphs/,
    file: 'src/content/news/new.md',
    to: '---\ntitle: T\ndate: 2027-01-15\nsummary: S\n---\n\nSee [this](https://a.example) or https://a.example/long\n',
  },
  'a link without https in a news post': {
    script: 'brand',
    expect: /"\[this\]\(\/about\)".*only have paragraphs/,
    file: 'src/content/news/new.md',
    to: '---\ntitle: T\ndate: 2027-01-15\nsummary: S\n---\n\nSee [this](/about).\n',
  },
  'a list in a news post': {
    script: 'brand',
    expect: /only have paragraphs/,
    file: 'src/content/news/new.md',
    to: '---\ntitle: T\ndate: 2027-01-15\nsummary: S\n---\n\n- One\n- Two\n',
  },
};

/** Runs a check in a folder. Resolves to everything it printed, and whether it failed. */
const run = (script: string, folder: string) =>
  new Promise<{ failed: boolean; said: string }>((done) =>
    execFile(process.execPath, [resolve(`scripts/check-${script}.mjs`)], { cwd: folder }, (error, out, err) =>
      done({ failed: Boolean(error), said: out + err }),
    ),
  );

test('each check notices the mistake it is for', { concurrency: 4 }, async (t) => {
  const copies = mkdtempSync(join(tmpdir(), 'checks-'));
  t.after(() => rmSync(copies, { recursive: true }));
  await Promise.all(
    Object.entries(mistakes).map(([name, { script, expect, file, from, to }], at) =>
      t.test(name, async () => {
        const copy = join(copies, String(at));
        for (const part of PARTS) cpSync(part, join(copy, part), { recursive: true });
        const planted = join(copy, file);
        mkdirSync(dirname(planted), { recursive: true });
        const before = from === undefined ? '' : readFileSync(planted, 'utf8');
        assert.ok(from === undefined || before.includes(from), `${file} no longer has "${from}". Update this test.`);
        writeFileSync(planted, from === undefined ? to : before.replace(from, () => String(to)));

        const { failed, said } = await run(script, copy);
        assert.ok(failed, `check-${script} did not notice`);
        assert.match(said, expect);
      }),
    ),
  );
});

test('the lint rules notice the mistake they are for', async () => {
  const eslint = new ESLint();
  const messages = async (filePath: string, code: string) =>
    (await eslint.lintText(code, { filePath })).flatMap((file) => file.messages.map(({ message }) => message)).join('\n');

  assert.match(await messages('src/lib/a.ts', "const link = 'x';\nwindow.location.href = link;"), /email app/);
  assert.match(await messages('src/lib/a.tsx', 'export const A = () => <video autoPlay muted />;'), /way to pause/);
  assert.match(await messages('src/lib/a.tsx', '/* eslint-disable */\nexport const A = () => <video autoPlay muted />;'), /way to pause/);
  assert.match(await messages('src/lib/a.tsx', 'export const A = () => <a href="https://a.example" target="_blank">A</a>;'), /same tab/);
  assert.match(await messages('src/lib/a.ts', "window.open('https://a.example');"), /new tab/);
  assert.match(await messages('src/lib/a.tsx', 'export const A = () => <a href="/contact">A</a>;'), /SiteLink/);
  for (const off of ['skip', 'only', 'todo', 'fixme']) assert.match(await messages('tests/a.test.ts', `test.${off}('a', () => {});`), /switched-off/);
  assert.equal(await messages('tests/a.test.ts', "test('a', () => {});"), '');
});
