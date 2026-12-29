import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { Download } from 'lucide-react';
import { cx } from '@/lib/cx';

type Variant = 'primary' | 'outline' | 'cream' | 'download';

type Look = { variant?: Variant; className?: string; children: ReactNode };
// Two shapes, so a link can't be given something only a button understands, such as `disabled`.
type LinkProps = Look & { href: string } & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-label' | 'onClick'>;
type ButtonProps = Look & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;

const buttonBase =
  'btn inline-flex min-h-12 items-center justify-center gap-2 rounded-btn px-6 font-display font-semibold no-underline transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50';

const primary = 'bg-steel text-white hover:bg-btn-hover hover:text-white';
const variants: Record<Variant, string> = {
  primary,
  outline: 'border border-border-control bg-transparent text-fg-strong hover:border-accent hover:text-accent',
  cream: 'bg-cream text-ink hover:bg-cream/85 hover:text-ink',
  download: primary,
};

export default function Button({ variant = 'primary', className, children, ...props }: LinkProps | ButtonProps) {
  const classes = cx(buttonBase, variants[variant], className);
  const isDownload = variant === 'download';
  // A file is not a page of the site, so the router can't open it.
  const isFile = isDownload || props.href?.startsWith('/downloads/');
  const content = (
    <>
      {isDownload && <Download className="size-4" aria-hidden="true" />}
      {children}
    </>
  );
  if (props.href === undefined) {
    return (
      <button type="button" {...props} className={classes}>
        {content}
      </button>
    );
  }
  if (props.href.startsWith('/') && !isFile) {
    const { href: to, ...rest } = props;
    return (
      <Link to={to} {...rest} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <a {...props} className={classes} download={isFile || undefined}>
      {content}
    </a>
  );
}
