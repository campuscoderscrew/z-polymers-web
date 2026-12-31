import SectionHeading from '@/components/shared/SectionHeading';

const blocks = [
  {
    label: 'Strong fundamentals',
    title: 'Built on material science',
    text: 'We combine deep technical expertise with industry experience. From material development to manufacturing, our focus is creating new capabilities that solve real-world engineering challenges.',
  },
  {
    label: 'Our mission',
    title: 'Advanced materials with a purpose',
    text: 'We are working to strengthen U.S. manufacturing with materials that are lighter, stronger, more sustainable and able to replace traditional materials. Tullomer™ supports that mission in advanced textiles, protective equipment, medical devices, clean energy, aerospace and additive manufacturing.',
  },
  {
    label: 'Enabling technology',
    title: 'One material, many possibilities',
    text: 'Tullomer™ is a high-performance liquid crystal polymer platform for applications that need exceptional strength, thermal stability, chemical resistance and low weight. It is produced as pellets, filament, monofilament and multifilament yarns.',
  },
];

export default function CompanyStory() {
  return (
    <div>
      <SectionHeading label="About Z-Polymers" title="Advanced polymers for demanding applications" />
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <div className="flex flex-col gap-4">
          <p className="type-body">
            Z-Polymers is a materials science company developing advanced polymer technologies. Our team brings decades
            of experience in polymer development, manufacturing and advanced materials research to industries where
            performance matters most.
          </p>
          <p className="type-caption">Developed in Lowell, Massachusetts. Made in the USA.</p>
        </div>
        <img
          src="/images/team-measuring-filament.jpg"
          alt="Two people in lab coats and gloves measuring filament from a spool with calipers"
          width={1255}
          height={598}
          loading="lazy"
          decoding="async"
          className="aspect-video w-full rounded-card object-cover"
        />
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {blocks.map(({ label, title, text }) => (
          <article key={title} className="flex flex-col gap-4 rounded-card border border-border bg-surface p-7">
            <p className="type-label">{label}</p>
            <h3 className="type-card">{title}</h3>
            <p className="type-body">{text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
