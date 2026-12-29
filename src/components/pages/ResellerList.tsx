import { ArrowUpRight } from 'lucide-react';
import Button from '@/components/shared/Button';

const resellers: { name: string; region: string; url: string; offer: string; logo?: string }[] = [
  { name: 'Dynamism', region: 'North America', url: 'https://www.dynamism.com/material/material-brands/z-polymers.html', offer: 'Spools and 50 g pre-cut samples' },
  { name: '3D Printing Canada', region: 'Canada', url: 'https://3dprintingcanada.com/products/z-polymers-tullomer-high-strength-filament-1-75mm-5-metres', offer: 'Cut to order in 5 m lengths' },
];

export default function ResellerList({ headingLevel: Heading = 'h2' }: { headingLevel?: 'h2' | 'h3' }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {resellers.map(({ name, region, url, offer, logo }) => (
        <li
          key={name}
          className="group relative flex flex-col gap-3 rounded-card border border-border bg-surface p-6 transition-colors hover:border-accent"
        >
          {logo && <img src={logo} alt="" loading="lazy" decoding="async" className="h-10 w-auto self-start object-contain" />}
          <Heading className="type-card">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-fg-strong no-underline after:absolute after:inset-0 after:rounded-card hover:text-accent"
            >
              {name}
              <ArrowUpRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Heading>
          <p className="type-caption">
            {region}
            {' · '}
            {offer}
          </p>
        </li>
      ))}
      <li className="flex flex-col items-start gap-4 rounded-card border border-dashed border-border-control p-6">
        <Heading className="type-card">Buy direct, or become a reseller</Heading>
        <p className="type-body">Contact us for filament or fiber, or to carry Tullomer yourself.</p>
        <Button href="/contact">Contact us</Button>
      </li>
    </ul>
  );
}
