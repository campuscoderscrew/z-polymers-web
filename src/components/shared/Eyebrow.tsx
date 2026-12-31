import type { ReactNode } from 'react';

/** The small label with a line in front, above a heading. */
export default function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="type-label flex items-center gap-3 before:h-px before:w-6 before:bg-current">{children}</p>;
}
