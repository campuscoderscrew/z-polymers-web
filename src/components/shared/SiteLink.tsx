import type { AnchorHTMLAttributes } from 'react';
import { Link } from 'react-router';

type Props = { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>;

/** A link to a page of this site, a file in /downloads/ or another site. Only this component needs to know the difference. */
export default function SiteLink({ to, children, ...props }: Props) {
  if (to.startsWith('/downloads/') || !to.startsWith('/')) {
    return (
      <a href={to} download={to.startsWith('/') || undefined} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} {...props}>
      {children}
    </Link>
  );
}
