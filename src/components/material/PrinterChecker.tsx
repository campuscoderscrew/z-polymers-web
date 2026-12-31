import { useId, useState } from 'react';
import { CircleCheck, CircleHelp, CircleX } from 'lucide-react';
import { data, spec } from '@/lib/specs';
import { cx } from '@/lib/cx';
import { fieldClass } from '@/lib/styles';

type Status = 'ok' | 'bad' | 'unknown';
type Check = { label: string; status: Status };

const needs = data.filament.printerRequirements;

const atLeast = (entered: string, min: number): Status =>
  entered.trim() === '' || Number.isNaN(Number(entered)) ? 'unknown' : Number(entered) >= min ? 'ok' : 'bad';

const icons = {
  ok: { Icon: CircleCheck, className: 'text-ok', word: 'Met' },
  bad: { Icon: CircleX, className: 'text-bad', word: 'Not met' },
  unknown: { Icon: CircleHelp, className: 'text-fg-muted', word: 'Not entered' },
} as const;

const labelClass = 'font-display font-semibold text-fg-strong';

export default function PrinterChecker() {
  const id = useId();
  const [nozzle, setNozzle] = useState('');
  const [bed, setBed] = useState('');
  const [enclosed, setEnclosed] = useState(false);
  const [dual, setDual] = useState(false);

  // An empty form hasn't failed anything yet.
  const started = Boolean(nozzle || bed || enclosed || dual);
  const ticked = (yes: boolean): Status => (yes ? 'ok' : started ? 'bad' : 'unknown');

  const checksFor = (way: 'pure' | 'reinforcement'): Check[] => [
    { label: `Nozzle reaches ${spec(`filament.printerRequirements.${way}.nozzleTemp`)}`, status: atLeast(nozzle, needs[way].nozzleTemp.value) },
    { label: `Bed reaches ${spec(`filament.printerRequirements.${way}.bedTemp`)}`, status: atLeast(bed, needs[way].bedTemp.value) },
    { label: 'Enclosure', status: ticked(enclosed) },
  ];
  const pure = checksFor('pure');
  const reinforcement: Check[] = [
    ...checksFor('reinforcement'),
    { label: 'Two nozzles or a tool changer', status: ticked(dual) },
  ];
  const ways = [
    { title: 'Pure Tullomer parts', note: 'Pure Tullomer prints from one nozzle.', checks: pure },
    { title: 'Reinforced parts with Z-CAD', note: 'Tullomer inside a second material.', checks: reinforcement },
  ];

  const passes = (checks: Check[]) => checks.every((c) => c.status === 'ok');
  const temps = reinforcement.slice(0, 2);
  const canStillPass = temps.some((c) => c.status === 'unknown') && !temps.some((c) => c.status === 'bad');
  const verdict = passes(pure)
    ? passes(reinforcement)
      ? 'Your printer can print pure Tullomer and multi-material parts.'
      : 'Your printer can print pure Tullomer.'
    : passes(reinforcement)
      ? 'Your printer can reinforce parts with Tullomer. It runs cooler than Z-Polymers recommends for pure Tullomer.'
      : canStillPass
        ? 'Enter your nozzle and bed temperatures to finish the check.'
        : 'Your printer is missing something Tullomer needs. See the items marked not met.';

  return (
    <div className="grid gap-6 rounded-card border border-border bg-surface p-6 md:grid-cols-2 md:gap-10 md:p-8">
      <form className="flex flex-col gap-5" aria-label="Your printer" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-nozzle`} className={labelClass}>
            Highest nozzle temperature (°C)
          </label>
          <input
            id={`${id}-nozzle`}
            type="number"
            inputMode="numeric"
            min={0}
            value={nozzle}
            onChange={(e) => setNozzle(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-bed`} className={labelClass}>
            Highest bed temperature (°C)
          </label>
          <input
            id={`${id}-bed`}
            type="number"
            inputMode="numeric"
            min={0}
            value={bed}
            onChange={(e) => setBed(e.target.value)}
            className={fieldClass}
          />
        </div>
        <label className="flex min-h-11 items-center gap-3 text-fg">
          <input type="checkbox" checked={enclosed} onChange={(e) => setEnclosed(e.target.checked)} className="size-5 accent-steel" />
          It has an enclosure
        </label>
        <label className="flex min-h-11 items-center gap-3 text-fg">
          <input type="checkbox" checked={dual} onChange={(e) => setDual(e.target.checked)} className="size-5 accent-steel" />
          It has two nozzles or a tool changer
        </label>
      </form>

      <div className="flex flex-col gap-4">
        <p role="status" className="type-card">
          {verdict}
        </p>
        {ways.map(({ title, note, checks }) => (
          <section key={title} aria-label={title}>
            <h3 className={labelClass}>{title}</h3>
            <p className="type-caption mb-3">{note}</p>
            <ul className="flex flex-col">
              {checks.map((check) => {
                const { Icon, className, word } = icons[check.status];
                return (
                  <li key={check.label} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-3 border-t border-border py-3">
                    <Icon className={cx('mt-0.5 size-5', className)} strokeWidth={1.75} aria-hidden="true" />
                    <p className="font-display font-semibold text-fg-strong">
                      {check.label} <span className={cx('type-caption', className)}>· {word}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="type-caption">
          Recommended temperatures for consumer printers, from the Tullomer product guide. High-temperature printers give
          the best results with pure Tullomer.
        </p>
      </div>
    </div>
  );
}
