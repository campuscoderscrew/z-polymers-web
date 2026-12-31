import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Download } from 'lucide-react';
import { cx } from '@/lib/cx';
import SiteLink from './SiteLink';

type Variant = 'primary' | 'outline' | 'cream' | 'download';

type Look = { variant?: Variant; className?: string; children: ReactNode };
// Two shapes, so a link can't be given something only a button understands, such as `disabled`.
type LinkProps = Look & { href: string } & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-label' | 'onClick'>;
type ButtonProps = Look & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;

const buttonBase =
  'btn inline-flex min-h-12 items-center justify-center gap-2 rounded-btn px-6 font-display text-sm font-semibold tracking-wider uppercase no-underline transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50';

const primary = 'bg-steel text-white hover:bg-btn-hover hover:text-white';
const variants: Record<Variant, string> = {
  primary,
  outline: 'border border-border-control bg-transparent text-fg-strong hover:border-accent hover:text-accent',
  cream: 'bg-cream text-ink hover:bg-cream/85 hover:text-ink',
  download: primary,
};

export default function Button({ variant = 'primary', className, children, ...props }: LinkProps | ButtonProps) {
  const classes = cx(buttonBase, variants[variant], className);
  const content = (
    <>
      {variant === 'download' && <Download className="size-4" aria-hidden="true" />}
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
  const { href, ...rest } = props;
  return (
    <SiteLink to={href} {...rest} className={classes}>
      {content}
    </SiteLink>
  );
}
