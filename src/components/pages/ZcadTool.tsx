import { Globe, Monitor, type LucideIcon } from 'lucide-react';
import ZcadPreview from '@/components/home/ZcadPreview';
import CardLink from '@/components/shared/CardLink';
import SectionHeading from '@/components/shared/SectionHeading';
import { ZCAD_APP } from '@/lib/links';

const chips = ['Free', 'Exports 3MF', 'Stock printer hardware'];

const forms: { icon: LucideIcon; status: string; title: string; text: string; cta: { label: string; to: string } }[] = [
  {
    icon: Globe,
    status: 'Live',
    title: 'Z-CAD Web App',
    text: 'The full Z-CAD toolset in your browser: ranges, pillars, keep-out zones, per-layer overrides and reinforcement statistics. Needs a free account.',
    cta: { label: 'Open the web app', to: ZCAD_APP },
  },
  {
    icon: Monitor,
    status: 'Coming',
    title: 'Desktop Z-CAD',
    text: 'An installable version for teams that work offline or inside secure environments.',
    cta: { label: 'Get notified', to: '/contact?topic=z-cad' },
  },
];

export default function ZcadTool() {
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-6">
        <ul className="flex flex-wrap gap-2" aria-label="Z-CAD at a glance">
          {chips.map((c) => (
            <li key={c} className="type-caption rounded-btn border border-border px-2.5 py-1.5">
              {c}
            </li>
          ))}
        </ul>
        <ZcadPreview />
      </div>

      <div>
        <SectionHeading
          label="Ways to run it"
          title="In your browser, and soon on your desktop"
          intro="The web app is free with an account. Its wiki and user guides cover printer profiles and print settings."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {forms.map(({ icon: Icon, status, title, text, cta }) => (
            <article
              key={title}
              className="group relative flex flex-col gap-4 rounded-card border border-border bg-surface p-7 transition-colors hover:border-accent"
            >
              <div className="flex items-center justify-between">
                <div className="grid size-11 place-items-center rounded-btn border border-border text-fg-strong">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className="type-caption uppercase tracking-wider">{status}</span>
              </div>
              <h3 className="type-card">{title}</h3>
              <p className="type-body">{text}</p>
              <CardLink to={cta.to} className="mt-auto pt-2">
                {cta.label}
              </CardLink>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
