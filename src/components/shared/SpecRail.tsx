import { spec } from '@/lib/specs';

const stats = [
  { value: spec('filament.tensileStrength'), note: 'Tensile strength' },
  { value: `About ${spec('filament.weightVsSteel')}`, note: 'The weight of steel' },
  { value: spec('filament.flammability'), note: 'Expected rating, halogen-free' },
  { value: `Dk ${spec('filament.dielectricConstant')}`, note: `Loss tangent ${spec('filament.lossTangent')}` },
  { value: spec('filament.heatDeflectionTemp'), note: 'Heat deflection temperature' },
  { value: spec('filament.outgassing'), note: 'Outgassing of any commercially available 3D printed polymer' },
];

const filamentStats = [
  { value: spec('filament.tensileStrength'), note: 'Tensile strength' },
  { value: spec('filament.tensileModulus'), note: 'Tensile modulus' },
  { value: spec('filament.flexuralStrength'), note: 'Flexural strength' },
  { value: spec('filament.flexuralModulus'), note: 'Flexural modulus' },
  { value: spec('filament.density'), note: 'Density' },
  { value: spec('filament.meltingPoint'), note: 'Melting point' },
];

export default function SpecRail({ variant = 'headline' }: { variant?: 'headline' | 'filament' }) {
  const filament = variant === 'filament';
  return (
    <>
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
      {(filament ? filamentStats : stats).map(({ value, note }) => (
        <div key={note} className="flex flex-col-reverse justify-end gap-1.5 bg-bg-alt px-5 py-6 text-center">
          <dt className="type-caption">{note}</dt>
          <dd className="font-display text-xl font-semibold leading-tight text-fg-strong tabular-nums md:text-2xl">
            {value}
          </dd>
        </div>
      ))}
    </dl>
      {filament && (
        <p className="type-caption mt-4">
          Minimum values measured on printed specimens with 100% aligned rectilinear infill. TDS Revision 1.8.
        </p>
      )}
    </>
  );
}
