import Button from '@/components/shared/Button';

const samples = [
  {
    label: '50 g sample at Dynamism',
    href: 'https://www.dynamism.com/material/material-brands/z-polymers/z-polymers-tullomer-50g.html',
  },
  {
    label: '5 m lengths at 3D Printing Canada',
    href: 'https://3dprintingcanada.com/products/z-polymers-tullomer-high-strength-filament-1-75mm-5-metres',
  },
];

export default function SampleOffer() {
  return (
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
        <h2 className="type-section text-left">Try a sample first</h2>
        <p className="type-body">You don't need a full spool to test Tullomer. Two resellers sell smaller amounts.</p>
        <div className="flex flex-wrap gap-3">
          {samples.map(({ label, href }) => (
            <Button key={href} variant="outline" href={href}>
              {label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
