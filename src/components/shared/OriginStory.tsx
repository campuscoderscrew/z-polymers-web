import type { ReactNode } from 'react';
import { GraduationCap } from 'lucide-react';

const partners: { name: string; note?: string; logo?: string }[] = [
  { name: 'AFFOA', note: 'Advanced Functional Fabrics of America', logo: '/images/partners/affoa.jpg' },
  { name: 'UMass Lowell Innovation Hub', logo: '/images/partners/umass-lowell-ihub.jpg' },
  { name: 'UMass Lowell' },
];

const circle = 'size-24 rounded-full border border-border sm:size-36';

export default function OriginStory({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-16">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <div className="flex flex-col items-start gap-6">
          <p className="type-body">
            Z-Polymers was founded by Mike Zimmerman, PhD, and was born and incubated at the UMass Lowell Innovation Hub. We
            developed Tullomer™ to combine high strength, low weight, thermal performance, chemical resistance and
            manufacturability, and to help strengthen U.S. manufacturing.
          </p>
          {children}
        </div>
        <img
          src="/images/lab-lowell.jpg"
          alt="A person in a lab coat and safety glasses at a workbench, in a lab with tall windows"
          width={1254}
          height={598}
          loading="lazy"
          decoding="async"
          className="aspect-video w-full rounded-card object-cover"
        />
      </div>
      <div className="flex flex-col items-center gap-6">
        <h3 className="type-label">Our partners in growth</h3>
        <ul className="grid w-full max-w-3xl grid-cols-3 gap-4">
          {partners.map(({ name, note, logo }) => (
            <li key={name} className="flex flex-col items-center gap-2 text-center">
              {logo ? (
                <img src={logo} alt="" width={480} height={480} loading="lazy" decoding="async" className={circle} />
              ) : (
                <span className={`${circle} grid place-items-center bg-surface text-fg-muted`} aria-hidden="true">
                  <GraduationCap className="size-10" strokeWidth={1.75} />
                </span>
              )}
              <span className="mt-1 font-display font-semibold text-fg-strong">{name}</span>
              {note && <span className="type-caption">{note}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
