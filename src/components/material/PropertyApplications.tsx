import { spec } from '@/lib/specs';

const rows = [
  ['Mechanical strength', `${spec('filament.tensileStrength')} tensile, highly rigid, low density`, 'Lightweight, load-bearing structural components'],
  ['Chemical and UV resistance', 'Excellent against acids, alkalis, solvents, fuels and oils', 'Chemical processing and outdoor parts'],
  ['Flame resistance', 'Self-extinguishing, UL 94 V-0 expected', 'Safety-critical and railway applications'],
  ['Temperature resistance', `Stable from subzero to ${spec('filament.heatDeflectionTemp')}`, 'Under-the-hood automotive parts, high-temperature environments'],
  ['Thermal expansion', 'Minimal', 'Aerospace and precision components'],
  ['Electrical insulation', `Dielectric constant ${spec('filament.dielectricConstant')}, loss tangent ${spec('filament.lossTangent')}`, 'Electronics and electrical housings'],
  ['Oxygen and moisture barrier', 'Strong', 'Seals, packaging and protective coatings'],
  ['RF transparency', 'High', 'Antenna components and sensors'],
  ['Outgassing', 'Minimal', 'Safety-critical applications'],
  ['Sustainability', 'PFAS-free, 100% recyclable', 'Sustainable product design'],
];

export default function PropertyApplications() {
  return (
    <div
      className="overflow-x-auto rounded-card border border-border bg-surface"
      tabIndex={0}
      role="region"
      aria-label="Properties and applications"
    >
      <table className="w-full min-w-[40rem] text-left">
        <thead className="type-label">
          <tr>
            {['Property', 'Tullomer performance', 'Example applications'].map((h) => (
              <th key={h} scope="col" className="px-6 py-4 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([property, performance, examples]) => (
            <tr key={property} className="border-t border-border align-top">
              <th scope="row" className="px-6 py-4 font-display font-semibold text-fg-strong">
                {property}
              </th>
              <td className="px-6 py-4">{performance}</td>
              <td className="px-6 py-4">{examples}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
