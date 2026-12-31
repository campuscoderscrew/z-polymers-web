import { expect, test } from '@playwright/test';

/** What a visitor could do on the previous z-polymers.com and must still be able to do here. */
test.beforeEach(async ({ page, baseURL }) => {
  await page.route((url) => url.origin !== baseURL, (route) => route.abort());
});

const moved = {
  '/product-specs': '/resources',
  '/news/f/join-us-at-rapid-tct---la': '/resources',
  '/news/f/dynamism-is-now-offering-z-polymers-tullomer%E2%84%A2-filament': '/news/f/dynamism-is-now-offering-z-polymers-tullomer-filament',
  // The two halves of the old Product Info page. Search engines list both.
  '/product-info#4d589d31-be19-4255-932a-0e8042fd4182': '/material',
  '/product-info#5db017ec-bd1b-4eb4-b4be-ce2848047f75': '/material/fiber',
  // Where the host's own redirect leaves a visitor who followed the old fiber link.
  '/material#5db017ec-bd1b-4eb4-b4be-ce2848047f75': '/material/fiber',
};

for (const [from, to] of Object.entries(moved)) {
  test(`${from} opens ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL((url) => url.pathname === to);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('h1')).not.toHaveText('Page not found');
  });
}

test('someone looking for a job finds where to send a résumé', async ({ page }) => {
  await page.goto('/');
  await page.locator('footer').getByRole('link', { name: 'Careers' }).click();
  await expect(page).toHaveURL('/careers');
  const apply = page.getByRole('link', { name: 'Email your résumé' });
  await expect(apply).toHaveAttribute('href', 'mailto:info@z-polymers.com?subject=Website%3A%20Careers');
});

test('the founder’s profile opens from About', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('link', { name: 'Mike Zimmerman on LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/mike-zimmerman-6079603');
});

test('an address written in a news post can be clicked', async ({ page }) => {
  await page.goto('/news/f/affoa-bridges-gap-helping-z-polymers-prototype-ultra-fine-fabric');
  const source = page.locator('article').getByRole('link', { name: /^https:\/\/www\.sme\.org/ });
  await expect(source).toHaveAttribute('href', 'https://www.sme.org/technologies/articles/2023/january/transforming-the-fabric-of-manufacturing-affoa/');
});

test('search engines can fetch the list of pages', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.headers()['content-type']).toContain('xml');
  expect(await response.text()).toContain('<loc>https://z-polymers.com/careers</loc>');
});
