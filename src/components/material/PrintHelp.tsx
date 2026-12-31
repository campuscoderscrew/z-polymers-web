import { TriangleAlert } from 'lucide-react';
import Button from '@/components/shared/Button';
import { ZCAD_DOCS } from '@/lib/links';

export default function PrintHelp() {
  return (
    <div className="flex flex-col items-start gap-6">
      <p className="flex gap-3 rounded-card border border-border-control bg-surface p-6 text-fg-strong">
        <TriangleAlert className="mt-1 size-5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        Do not use an AMS. Forcing Tullomer through one may damage the material and your equipment. Run it from an
        open-air external spool holder.
      </p>
      <p className="type-body">
        Tullomer needs an adhesive on the print bed. Z-Polymers recommends Magigoo PC.
      </p>
      <Button href={ZCAD_DOCS}>Open the Z-CAD guides</Button>
      <p className="type-caption">You need a free Z-CAD account to open them.</p>
    </div>
  );
}
