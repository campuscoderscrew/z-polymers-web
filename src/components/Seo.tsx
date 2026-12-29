import { seoTags, type SeoProps } from '@/lib/seo';

export default function Seo(props: SeoProps) {
  const { title, canonical, meta } = seoTags(props);
  return (
    <>
      <title>{title}</title>
      {canonical && <link rel="canonical" href={canonical} />}
      {meta.map((tag) => (
        <meta key={tag.name ?? tag.property} {...tag} />
      ))}
    </>
  );
}
