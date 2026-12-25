export type SectionHeadingProps = {
  label?: string;
  title: string;
  intro?: string;
};

export default function SectionHeading({ label, title, intro }: SectionHeadingProps) {
  return (
    <div className="mb-12 grid gap-6 md:grid-cols-2 md:items-end md:gap-16">
      <div className="flex flex-col gap-4">
        {label && (
          <p className="type-label flex items-center gap-3 before:h-px before:w-6 before:bg-current">{label}</p>
        )}
        <h2 className="type-section text-left">{title}</h2>
      </div>
      {intro && <p className="type-lede md:justify-self-end">{intro}</p>}
    </div>
  );
}
