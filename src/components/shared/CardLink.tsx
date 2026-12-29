import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { cx } from '@/lib/cx';

/** The link at the bottom of a card. It covers the whole card, so the card needs `group relative`. */
export default function CardLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const classes = cx(
    'inline-flex items-center gap-2 font-display font-semibold text-accent no-underline after:absolute after:inset-0 after:rounded-card hover:text-link-hover',
    className,
  );
  const content = (
    <>
      {children}
      <ArrowRight className="size-4 motion-safe:transition-transform group-hover:translate-x-1" strokeWidth={1.75} aria-hidden="true" />
    </>
  );
  return to.startsWith('/') ? (
    <Link to={to} className={classes}>
      {content}
    </Link>
  ) : (
    <a href={to} className={classes}>
      {content}
    </a>
  );
}
