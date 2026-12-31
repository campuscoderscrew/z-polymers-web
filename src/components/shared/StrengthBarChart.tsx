import { comparison, data, specMethod } from '@/lib/specs';
import Eyebrow from '@/components/shared/Eyebrow';

const TICKS = 5;
/** A bar longer than this share of the chart has no room beside it, so its number goes inside. */
const LONG_BAR = 0.85;

export default function StrengthBarChart() {
  const others = comparison('tensileStrength');
  const rows = [
    { name: 'Tullomer', value: data.filament.tensileStrength.value, us: true },
    ...others.items.map((i) => ({ ...i, us: false })),
  ];
  const max = Math.max(...rows.map((r) => r.value)) || 1;
  const pct = (v: number) => `${(v / max) * 100}%`;
  const method = specMethod('filament.tensileStrength');

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
      <div className="flex flex-col gap-5">
        <Eyebrow>Tensile strength</Eyebrow>
        <h2 className="type-section text-left">Stronger than the filaments it replaces</h2>
        <p className="type-lede">
          Tullomer prints at a lower temperature than PEEK, needs no annealing, and comes off the bed with a higher
          tensile strength than glass- and carbon-filled engineering filaments.
        </p>
      </div>

      <figure className="m-0">
        <div className="flex flex-col" role="list" aria-label={`Tensile strength in ${others.unit}`}>
          {rows.map((r) => (
            <div key={r.name} role="listitem" className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-4 py-2.5">
              <span className={`type-caption text-right ${r.us ? 'font-semibold text-fg-strong' : ''}`}>{r.name}</span>
              <div className="relative h-10 border-r border-border bg-[repeating-linear-gradient(90deg,var(--z-border)_0_1px,transparent_1px_20%)]">
                <div
                  className={`absolute inset-y-1.5 left-0 origin-left rounded-r-btn motion-safe:animate-[grow_1.1s_cubic-bezier(.2,.7,.2,1)_both] ${
                    r.us ? 'inset-y-0.5 bg-accent' : 'border border-border-control bg-surface'
                  }`}
                  style={{ width: pct(r.value) }}
                />
                <span
                  className={`absolute top-1/2 -translate-y-1/2 text-sm tabular-nums ${
                    r.us ? 'font-semibold text-bg' : 'text-fg-strong'
                  }`}
                  style={
                    r.us || r.value > max * LONG_BAR
                      ? { right: `calc(100% - ${pct(r.value)} + 0.75rem)` }
                      : { left: `calc(${pct(r.value)} + 0.625rem)` }
                  }
                >
                  {r.us ? `${r.value} ${others.unit}` : r.value}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4" aria-hidden="true">
          <span />
          <div className="relative h-5">
            {Array.from({ length: TICKS + 1 }, (_, i) => (
              <span
                key={i}
                className={`type-caption absolute whitespace-nowrap ${i === 0 ? '' : i === TICKS ? '-translate-x-full' : '-translate-x-1/2'}`}
                style={{ left: `${(i / TICKS) * 100}%` }}
              >
                {Math.round((max / TICKS) * i)}
                {i === TICKS && ` ${others.unit}`}
              </span>
            ))}
          </div>
        </div>
        <figcaption className="type-caption mt-4">
          Tensile strength, {others.unit}. {method ? `Tullomer: minimum value measured, tested to ${method}.` : 'Test method to be confirmed.'}
          {' '}Others: manufacturer data sheets, ISO 527. The test methods differ, so treat this as a guide.
        </figcaption>
      </figure>
    </div>
  );
}
