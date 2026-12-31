import type { ReactNode } from 'react';
import { spec } from '@/lib/specs';

const nozzle = `${spec('filament.printerRequirements.reinforcement.nozzleTemp')} nozzle`;
const body = 'fill-surface stroke-accent';
const hole = 'fill-bg-alt stroke-accent';
const tullomer = 'fill-fg-strong';
const holes = [72, 142, 212];

const figures: Record<string, ReactNode> = {
  model: (
    <>
      <rect x="40" y="62" width="220" height="56" className={body} strokeWidth="1.5" />
      {holes.map((x) => (
        <rect key={x} x={x} y="62" width="16" height="56" className={hole} strokeWidth="1.2" />
      ))}
      <text x="40" y="148" className="fill-fg-muted" fontSize="13">
        bracket.stl · section view
      </text>
    </>
  ),
  reinforce: (
    <>
      <rect x="40" y="62" width="220" height="56" className={body} strokeWidth="1.5" />
      {[70, 86, 102].map((y) => (
        <rect key={y} x="44" y={y} width="212" height="5" className={tullomer} />
      ))}
      {holes.map((x) => (
        <rect key={x} x={x} y="62" width="16" height="56" className={hole} strokeWidth="1.2" />
      ))}
      {holes.map((x) => (
        <rect key={x} x={x - 4} y="66" width="24" height="48" fill="none" className="stroke-fg-strong" strokeWidth="2" />
      ))}
      <text x="40" y="148" className="fill-fg-strong" fontSize="13">
        + reinforcement body · optimized
      </text>
    </>
  ),
  print: (
    <>
      <rect x="70" y="18" width="160" height="34" className={body} strokeWidth="1.5" />
      <path d="M108 52h14l-7 14z" className="fill-accent" />
      <path d="M178 52h14l-7 14z" className={tullomer} />
      <text x="90" y="40" className="fill-fg" fontSize="12">
        BASE
      </text>
      <text x="156" y="40" className="fill-fg-strong" fontSize="12">
        TULLOMER
      </text>
      <rect x="40" y="80" width="220" height="40" className={body} strokeWidth="1.5" />
      <rect x="44" y="88" width="212" height="4" className={tullomer} />
      <rect x="44" y="102" width="140" height="4" className={tullomer} />
      <line x1="40" y1="128" x2="260" y2="128" className="stroke-fg-muted" strokeWidth="1" />
      <text x="40" y="148" className="fill-fg-muted" fontSize="13">
        export 3MF · {nozzle}
      </text>
    </>
  ),
};

const steps = [
  {
    n: '01',
    label: 'Your model',
    fig: 'model',
    alt: 'A plain bracket model',
    text: 'Upload the STL, 3MF, OBJ or STEP file you already print. No redesign needed.',
  },
  {
    n: '02',
    label: 'Z-CAD adds reinforcement',
    fig: 'reinforce',
    alt: 'The same bracket with Tullomer reinforcement layers inside',
    text: 'Z-CAD generates the second model automatically, with layers and rings around holes, and tells you how many grams of Tullomer it needs.',
  },
  {
    n: '03',
    label: 'Print on two nozzles',
    fig: 'print',
    alt: 'A dual-nozzle print head printing base material and Tullomer',
    text: `Export a 3MF and print on a dual-nozzle or tool-changer printer with a ${nozzle}. No dry box needed. Do not use an AMS: run Tullomer from an open-air spool holder.`,
  },
];

export default function HowZcadWorks() {
  return (
    <ol className="grid gap-x-8 border-t border-border-control max-md:divide-y max-md:divide-border md:grid-cols-3 md:grid-rows-[auto_auto_auto]">
      {steps.map((s) => (
        // Label, drawing and text share their rows, so the drawings line up when one label needs two lines.
        <li key={s.n} className="grid min-w-0 gap-y-4 py-7 md:row-span-3 md:grid-rows-subgrid">
          <span className="type-label">
            {s.n} · {s.label}
          </span>
          <svg
            viewBox="0 0 300 170"
            role="img"
            aria-label={s.alt}
            className="h-auto w-full rounded-card border border-border bg-bg font-body"
          >
            {figures[s.fig]}
          </svg>
          <p className="type-body">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
