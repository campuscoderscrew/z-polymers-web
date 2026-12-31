import { test } from '@playwright/test';
test('measure', async ({ page }, { project }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of project.name.startsWith('phone') ? [375, 500] : [768, 1024, 1280, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/material', '/material/fiber', '/applications', '/where-to-buy', '/z-cad', '/resources', '/about']) {
      await page.goto(path);
      await page.locator('h1').waitFor();
      const out = await page.evaluate(async () => {
        await document.fonts.ready;
        const b = (e: Element) => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height].map(Math.round).join(','); };
        const q = (s: string) => [...document.querySelectorAll(s)];
        const t = (e: Element) => (e.textContent ?? '').trim().slice(0, 34);
        return {
          wide: document.documentElement.scrollWidth > innerWidth,
          steps: q('main ol li').filter((l) => l.querySelector('svg[role=img]')).map((l) => ['p,span', 'svg', '.type-body'].map((s) => b(l.querySelector(s)!)).join(' | ')),
          svgText: q('main svg[role=img] text').map((e) => { const s = e.closest('svg')!.getBoundingClientRect(), r = e.getBoundingClientRect(); return `${t(e)} r${Math.round(s.right - r.right)} b${Math.round(s.bottom - r.bottom)}`; }),
          labels: q('main .type-label.flex.text-center').map((e) => { const h = e.nextElementSibling!.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(e); const x = r.getBoundingClientRect(); return `${t(e)}: ${Math.round((x.left + x.right) / 2 - (h.left + h.right) / 2)} h${Math.round(x.height)}`; }),
          cards: q('main article, main li.rounded-card').map((e) => { const h = e.querySelector('h2,h3'); return `${h ? t(h) : ''} card ${b(e)} title ${h ? b(h) : ''} last ${e.lastElementChild ? b(e.lastElementChild) : ''}`; }),
          social: q('footer ul')[0] ? [...q('footer ul')[0].children].map(b) : [],
          notes: q('main figcaption').map((e) => `${b(e)} in ${b(e.parentElement!)}`),
        };
      });
      console.log(`M ${project.name} ${width} ${path} ${JSON.stringify(out)}`);
    }
  }
});
