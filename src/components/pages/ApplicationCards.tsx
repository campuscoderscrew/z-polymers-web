import { Link } from 'react-router';
import { ArrowRight, Box } from 'lucide-react';
import { spec } from '@/lib/specs';

type Use = 'Pure Tullomer' | 'Multi-material';

const applications: { tag: Use; title: string; text: string; image?: { src: string; alt: string } }[] = [
  {
    tag: 'Pure Tullomer',
    title: 'UHV fixtures',
    text: 'Lowest outgassing of any commercially available 3D printed polymer, independently tested by Lund University.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Space flight hardware',
    image: { src: '/images/applications/space-flight.jpg', alt: 'Two small white Tullomer parts, a curved mount and a slotted cap, on a workbench' },
    text: 'Low-mass, low-outgassing parts as an alternative to PEEK and ULTEM. UL 94 V-0 expected.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Gears, pulleys and sprockets',
    image: { src: '/images/applications/gears.jpg', alt: 'Two 3D printed Tullomer gears with raised hubs, side by side' },
    text: 'Strong, wear-resistant gears printed on demand instead of machined.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'Ultra high strength parts',
    image: { src: '/images/applications/impeller.jpg', alt: '3D printed Tullomer impeller with thin curved blades' },
    text: 'Metal-like XY strength and stiffness in a printed part, compared with PEEK or aluminum.',
  },
  {
    tag: 'Pure Tullomer',
    title: 'C-parts and fasteners',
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

export default function ApplicationCards() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {applications.map(({ tag, title, text, image }) => (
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
            <p className="type-label">{tag}</p>
            <h3 className="type-card">{title}</h3>
            <p className="type-body">{text}</p>
          </div>
        </article>
      ))}

      <article className="group relative flex flex-col justify-center gap-4 rounded-card border border-dashed border-border-control p-7 transition-colors hover:border-accent">
        <p className="type-label">Your part?</p>
        <p className="type-body">
          If your application isn't listed, we'll review whether Tullomer fits and help you get a first part printed.
        </p>
        <Link
          to="/contact"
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
    </div>
  );
}
