import { data, spec } from '@/lib/specs';

const { points, metric, unit, method } = data.reinforcement;
const max = Math.max(...points.map((p) => p.average));

export default function ReinforcementChart() {
  return (
    <figure className="m-0 rounded-card border border-border bg-surface p-6 md:p-8">
      <ul aria-label={`Average ${metric.toLowerCase()} by share of Tullomer`}>
        {points.map(({ percent, average }) => (
          <li key={percent} className="grid grid-cols-[2.5rem_minmax(0,1fr)_4.5rem] items-center gap-4 py-3">
            <span className="type-caption text-right">{percent}%</span>
            <div className="h-8">
              <div className="h-full rounded-r-btn bg-accent" style={{ width: `${(average / max) * 100}%` }} />
            </div>
            <span className="font-display text-sm font-semibold text-fg-strong tabular-nums">
              {average} {unit}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="type-caption mx-auto mt-4">
        Average {metric.toLowerCase()} (XY) of multi-material parts, not pure Tullomer, by share of Tullomer in the part.
        Polycarbonate with no Tullomer averages {spec('reinforcement.baseline')}. {method}. Real-world parts may differ.
      </figcaption>
    </figure>
  );
}
