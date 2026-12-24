import { useId, useState } from 'react';
import { CircleCheck, CircleHelp, CircleMinus, CircleX } from 'lucide-react';
import { getSpec, spec } from '@/lib/specs';
import { cx } from '@/lib/cx';
import { fieldClass } from '@/lib/styles';

type Status = 'ok' | 'bad' | 'unknown' | 'optional';

const minNozzle = Number(getSpec('filament.printerRequirements.nozzleTemp').value);
const minBed = Number(getSpec('filament.printerRequirements.bedTemp').value);

const atLeast = (entered: string, min: number): Status =>
  entered.trim() === '' || Number.isNaN(Number(entered)) ? 'unknown' : Number(entered) >= min ? 'ok' : 'bad';

const icons = {
  ok: { Icon: CircleCheck, className: 'text-ok', word: 'Met' },
  bad: { Icon: CircleX, className: 'text-bad', word: 'Not met' },
  unknown: { Icon: CircleHelp, className: 'text-fg-muted', word: 'Not entered' },
  optional: { Icon: CircleMinus, className: 'text-fg-muted', word: 'Optional' },
} as const;

const labelClass = 'font-display font-semibold text-fg-strong';

export default function PrinterChecker() {
  const id = useId();
  const [nozzle, setNozzle] = useState('');
  const [bed, setBed] = useState('');
  const [enclosed, setEnclosed] = useState(false);
  const [dual, setDual] = useState(false);

  const requiredForAnyPrint: { label: string; status: Status }[] = [
    { label: `Nozzle reaches ${spec('filament.printerRequirements.nozzleTemp')}`, status: atLeast(nozzle, minNozzle) },
    { label: `Bed reaches ${spec('filament.printerRequirements.bedTemp')}`, status: atLeast(bed, minBed) },
    { label: 'Enclosure', status: enclosed ? 'ok' : 'bad' },
  ];
  const results = [
    ...requiredForAnyPrint,
    {
      label: 'Two nozzles or a tool changer',
      status: (dual ? 'ok' : 'optional') as Status,
      note: 'Only needed for multi-material parts from Z-CAD. Pure Tullomer prints from one nozzle.',
    },
  ];
  const [nozzleCheck, bedCheck] = requiredForAnyPrint;
  const tempFails = [nozzleCheck, bedCheck].some((r) => r.status === 'bad');
  const tempsMissing = [nozzleCheck, bedCheck].some((r) => r.status === 'unknown');
  const verdict =
    tempFails || (!tempsMissing && requiredForAnyPrint.some((r) => r.status === 'bad'))
    ? 'Your printer is missing something Tullomer needs. See the items marked not met.'
    : tempsMissing
      ? 'Enter your nozzle and bed temperatures to finish the check.'
      : dual
        ? 'Your printer can print pure Tullomer and multi-material parts.'
        : 'Your printer can print pure Tullomer.';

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
        <label className="flex items-center gap-3 text-fg">
          <input type="checkbox" checked={enclosed} onChange={(e) => setEnclosed(e.target.checked)} className="size-5 accent-steel" />
          It has an enclosure
        </label>
        <label className="flex items-center gap-3 text-fg">
          <input type="checkbox" checked={dual} onChange={(e) => setDual(e.target.checked)} className="size-5 accent-steel" />
          It has two nozzles or a tool changer
        </label>
      </form>

      <div className="flex flex-col gap-4">
        <p role="status" className="type-card">
          {verdict}
        </p>
        <ul className="flex flex-col">
          {results.map((r) => {
            const { Icon, className, word } = icons[r.status];
            return (
              <li key={r.label} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-3 border-t border-border py-3">
                <Icon className={cx('mt-0.5 size-5', className)} strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <p className="font-semibold text-fg-strong">
                    {r.label} <span className={cx('type-caption', className)}>· {word}</span>
                  </p>
                  {'note' in r && <p className="type-caption">{r.note}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
