import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/shared/SectionHeading';

const products = [
  {
    to: '/material',
    title: 'Filament for 3D printing',
    text: 'Print whole parts in pure Tullomer, or use it to reinforce the materials you already print. Sold in 1 kg and 500 g spools.',
    cta: 'Explore the filament',
    image: { src: '/images/printing-tullomer.jpg', alt: 'A desktop 3D printer laying down a honeycomb panel in Tullomer' },
  },
  {
    to: '/material/fiber',
    title: 'Fiber for textiles',
    text: 'Ultra-fine monofilament for functional fabrics and technical textiles.',
    cta: 'Explore the fiber',
    image: { src: '/images/tullomer-fiber.jpg', alt: 'Spools of pale gold Tullomer fiber stacked in the Z-Polymers lab' },
  },
];

export default function ProductCards() {
  return (
    <div>
      <SectionHeading label="Two products" title="One material, sold two ways" />
      <div className="grid gap-6 md:grid-cols-2">
        {products.map(({ to, title, text, cta, image }) => (
          <article
            key={to}
            className="group relative flex flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors hover:border-accent"
          >
            <img src={image.src} alt={image.alt} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />
            <div className="flex flex-1 flex-col gap-3 p-7">
              <h3 className="type-card">{title}</h3>
              <p className="type-body">{text}</p>
              <Link
                to={to}
                className="mt-auto inline-flex items-center gap-2 pt-2 font-display font-semibold text-accent no-underline after:absolute after:inset-0 after:rounded-card hover:text-link-hover"
              >
                {cta}
                <ArrowRight
                  className="size-4 motion-safe:transition-transform group-hover:translate-x-1"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
