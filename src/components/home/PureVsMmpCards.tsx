import ChecklistCard from '../shared/ChecklistCard';
import { spec } from '@/lib/specs';

const needs = (way: 'pure' | 'reinforcement', part: string) => spec(`filament.printerRequirements.${way}.${part}`);

export default function PureVsMmpCards() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <ChecklistCard
        label="Pure Tullomer"
        title="Replace PEEK and ULTEM"
        items={[
          'Ultra-low outgassing for vacuum and space',
          'RF-transparent and non-conductive',
          'Halogen-free, UL 94 V-0 expected',
          'Resists acids, caustics and autoclave sterilization',
          `On consumer printers: a nozzle at ${needs('pure', 'nozzleTemp')} to ${needs('pure', 'nozzleTempHigh')} and a bed at ${needs('pure', 'bedTemp')} or more`,
        ]}
        bestFor="Best for UHV fixtures, flight hardware, drone and RF housings, gears."
      />
      <ChecklistCard
        label="Multi-material with Z-CAD"
        title="Reinforce the parts you already print"
        items={[
          'Tullomer reinforcement inside a second material, such as PC, ASA, nylon or TPU',
          'Strong enough to replace machined aluminum in many brackets and tooling',
          `Runs on desktop dual-nozzle printers with a ${needs('reinforcement', 'nozzleTemp')} nozzle and a ${needs('reinforcement', 'bedTemp')} bed, no proprietary hardware`,
          'Z-CAD generates and places the reinforcement for you',
        ]}
        bestFor="Best for jigs and fixtures, tooling, end-effectors, brackets, O&P sockets."
      />
    </div>
  );
}
