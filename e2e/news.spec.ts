import { expect, test } from '@playwright/test';
import { pageFiles } from '../scripts/page-files.ts';

const posts = pageFiles(process.cwd()).flatMap(({ page }) => (page.path?.startsWith('/news/f/') ? [page.path] : []));

test('links in a news post show words, not an address', async ({ page }) => {
  await page.goto('/news/f/affoa-names-nuream-and-z-polymers-the-new-awardees-of-the-product');
  const link = (name: string) => page.locator('article p').getByRole('link', { name, exact: true });
  await expect(link('the program page')).toHaveAttribute('href', 'https://affoa.org/home/product-accelerator-for-functional-fabrics-3-0/');
  await expect(link('the first awardees')).toHaveAttribute('href', /^https:\/\/affoa\.org\/affoa-announces-first-awardees-/);
});

// Where a line ends depends on the screen, so this looks at the rule that keeps the name whole, not at one width.
for (const path of ['/resources', ...posts]) {
  test(`${path} never splits the company name in its news text`, async ({ page }) => {
    await page.goto(path);
    // A post, or the cards that lead to posts. Resources has cards for videos too.
    const news = page.locator('article:has(h1, a[href^="/news/f/"])');
    await expect(news.first()).toBeVisible();
    const canSplit = await news.locator('h1, h2, h3, p').evaluateAll((blocks) =>
      blocks.flatMap((block) => {
        const texts = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        const found: string[] = [];
        while (texts.nextNode()) {
          const { textContent, parentElement } = texts.currentNode;
          if (/Z-(?:Polymers|CAD)/.test(textContent!) && getComputedStyle(parentElement!).whiteSpace !== 'nowrap') found.push(textContent!.slice(0, 60));
        }
        return found;
      }),
    );
    expect(canSplit).toEqual([]);
  });
}
