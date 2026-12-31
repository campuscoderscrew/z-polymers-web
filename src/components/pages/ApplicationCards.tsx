import { useState } from 'react';
import { Box } from 'lucide-react';
import CardLink from '@/components/shared/CardLink';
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
    image: { src: '/images/applications/wing-cream.jpg', alt: 'Cream 3D printed wing section with thin ribs inside, seen from the cut end' },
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

function ApplicationCard({ tag, title, text, image }: Application) {
  return (
    <article className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6">
      <div className="flex flex-col items-center gap-2 text-center">
        {image ? (
          <img src={image.src} alt={image.alt} loading="lazy" decoding="async" className="mb-2 size-48 rounded-full object-cover" />
        ) : (
          <div className="mb-2 grid size-48 place-items-center rounded-full bg-bg-alt text-fg-muted max-sm:hidden" aria-hidden="true">
            <Box className="size-10" strokeWidth={1.75} />
          </div>
        )}
        {image?.caption && <p className="type-caption">{image.caption}</p>}
        <p className="type-label">{tag}</p>
        <h3 className="type-card">{title}</h3>
      </div>
      <p className="type-body">{text}</p>
    </article>
  );
}

const gridClass = 'grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3';

/** The few on Home. */
export function FeaturedApplications() {
  return (
    <div className={gridClass}>
      {applications.filter((a) => a.featured).map((a) => (
        <ApplicationCard key={a.title} {...a} />
      ))}
    </div>
  );
}

const filters = ['All', 'Pure Tullomer', 'Multi-material'] as const;
type Filter = (typeof filters)[number];
const matching = (filter: Filter) => applications.filter((a) => filter === 'All' || a.tag === filter);

/** All of them, with a filter and an invitation to ask about your own part. */
export default function ApplicationCards() {
  const [filter, setFilter] = useState<Filter>('All');

  return (
    <div className="flex w-full flex-col gap-8">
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
            <span className="text-sm tabular-nums">{matching(name).length}</span>
          </button>
        ))}
      </div>

      <div className={gridClass}>
        {matching(filter).map((a) => (
          <ApplicationCard key={a.title} {...a} />
        ))}
        <article className="group relative flex flex-col justify-center gap-4 rounded-card border border-dashed border-border-control p-7 transition-colors hover:border-accent">
          <p className="type-label">Your part?</p>
          <p className="type-body">
            If your application isn't listed, we'll review whether Tullomer fits and help you get a first part printed.
          </p>
          <CardLink to="/contact?topic=review">Request an application review</CardLink>
        </article>
      </div>
    </div>
  );
}
