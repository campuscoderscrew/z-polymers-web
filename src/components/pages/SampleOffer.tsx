import Button from '@/components/shared/Button';
import SectionHeading from '@/components/shared/SectionHeading';
import { CANADA_BY_LENGTH } from '@/lib/links';

const samples = [
  {
    label: 'Sample at Dynamism',
    href: 'https://www.dynamism.com/material/material-brands/z-polymers/z-polymers-tullomer-50g.html',
  },
  {
    label: 'Short lengths at 3D Printing Canada',
    href: CANADA_BY_LENGTH,
  },
];

export default function SampleOffer() {
  return (
    <div>
      <SectionHeading title="Try a sample first" />
      <div className="grid items-center gap-8 md:grid-cols-[2fr_3fr] md:gap-16">
        <img
          src="/images/sample-pack.jpg"
          alt="A coil of cream-colored Tullomer filament in a clear zip bag with the Z-Polymers logo"
          width={900}
          height={1200}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full rounded-card object-cover"
        />
        <div className="flex flex-col gap-4">
          <p className="type-body">
            You don't need a full spool to test Tullomer. Dynamism sells a 50 g sample, and 3D Printing Canada sells 5 m
            lengths.
          </p>
          <div className="flex flex-wrap gap-3">
            {samples.map(({ label, href }) => (
              <Button key={href} variant="outline" href={href}>
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
