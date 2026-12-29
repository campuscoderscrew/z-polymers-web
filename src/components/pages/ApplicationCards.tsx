import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Box } from 'lucide-react';
import { cx } from '@/lib/cx';
import { spec } from '@/lib/specs';

type Use = 'Pure Tullomer' | 'Multi-material';

type Application = {
  tag: Use;
  title: string;
  text: string;
  image?: { src: string; alt: string; caption?: string };
  /** Shown on Home. */
  featured?: boolean;
};

const applications: Application[] = [
  {
    tag: 'Pure Tullomer',
    title: 'UHV fixtures',
    text: "Lowest outgassing of any commercially available 3D printed polymer. In Lund University's 2025 vacuum tests, it was the lowest of the printed plastics measured.",
  },
  {
    tag: 'Pure Tullomer',
    title: 'Space flight hardware',
    featured: true,
    image: { src: '/images/applications/space-flight.jpg', alt: 'Two small white Tullomer parts, a curved mount and a slotted cap, on a workbench' },
    text: 'Low-mass, low-outgassing parts as an alternative to PEEK and ULTEM. UL 94 V-0 expected.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Gears, pulleys and sprockets',
    featured: true,
    image: { src: '/images/applications/gears.jpg', alt: 'Two 3D printed gears with raised hubs, side by side', caption: 'Left: pure Tullomer. Right: polycarbonate reinforced with Tullomer.' },
    text: 'Strong, wear-resistant gears printed on demand instead of machined.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Ultra high strength parts',
    featured: true,
    image: { src: '/images/applications/impeller.jpg', alt: '3D printed Tullomer impeller with thin curved blades' },
    text: 'Metal-like XY strength and stiffness in a printed part, compared with PEEK or aluminum.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'C-parts and fasteners',
    featured: true,
    image: { src: '/images/applications/washer.jpg', alt: '3D printed Tullomer flanged washer' },
    text: 'Print spares on demand, with less inventory and shorter lead times.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Drone bodies and electronics housings',
    image: { src: '/images/applications/wing-section.jpg', alt: 'Cut end of a 3D printed wing section showing its internal ribs' },
    text: 'RF transparency and high stiffness in one printed part: non-conductive and low mass, with UL 94 V-0 expected.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Chemically inert parts',
    text: 'Custom fixturing for industrial spray-wash and ultrasonic-bath applications.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Autoclave parts',
    featured: true,
    image: { src: '/images/applications/drill-guide.jpg', alt: 'White printed clamp holding a steel drill, between a metal clamp and a green printed block' },
    text: `A PEEK alternative for 3D-printed surgical guides, autoclave-safe and stable to ${spec('filament.heatDeflectionTemp')}.`,
  },
  {
    tag: 'Multi-material',
    title: 'Jigs and fixtures',
    text: 'Stiff, stable fixtures without the cost of a full-Tullomer part.',
  },
  {
    tag: 'Multi-material',
    title: 'Production tooling',
    text: 'Reinforced printed press inserts, designed faster with Z-CAD.',
  },
  {
    tag: 'Multi-material',
    title: 'Robotic end-effectors',
    text: 'Light, stiff grippers and robot parts, compared with Onyx or aluminum.',
  },
  {
    tag: 'Multi-material',
    title: 'Structural brackets',
    featured: true,
    image: { src: '/images/applications/reinforced-lever.jpg', alt: 'Black printed lever with pale Tullomer reinforcement lines running around both holes' },
    text: 'Lightweight metal replacement printed on desktop dual-nozzle printers.',
  },
  {
    tag: 'Multi-material',
    title: 'O&P sockets',
    text: 'Reinforced sockets and components that are lighter, stiffer and patient-specific.',
  },
  {
    tag: 'Multi-material',
    title: 'TPU belts',
    text: 'Reinforced TPU drive belts that flex but stay stiff in tension.',
  },
];

const filters = ['All', 'Pure Tullomer', 'Multi-material'] as const;

export default function ApplicationCards({ featured = false }: { featured?: boolean }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const inFilter = (name: (typeof filters)[number]) => applications.filter((a) => name === 'All' || a.tag === name);
  const shown = featured ? applications.filter((a) => a.featured) : inFilter(filter);

  return (
    <div className="flex w-full flex-col gap-8">
      {!featured && (
        <div role="group" aria-label="Filter applications" className="flex flex-wrap gap-2">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={cx(
                'inline-flex min-h-11 items-center gap-2 rounded-btn border px-4 font-display font-semibold transition-colors',
                filter === name
                  ? 'border-steel bg-steel text-white'
                  : 'border-border-control bg-transparent text-fg-strong hover:border-accent hover:text-accent',
              )}
            >
              {name}
              <span className="text-sm tabular-nums">{inFilter(name).length}</span>
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ tag, title, text, image }) => (
          <article key={title} className="flex flex-col overflow-hidden rounded-card border border-border bg-surface">
            {image ? (
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            ) : (
              <div className="grid aspect-[16/10] place-items-center bg-bg-alt text-fg-muted" aria-hidden="true">
                <Box className="size-10" strokeWidth={1.75} />
              </div>
            )}
            <div className="flex flex-1 flex-col gap-2 p-6">
              {image?.caption && <p className="type-caption">{image.caption}</p>}
              <p className="type-label">{tag}</p>
              <h3 className="type-card">{title}</h3>
              <p className="type-body">{text}</p>
            </div>
          </article>
        ))}

        {!featured && (
          <article className="group relative flex flex-col justify-center gap-4 rounded-card border border-dashed border-border-control p-7 transition-colors hover:border-accent">
            <p className="type-label">Your part?</p>
            <p className="type-body">
              If your application isn't listed, we'll review whether Tullomer fits and help you get a first part printed.
            </p>
            <Link
              to="/contact?topic=review"
              className="inline-flex items-center gap-2 font-display font-semibold text-accent no-underline after:absolute after:inset-0 after:rounded-card hover:text-link-hover"
            >
              Request an application review
              <ArrowRight
                className="size-4 motion-safe:transition-transform group-hover:translate-x-1"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </article>
        )}
      </div>
    </div>
  );
}
