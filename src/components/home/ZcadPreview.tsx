import { ArrowUpRight } from 'lucide-react';
import Button from '@/components/shared/Button';
import { ZCAD_APP } from '@/lib/links';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `quiet` is for a page that already has a filled button to Z-CAD. */
export default function ZcadPreview({ quiet = false }: { quiet?: boolean }) {
  return (
    <section aria-label="Z-CAD" className="flex min-w-0 flex-col overflow-hidden rounded-card border border-border bg-surface">
      <div className="relative aspect-[1902/1000] bg-bg-alt">
        <video
          src="/images/zcad-demo.mp4"
          poster="/images/zcad-poster.jpg"
          autoPlay={!reducedMotion()}
          muted
          loop
          controls
          playsInline
          className="size-full object-cover"
          aria-label="Z-CAD demo: a bracket model loads and Tullomer reinforcement layers are generated inside it"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border p-5">
        <div>
          <h2 className="type-card">Z-CAD</h2>
          <p className="type-caption">Free with an account. Runs in your browser.</p>
        </div>
        <Button variant={quiet ? 'outline' : 'primary'} href={ZCAD_APP}>
          Open Z-CAD <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
