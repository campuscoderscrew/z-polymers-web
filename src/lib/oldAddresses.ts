/**
 * Pages of the previous z-polymers.com that live somewhere else here. Search engines and other sites still link to them.
 * vercel.json repeats the list, because the host answers first. tests/old-site.test.ts keeps the two the same.
 */
export const movedPages: [from: string, to: string][] = [
  ['/news', '/resources'],
  ['/product-info', '/material'],
  ['/product-specs', '/resources'],
  // An invitation to a trade show in June 2024.
  ['/news/f/join-us-at-rapid-tct---la', '/resources'],
  [
    '/news/f/dynamism-is-now-offering-z-polymers-tullomer™-filament',
    '/news/f/dynamism-is-now-offering-z-polymers-tullomer-filament',
  ],
];

/** The old Product Info page held both products. This is how a link pointed at the fiber half. */
export const OLD_FIBER_LINK = '#5db017ec-bd1b-4eb4-b4be-ce2848047f75';
