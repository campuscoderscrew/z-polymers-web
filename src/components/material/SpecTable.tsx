import { getSpec, spec, specMethod } from '@/lib/specs';

const groups: { title: string; rows: { label: string; path: string }[] }[] = [
  {
    title: 'Mechanical',
    rows: [
      { label: 'Tensile strength', path: 'filament.tensileStrength' },
      { label: 'Tensile modulus', path: 'filament.tensileModulus' },
      { label: 'Flexural strength', path: 'filament.flexuralStrength' },
      { label: 'Flexural modulus', path: 'filament.flexuralModulus' },
      { label: 'Elongation at break', path: 'filament.elongationAtBreak' },
      { label: 'Density', path: 'filament.density' },
      { label: 'Weight vs steel, approximate', path: 'filament.weightVsSteel' },
    ],
  },
  {
    title: 'Electrical',
    rows: [
      { label: 'Dielectric constant (Dk)', path: 'filament.dielectricConstant' },
      { label: 'Loss tangent', path: 'filament.lossTangent' },
    ],
  },
  {
    title: 'Environmental',
    rows: [
      { label: 'Flammability (expected rating)', path: 'filament.flammability' },
      { label: 'Melting point', path: 'filament.meltingPoint' },
      { label: 'Heat deflection temperature', path: 'filament.heatDeflectionTemp' },
      { label: 'Outgassing among commercially available 3D printed polymers', path: 'filament.outgassing' },
    ],
  },
];

export default function SpecTable() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {groups.map((group) => (
        <article key={group.title} className="rounded-card border border-border bg-surface p-6 md:p-8 lg:first:row-span-2">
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
      <p className="type-caption lg:col-span-2">
        Mechanical values are minimums measured on printed specimens. Tullomer is strongest along its printed layers (X
        and Y); strength between layers (Z) is significantly lower. Full test conditions are in the data sheet.
      </p>
    </div>
  );
}
