import type { ReactNode } from 'react';
import SectionHeading, { type SectionHeadingProps } from '@/components/shared/SectionHeading';

type Props = {
  tone?: 'bg' | 'alt';
  heading?: SectionHeadingProps;
  children: ReactNode;
};

export default function Band({ tone = 'bg', heading, children }: Props) {
  return (
    <section className={`${tone === 'alt' ? 'bg-bg-alt' : 'band-plain'} py-12 md:py-16`}>
      <div className="container-site">
        {heading && <SectionHeading {...heading} />}
        {children}
      </div>
    </section>
  );
}
