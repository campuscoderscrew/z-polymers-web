import { expect, test } from '@playwright/test';
import { pageFiles } from '../scripts/page-files.ts';

/** Every page the build writes, so a new page is looked at too. The 404 page has no address of its own. */
const paths = pageFiles(process.cwd()).map(({ page }) => page.path ?? '/nope');

/** What a thumb can hit without zooming in, and the WCAG 2.2 minimum for a mouse. */
const THUMB = 44;
const MOUSE = 24;
/** Letters smaller than this are hard to read at arm's length. */
const SMALLEST_TEXT = 11;
/** Past this many characters, the eye loses its place on the way back to the next line. */
const LONGEST_LINE = 95;
/** The brand guide's limit. Centered lines start in a different place each time, which is tiring in a long paragraph. */
const CENTERED_LINES = 3;

for (const path of paths) {
  test(`${path} is easy to read and tap`, async ({ page, hasTouch }, { project }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // Shows every entrance animation at its end.
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();

    const problems = await page.evaluate(
      async ({ smallest, longest, smallestText, centeredLines }) => {
        for (const image of document.images) image.loading = 'eager';
        await Promise.allSettled([...document.images].map((image) => image.decode()));
        await document.fonts.ready;

        const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
        const box = (element: Element) => element.getBoundingClientRect();
        const name = (element: Element) => (element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 40);

        // A link inside a sentence is as tall as its line. A card link covers its card, and a checkbox answers to its label.
        const target = (element: Element) =>
          (getComputedStyle(element, '::after').position === 'absolute' && element.closest('.relative')) || element.closest('label') || element;
        const hardToTap = all('a, button, input, select, textarea')
          .filter((element) => box(element).width > 0 && !element.closest('p, .sr-only'))
          .filter((element) => Math.round(box(target(element)).height) < smallest)
          .map((element) => `${name(element)}: ${Math.round(box(target(element)).height)}px tall`);

        const cutOff = all('main *')
          .filter((element) => /auto|scroll/.test(getComputedStyle(element).overflowX) && element.scrollWidth > element.clientWidth + 1)
          .map((element) => `${name(element)}: shows ${element.clientWidth} of ${element.scrollWidth}px`);

        const ownText = (element: Element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
        // A drawing shrinks to fit the screen, and its letters shrink with it.
        const textSize = (element: Element) =>
          parseFloat(getComputedStyle(element).fontSize) * (element instanceof SVGGraphicsElement ? element.getScreenCTM()!.a : 1);
        const tinyText = all('body *')
          .filter((element) => ownText(element) && box(element).width > 0 && !element.closest('.sr-only') && textSize(element) < smallestText)
          .map((element) => `${name(element)}: ${textSize(element).toFixed(1)}px`);

        const emptyBoxes = all('main [aria-hidden=true]')
          .filter((element) => element.tagName === 'DIV' && !element.textContent!.trim() && !element.querySelector('img, video'))
          .filter((element) => box(element).height > innerHeight / 5 && box(element).width > innerWidth / 2)
          .map((element) => `${Math.round(box(element).height)}px tall, above "${name(element.nextElementSibling ?? element)}"`);

        const paragraphs = all('main p, main li, main figcaption')
          .filter(ownText)
          .map((element) => ({ element, lines: Math.round(box(element).height / parseFloat(getComputedStyle(element).lineHeight)) }));
        const longLines = paragraphs
          .filter(({ element, lines }) => lines > 1 && element.innerText.length / lines > longest)
          .map(({ element, lines }) => `${name(element)}: ${Math.round(element.innerText.length / lines)} characters a line`);

        const longCentered = paragraphs
          .filter(({ element, lines }) => lines > centeredLines && getComputedStyle(element).textAlign === 'center')
          .map(({ element, lines }) => `${name(element)}: ${lines} lines`);

        // Numbers side by side in a row start at the same height, however long the note under each one is.
        const valueTop = (stat: Element) => Math.round(box(stat.querySelector('dd')!).top);
        const uneven = all('dl > div')
          .filter((stat) =>
            [...stat.parentElement!.children].some((other) => box(other).top === box(stat).top && valueTop(other) > valueTop(stat)),
          )
          .map((stat) => `${name(stat)} starts higher than its neighbor`);

        return { hardToTap, cutOff, tinyText, emptyBoxes, longLines, longCentered, uneven };
      },
      { smallest: hasTouch ? THUMB : MOUSE, longest: LONGEST_LINE, smallestText: SMALLEST_TEXT, centeredLines: CENTERED_LINES },
    );
    expect.soft(problems.hardToTap, 'too small to tap').toEqual([]);
    expect.soft(problems.cutOff, 'hidden until you scroll sideways').toEqual([]);
    expect.soft(problems.tinyText, 'too small to read').toEqual([]);
    expect.soft(problems.emptyBoxes, 'fills the screen and shows nothing').toEqual([]);
    expect.soft(problems.longLines, 'lines too long to follow').toEqual([]);
    expect.soft(problems.longCentered, 'too long to be centered').toEqual([]);
    expect.soft(problems.uneven, 'numbers in a row that don’t line up').toEqual([]);

    // A test can't tell whether a page looks good, so CI attaches these for people to look at.
    const picture = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-');
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.screenshot({
        path: `pictures/${picture}-${project.name.split('-')[0]}-${colorScheme}.jpg`,
        type: 'jpeg',
        quality: 70,
        fullPage: true,
      });
    }
  });
}
