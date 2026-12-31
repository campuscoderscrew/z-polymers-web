import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  await page.route((url) => url.origin !== baseURL, (route) => route.abort());
});

test('every linked page and download works', async ({ page, request, baseURL }) => {
  const crashes: string[] = [];
  page.on('pageerror', (error) => crashes.push(`${page.url()}: ${error.message}`));
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) crashes.push(`${page.url()}: ${message.text()}`);
  });

  const queue = ['/'];
  const downloads = new Set<string>();
  for (const path of queue) {
    await page.goto(path);
    await expect(page.locator('h1'), path).toHaveCount(1);
    await expect(page.locator('h1'), path).not.toHaveText('Page not found');

    const found = await page.evaluate(async (origin) => {
      for (const image of document.images) image.loading = 'eager';
      const images = [...document.images].filter((image) => image.src.startsWith(origin));
      const loaded = await Promise.all(images.map((image) => image.decode().then(() => '', () => image.src)));
      const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')];
      return {
        brokenImages: loaded.filter(Boolean),
        missingAlt: images.filter((image) => !image.hasAttribute('alt')).map((image) => image.src),
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        pages: links.filter((link) => !link.hasAttribute('download')).map((link) => link.pathname),
        files: links.filter((link) => link.hasAttribute('download')).map((link) => link.pathname),
      };
    }, baseURL!);

    expect.soft(found.brokenImages, path).toEqual([]);
    expect.soft(found.missingAlt, path).toEqual([]);
    expect.soft(found.overflow, `${path} scrolls sideways`).toBe(false);
    for (const next of found.pages) if (!queue.includes(next)) queue.push(next);
    for (const file of found.files) downloads.add(file);
  }

  expect(queue.length).toBeGreaterThan(9);
  expect(downloads.size).toBeGreaterThan(0);
  for (const file of downloads) {
    const body = await (await request.get(file)).body();
    expect(body.subarray(0, 5).toString(), file).toBe('%PDF-');
  }
  expect(crashes).toEqual([]);
});

test('pages send the security headers', async ({ request }) => {
  const headers = (await request.get('/contact')).headers();
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
});

test('a page file replaced by a deploy reloads once, then explains itself', async ({ page }) => {
  let blocked = true;
  await page.route(/\/assets\/About-.*\.js/, (route) => (blocked ? route.fulfill({ contentType: 'text/html', body: '' }) : route.fallback()));
  await page.goto('/');
  let reloads = 0;
  page.on('request', (request) => {
    if (request.isNavigationRequest()) reloads += 1;
  });
  await page.locator('footer').getByRole('link', { name: 'About', exact: true }).click();
  await expect(page.locator('h1')).toHaveText("This page didn't load");
  expect(reloads).toBe(1);
  blocked = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('h1')).toContainText('Material science');
});

test('a typed address opens at the top, and Back returns to your place', async ({ page }) => {
  const scrolled = () => page.evaluate(() => window.scrollY);
  const place = page.getByRole('heading', { name: 'Why replace aluminum and steel' });
  await page.goto('/material');
  await place.scrollIntoViewIfNeeded();
  await page.goto('/applications');
  await expect(page.locator('h1')).toBeVisible();
  expect(await scrolled()).toBe(0);
  await page.goto('/material');
  await expect(page.locator('h1')).toContainText('super polymer');
  expect(await scrolled()).toBe(0);
  await page.goBack();
  await page.goBack();
  await expect(place).toBeInViewport();
  await page.reload();
  await expect(place).toBeInViewport();
});

test('old addresses redirect and unknown ones say so', async ({ page }) => {
  await page.goto('/product-info');
  await expect(page).toHaveURL('/material');
  await page.goto('/news');
  await expect(page).toHaveURL('/resources');
  await page.goto('/nope');
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
});

test('applications can be filtered without leaving the page', async ({ page }) => {
  await page.goto('/applications');
  const group = page.getByRole('group', { name: 'Filter applications' });
  const card = (name: string) => page.getByRole('heading', { name, exact: true });
  await group.getByRole('button', { name: 'Multi-material' }).click();
  await expect(card('TPU belts')).toBeVisible();
  await expect(card('UHV fixtures')).toHaveCount(0);
  await group.getByRole('button', { name: 'Pure Tullomer' }).click();
  await expect(card('UHV fixtures')).toBeVisible();
  await expect(card('TPU belts')).toHaveCount(0);
  await group.getByRole('button', { name: 'All' }).click();
  await expect(card('TPU belts')).toBeVisible();
  await expect(page).toHaveURL('/applications');
});

test('chemicals are found by name and by formula', async ({ page }) => {
  await page.goto('/material');
  const search = page.getByRole('searchbox');
  const results = page.getByRole('list', { name: 'Chemicals tested' });
  for (const query of ['HCl', ' hydrochloric ', 'hydrochloric  acid 37%']) {
    await search.fill(query);
    await expect(results).toContainText('Hydrochloric acid (37%)');
    await expect(results).not.toContainText('Acetone');
  }
  await search.fill('sulphuric');
  await expect(results).toContainText('Sulfuric acid (50%)');
  await search.fill('H₂SO₄');
  await expect(results).toContainText('Sulfuric acid (50%)');
  await search.fill('zzz');
  await expect(page.getByText('No match for “zzz”')).toBeVisible();
});

test('the printer check follows the published limits', async ({ page }) => {
  await page.goto('/material');
  const form = page.getByRole('form', { name: 'Your printer' });
  const nozzle = form.getByLabel(/nozzle temperature/);
  const bed = form.getByLabel(/bed temperature/);
  await expect(page.getByText(/Enter your nozzle and bed temperatures/)).toBeVisible();
  await expect(page.getByText('· Not met'), 'nothing is entered, so nothing has failed').toHaveCount(0);

  await nozzle.fill('325');
  await expect(page.getByText('· Not met').first()).toBeVisible();
  await bed.fill('120');
  await form.getByLabel('It has an enclosure').check();
  await expect(page.getByText('Your printer can print pure Tullomer.')).toBeVisible();
  await form.getByLabel('It has two nozzles or a tool changer').check();
  await expect(page.getByText('Your printer can print pure Tullomer and multi-material parts.')).toBeVisible();

  // Hot enough to reinforce a part, too cool for a pure one.
  for (const [n, b] of [['324', '120'], ['325', '119'], ['300', '110']]) {
    await nozzle.fill(n);
    await bed.fill(b);
    await expect(page.getByText(/can reinforce parts with Tullomer/), `${n}/${b}`).toBeVisible();
  }
  await nozzle.fill('299');
  await expect(page.getByText(/missing something Tullomer needs/)).toBeVisible();
});

test('the contact form reports errors and never shows an outdated message', async ({ page }) => {
  await page.goto('/contact');
  const form = page.getByRole('form', { name: 'Contact Z-Polymers' });
  const submit = form.getByRole('button', { name: 'Write the email' });
  const copy = form.locator('pre');

  await submit.click();
  await expect(form.getByLabel(/^Job title/)).toBeFocused();
  await expect(form.getByText('Enter your job title.')).toBeVisible();

  await form.getByLabel(/^Name/).fill('Ana');
  await form.getByLabel(/^Job title/).fill('Engineer');
  await form.getByLabel(/^Email/).fill('ana@example.com');
  await form.getByLabel(/^Application or area/).fill('Gears');
  await submit.click();
  await expect(copy).toContainText('Name: Ana');

  await form.getByLabel('Message').fill('Second thoughts');
  await expect(copy).toHaveCount(0);
  await submit.click();
  await expect(copy).toContainText('Second thoughts');
  await expect(form.getByLabel('Message')).toHaveAttribute('maxlength', '1000');
});

test('the phone menu opens, closes and navigates', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.locator('#mobile-menu').getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL('/contact');
  await expect(page.locator('#mobile-menu')).toBeHidden();
  // A link to the page you're on, and the browser's Back button, close it too.
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.locator('#mobile-menu').getByRole('link', { name: 'Contact' }).click();
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page.locator('#mobile-menu')).toBeHidden();
});

test('the whole phone menu can be reached in landscape', async ({ page }) => {
  await page.setViewportSize({ width: 874, height: 402 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.locator('#mobile-menu').hover();
  await page.mouse.wheel(0, 1000);
  await expect(page.locator('#mobile-menu').getByRole('link', { name: 'Where to buy' })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('a link fills in why the visitor came, also when the form is already open', async ({ page }) => {
  await page.goto('/material/fiber');
  await page.getByRole('link', { name: 'Request fiber information' }).click();
  const choice = page.getByLabel("I'd like to");
  await expect(choice).toHaveValue('Ask about Tullomer fiber');
  await page.getByLabel(/^Name/).fill('Ana');
  await page.locator('footer').getByRole('link', { name: 'Become a reseller' }).click();
  await expect(choice).toHaveValue('Become a reseller');
  await expect(page.getByLabel(/^Name/)).toHaveValue('Ana');
  await page.goto('/contact?topic=__proto__');
  await expect(choice).toHaveValue('Request an application review');
});

test('the Z-CAD demo can be paused with the keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const video = page.locator('video');
  await expect(video).toHaveJSProperty('controls', true);
  await expect(video).toHaveJSProperty('paused', false);
  await video.focus();
  await page.keyboard.press('Space');
  await expect(video).toHaveJSProperty('paused', true);
});

test('cards never have the color of the band behind them', async ({ page }) => {
  for (const path of ['/', '/material', '/applications', '/contact', '/where-to-buy', '/resources', '/about', '/z-cad']) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    const same = await page.evaluate(() =>
      [...document.querySelectorAll('.bg-surface')]
        .filter((card) => getComputedStyle(card).backgroundColor === getComputedStyle(card.closest('main > section')!).backgroundColor)
        .map((card) => card.textContent?.slice(0, 40)),
    );
    expect.soft(same, path).toEqual([]);
  }
});

test('link previews get the right words without running the site', async ({ page, request }) => {
  const html = await (await request.get('/material/fiber')).text();
  expect(html).toContain('<title>Tullomer fiber | Z-Polymers</title>');
  expect(html).toContain('property="og:url" content="https://z-polymers.com/material/fiber"');
  await page.goto('/material/fiber');
  await expect(page.locator('h1')).toBeVisible();
  await page.locator('footer').getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveTitle('About | Z-Polymers');
  await expect(page.locator('meta[name=description]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'About | Z-Polymers');
});

test('playing a video keeps the keyboard where it was', async ({ page }) => {
  await page.goto('/resources');
  await page.getByRole('button', { name: /^Play video/ }).first().press('Enter');
  await expect(page.locator('iframe')).toBeFocused();
});

test('the scale under the strength chart is as wide as its bars', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const chart = page.locator('figure', { hasText: 'Tensile strength, MPa' });
  const longestBar = (await chart.getByRole('listitem').first().locator('[style*="width: 100%"]').boundingBox())!;
  const lastMark = (await chart.getByText('250', { exact: true }).boundingBox())!;
  expect(Math.abs(longestBar.x + longestBar.width - (lastMark.x + lastMark.width / 2))).toBeLessThan(2);
});
