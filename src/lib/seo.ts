export const SITE = 'https://z-polymers.com';

export type SeoProps = {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
  image?: string;
};

/** What search engines and link previews read about one page. <Seo> and the build (scripts/page-files.ts) both use it. */
export function seoTags({ title, description, path, noindex, image = '/og-image.png' }: SeoProps) {
  const fullTitle = title.includes('Z-Polymers') ? title : `${title} | Z-Polymers`;
  const url = path && `${SITE}${path}`;
  return {
    title: fullTitle,
    canonical: url,
    meta: [
      { name: 'description', content: description },
      ...(noindex ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Z-Polymers' },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      ...(url ? [{ property: 'og:url', content: url }] : []),
      { property: 'og:image', content: `${SITE}${image}` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ] as { name?: string; property?: string; content: string }[],
  };
}
