import { expect, test, type Locator, type Page } from '@playwright/test';
import { mainNav, whereToBuy } from '../src/components/nav';

/** Z-Polymers asked for things to click that work without leaving the page. Each one is tried by mouse and by keyboard. */
test.beforeEach(async ({ page, baseURL }) => {
  await page.route((url) => url.origin !== baseURL, (route) => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

/** Does something with a control, and fails if the page reloads, the address changes, or the control moves on screen. */
async function staysPut(page: Page, control: Locator, act: () => Promise<unknown>, after: () => Promise<unknown>) {
  // Near the top of the screen, the page below can shrink, which is when a page is most likely to jump.
  await control.evaluate((element) => {
    element.scrollIntoView({ block: 'start' });
    Object.assign(window, { sameVisit: true });
  });
  const place = async () => ({ url: page.url(), top: Math.round((await control.boundingBox())!.y) });
  const before = await place();
  await act();
  await after();
  expect(await place(), 'the page jumped').toEqual(before);
  expect(await page.evaluate(() => 'sameVisit' in window), 'the page reloaded').toBe(true);
}

const ways = {
  mouse: (control: Locator) => control.click(),
  Enter: (control: Locator) => control.press('Enter'),
  Space: (control: Locator) => control.press('Space'),
};

for (const [way, press] of Object.entries(ways)) {
  test(`application filters work in place with ${way}`, async ({ page }) => {
    await page.goto('/applications');
    for (const [name, cards] of [['Multi-material', 6], ['Pure Tullomer', 8], ['All', 14]] as const) {
      const button = page.getByRole('group', { name: 'Filter applications' }).getByRole('button', { name });
      await staysPut(page, button, () => press(button), async () => {
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('main h3')).toHaveCount(cards);
      });
    }
  });

  for (const path of ['/', '/material', '/resources']) {
    test(`videos on ${path} play in place with ${way}`, async ({ page }) => {
      await page.goto(path);
      const cards = page.locator('article', { has: page.getByRole('button', { name: /^Play video/ }) });
      await expect(cards).not.toHaveCount(0);
      const titles = await cards.getByRole('heading').allTextContents();
      for (const [i, title] of titles.entries()) {
        const card = page.locator('article', { has: page.getByRole('heading', { name: title, exact: true }) });
        await staysPut(page, card, () => press(card.getByRole('button')), () => expect(card.locator('iframe')).toBeVisible());
        // The ones that already play keep playing.
        await expect(page.locator('iframe')).toHaveCount(i + 1);
      }
    });
  }
}

test('the chemical search works in place, also when Enter is pressed', async ({ page }) => {
  await page.goto('/material');
  const search = page.getByRole('searchbox');
  await staysPut(page, search, () => search.pressSequentially('acetone'), () => expect(page.getByText(/^1 of \d+ chemicals matches/)).toBeVisible());
  await staysPut(page, search, () => search.press('Enter'), () => expect(search).toHaveValue('acetone'));
  await staysPut(page, search, () => search.fill('nothing like this'), () => expect(page.getByText(/^No match for/)).toBeVisible());
  await staysPut(page, search, () => search.fill(''), () => expect(page.getByRole('list', { name: 'Chemicals tested' })).toBeVisible());
});

test('the printer check works in place, with the keyboard alone', async ({ page }) => {
  await page.goto('/material');
  const form = page.getByRole('form', { name: 'Your printer' });
  const nozzle = form.getByLabel(/nozzle temperature/);
  await staysPut(page, nozzle, async () => {
    await nozzle.focus();
    await page.keyboard.type('400');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.type('150');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
  }, () => expect(page.getByText('Your printer can print pure Tullomer and multi-material parts.')).toBeVisible());
  const dual = form.getByLabel(/two nozzles/);
  await staysPut(page, dual, () => dual.click(), () => expect(page.getByText('Your printer can print pure Tullomer.')).toBeVisible());
});

test('the phone menu opens over the page without moving it', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/material');
  await page.evaluate(() => window.scrollTo(0, 1200));
  const menu = page.locator('#mobile-menu');
  for (const key of ['Enter', 'Space']) {
    const scrolled = await page.evaluate(() => window.scrollY);
    await page.getByRole('button', { name: 'Open menu' }).press(key);
    await expect(menu).toBeVisible();
    await page.getByRole('button', { name: 'Close menu' }).press(key);
    await expect(menu).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  }
});

for (const way of ['mouse', 'Enter'] as const) {
  test(`every navbar link changes the page under it without a reload, by ${way}`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => Object.assign(window, { sameVisit: true }));
    const nav = page.getByRole('navigation', { name: 'Main' });
    const openMenu = page.getByRole('button', { name: 'Open menu' });
    for (const { to, label } of [...mainNav, whereToBuy]) {
      if (await openMenu.isVisible()) await ways[way](openMenu);
      await ways[way](page.getByRole('banner').getByRole('link', { name: label, exact: true }));
      await expect(page).toHaveURL(to);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(nav).toBeInViewport();
      expect(await page.evaluate(() => 'sameVisit' in window), `${label} reloaded the page`).toBe(true);
    }
  });
}
