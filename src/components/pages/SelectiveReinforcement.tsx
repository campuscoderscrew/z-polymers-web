import SectionHeading from '@/components/shared/SectionHeading';
import { data, spec } from '@/lib/specs';

export default function SelectiveReinforcement() {
  return (
    <div>
      <SectionHeading label="Selective reinforcement" title="Strength where the part needs it" />
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <img
          src="/images/selective-reinforcement.jpg"
          alt="A part mid-print: pale Tullomer lines reinforce the edges of a clear base material"
          width={1200}
          height={900}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full rounded-card object-cover"
        />
        <div className="flex flex-col gap-4">
          <p className="type-body">
            There are two ways to print with Tullomer: make the whole part from it, or use it to reinforce a part
            printed in another material.
          </p>
          <p className="type-body">
            Selective reinforcement is the most economical way to make continuous-fiber-strength parts on stock,
            open-source hardware.
          </p>
          <p className="type-body">
            In initial test bars, about {data.reinforcement.earlyTest.percent}% Tullomer took the base material past{' '}
            {spec('reinforcement.earlyTest.strength')}, close to pure PEEK, with good strength between layers. These are
            early results, test method pending.
          </p>
          <figure className="flex flex-col items-center gap-3 text-center">
            <img
              src="/images/applications/wing-section.jpg"
              alt="Cut end of a 3D printed wing section showing its internal ribs"
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="size-48 rounded-full object-cover"
            />
            <figcaption className="type-caption">
              For lightweight parts, thin Tullomer walls and internal ribs can do the reinforcing, as in this hollow wing
              section.
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
