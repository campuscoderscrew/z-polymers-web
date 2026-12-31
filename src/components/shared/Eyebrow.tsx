import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

const line = 'before:h-px before:w-6 before:shrink-0 before:bg-current';

/** The small label above a heading, with a line in front. Above a centered heading it has one on each side. */
export default function Eyebrow({ centered = false, children }: { centered?: boolean; children: ReactNode }) {
  return (
    <p className={cx('type-label flex items-center gap-3', line, centered && 'text-center after:h-px after:w-6 after:shrink-0 after:bg-current')}>
      {children}
    </p>
  );
}
