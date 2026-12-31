import type { ReactNode } from 'react';

const partners = ['AFFOA (Advanced Functional Fabrics of America)', 'UMass Lowell Innovation Hub', 'UMass Lowell'];

export default function OriginStory({ children }: { children?: ReactNode }) {
  return (
    <div className="grid items-start gap-8 md:grid-cols-[3fr_2fr] md:gap-16">
      <div className="flex flex-col items-start gap-6">
        <p className="type-body">
          Z-Polymers was founded by Mike Zimmerman, PhD, and was born and incubated at the UMass Lowell Innovation Hub. We
          developed Tullomer™ to combine high strength, low weight, thermal performance, chemical resistance and
          manufacturability, and to help strengthen U.S. manufacturing.
        </p>
        {children}
      </div>
      <div className="w-full rounded-card border border-border bg-surface p-6 md:p-8">
        <h3 className="type-label">Our partners in growth</h3>
        <ul className="mt-2 flex flex-col divide-y divide-border">
          {partners.map((name) => (
            <li key={name} className="py-3 font-display font-semibold text-fg-strong">
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
