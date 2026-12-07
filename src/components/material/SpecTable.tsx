/**
 * #17 Spec table · Sprint 49, task 1
 * Used on: Material (heading "At a glance" comes from <Band heading>)
 * Three groups of label | value rows, all read from tullomer.json via @/lib/specs.
 * A dash means the value is not filled in yet; "Unconfirmed" marks concept v2 numbers.
 */
import { getSpec, spec, specMethod } from '@/lib/specs';

const groups: { title: string; rows: { label: string; path: string }[] }[] = [
  {
    title: 'Mechanical',
    rows: [
      { label: 'Tensile strength', path: 'filament.tensileStrength' },
      { label: 'Tensile modulus', path: 'filament.tensileModulus' },
      { label: 'Flexural strength', path: 'filament.flexuralStrength' },
      { label: 'Elongation at break', path: 'filament.elongationAtBreak' },
      { label: 'Density', path: 'filament.density' },
      { label: 'Weight vs steel', path: 'filament.weightVsSteel' },
    ],
  },
  {
    title: 'Electrical',
    rows: [
      { label: 'Dielectric constant (Dk)', path: 'filament.dielectricConstant' },
      { label: 'Loss tangent', path: 'filament.lossTangent' },
      { label: 'Dielectric stability up to', path: 'filament.frequencyStability' },
    ],
  },
  {
    title: 'Environmental',
    rows: [
      { label: 'Flammability', path: 'filament.flammability' },
      { label: 'Heat deflection temperature', path: 'filament.heatDeflectionTemp' },
      { label: 'Outgassing', path: 'filament.outgassing' },
    ],
  },
];

export default function SpecTable() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {groups.map((group) => (
        <article key={group.title} className="rounded-card border border-border bg-surface p-6 md:p-8">
          <h3 className="type-card">{group.title}</h3>
          <dl className="mt-4 divide-y divide-border">
            {group.rows.map(({ label, path }) => {
              const method = specMethod(path);
              const unconfirmed = Boolean(getSpec(path).source);
              return (
                <div key={path} className="grid grid-cols-[1fr_auto] gap-x-4 py-3">
                  <dt className="text-fg">{label}</dt>
                  <dd className="text-right font-display font-semibold text-fg-strong tabular-nums">{spec(path)}</dd>
                  {(method || unconfirmed) && (
                    <dd className="type-caption col-span-2">
                      {method ? `Test method: ${method}` : 'Unconfirmed, test method pending'}
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        </article>
      ))}
      <p className="type-caption lg:col-span-3">
        A dash means the value is not published yet. Full values and test methods are in the data sheet.
      </p>
    </div>
  );
}
