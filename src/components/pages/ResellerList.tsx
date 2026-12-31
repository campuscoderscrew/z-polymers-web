import { ArrowUpRight } from 'lucide-react';
import Button from '@/components/shared/Button';
import { CANADA_BY_LENGTH } from '@/lib/links';

const resellers: { name: string; region: string; url: string; offer: string; logo?: string }[] = [
  { name: 'Dynamism', region: 'North America', url: 'https://www.dynamism.com/material/material-brands/z-polymers.html', offer: 'Spools and 50 g pre-cut samples' },
  { name: '3D Printing Canada', region: 'Canada', url: CANADA_BY_LENGTH, offer: 'Cut to order in 5 m lengths' },
];

export default function ResellerList({ headingLevel: Heading = 'h2' }: { headingLevel?: 'h2' | 'h3' }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {resellers.map(({ name, region, url, offer, logo }) => (
        <li
          key={name}
          className="flex flex-col items-start gap-4 rounded-card border border-border bg-surface p-6"
        >
          {logo && <img src={logo} alt="" loading="lazy" decoding="async" className="h-10 w-auto object-contain" />}
          <div>
            <Heading className="type-card">{name}</Heading>
            <p className="type-caption">{region}</p>
          </div>
          <p className="type-body">{offer}</p>
          <Button href={url} className="mt-auto">
            Shop at {name} <ArrowUpRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </li>
      ))}
      <li className="flex flex-col items-start gap-4 rounded-card border border-dashed border-border-control p-6">
        <Heading className="type-card">Buy direct, or become a reseller</Heading>
        <p className="type-body">Contact us for filament or fiber, or to carry Tullomer yourself.</p>
        <Button variant="outline" href="/contact" className="mt-auto">
          Contact us
        </Button>
      </li>
    </ul>
  );
}
