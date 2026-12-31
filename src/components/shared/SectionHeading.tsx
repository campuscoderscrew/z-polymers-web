import Eyebrow from '@/components/shared/Eyebrow';

export type SectionHeadingProps = {
  label?: string;
  title: string;
  intro?: string;
};

export default function SectionHeading({ label, title, intro }: SectionHeadingProps) {
  return (
    <div className="mb-12 grid gap-6 md:grid-cols-2 md:items-end md:gap-16">
      <div className="flex flex-col gap-4">
        {label && <Eyebrow>{label}</Eyebrow>}
        <h2 className="type-section text-left">{title}</h2>
      </div>
      {intro && <p className="type-lede md:justify-self-end">{intro}</p>}
    </div>
  );
}
