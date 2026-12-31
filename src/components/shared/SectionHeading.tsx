import Eyebrow from './Eyebrow';
import Unbroken from './Unbroken';

export type SectionHeadingProps = {
  label?: string;
  title: string;
  intro?: string;
};

export default function SectionHeading({ label, title, intro }: SectionHeadingProps) {
  return (
    <div className="mb-12 flex flex-col items-center gap-4">
      {label && <Eyebrow centered>{label}</Eyebrow>}
      <h2 className="type-section">
        <Unbroken>{title}</Unbroken>
      </h2>
      {/* The brand guide stops centered text at three lines. A phone needs more, so there it starts at the left. */}
      {intro && <p className="type-lede md:max-w-[72ch] md:text-center">{intro}</p>}
    </div>
  );
}
