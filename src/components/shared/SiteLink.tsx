import type { AnchorHTMLAttributes } from 'react';
import { Link } from 'react-router';

type Props = { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>;

/** A link to a page of this site, a file in /downloads/ or another site. Only this component needs to know the difference. */
export default function SiteLink({ to, children, ...props }: Props) {
  const isFile = to.startsWith('/downloads/');
  if (to.startsWith('/') && !isFile) {
    return (
      <Link to={to} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} download={isFile || undefined} {...props}>
      {children}
    </a>
  );
}
