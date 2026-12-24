const SITE = 'https://z-polymers.com';

type Props = {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
  image?: string;
};

export default function Seo({ title, description, path, noindex, image = '/og-image.png' }: Props) {
  const fullTitle = title.includes('Z-Polymers') ? title : `${title} | Z-Polymers`;
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {path && <link rel="canonical" href={`${SITE}${path}`} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Z-Polymers" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {path && <meta property="og:url" content={`${SITE}${path}`} />}
      <meta property="og:image" content={`${SITE}${image}`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}
