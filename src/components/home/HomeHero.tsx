import { ArrowRight } from 'lucide-react';
import Button from '@/components/shared/Button';
import Eyebrow from '@/components/shared/Eyebrow';
import ZcadPreview from '@/components/home/ZcadPreview';
import { DATA_SHEET } from '@/lib/downloads';
import { spec } from '@/lib/specs';
import { ZCAD_APP } from '@/lib/links';

const chips = [
  `Reinforced parts: dual-nozzle or tool changer, ${spec('filament.printerRequirements.reinforcement.nozzleTemp')} nozzle`,
  `Pure Tullomer: ${spec('filament.printerRequirements.pure.nozzleTemp')} nozzle`,
  'No dry box needed',
];
const rise = 'block motion-safe:animate-[rise_0.8s_cubic-bezier(.2,.7,.2,1)_both]';

export default function HomeHero() {
  return (
    <div className="grid items-center gap-8 py-4 md:gap-12 md:py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div className="flex flex-col gap-6">
        <Eyebrow>Tullomer™ super polymer · Lowell, MA</Eyebrow>
        <h1 className="type-hero">
          <span className={rise}>Metal-grade strength</span>
          <span className={rise} style={{ animationDelay: '80ms' }}>
            from <span className="text-accent">your printer.</span>
          </span>
        </h1>
        <p className="type-lede">
          Tullomer is a liquid crystal polymer with {spec('filament.tensileStrength')} tensile strength at about{' '}
          {spec('filament.weightVsSteel')} the weight of steel. Print it pure to replace PEEK and ULTEM, or use Z-CAD to reinforce the parts you already make.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button href={ZCAD_APP}>
            Reinforce a part, free <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button variant="outline" href={DATA_SHEET} className="max-sm:hidden">
            Data sheet (PDF)
          </Button>
        </div>
        <ul className="flex flex-wrap gap-2 max-sm:hidden" aria-label="Printer requirements">
          {chips.map((c) => (
            <li key={c} className="type-caption rounded-btn border border-border px-2.5 py-1.5">
              {c}
            </li>
          ))}
        </ul>
      </div>
      <ZcadPreview quiet />
    </div>
  );
}
