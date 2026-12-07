/**
 * #18 Downloads list · Sprint 49, task 2
 * Used on: Material, Resources
 * Each row: name, file type, download button. Put files in public/downloads/ and set href.
 * A row without href shows a disabled "Coming soon" button.
 */
import { FileText } from 'lucide-react';
import Button from '@/components/shared/Button';

// TODO: Mike to send the files; then set href to '/downloads/<file>'.
const downloads: { name: string; type: string; href?: string }[] = [
  { name: 'Tullomer™ filament data sheet', type: 'PDF' },
  { name: 'Printing guide', type: 'PDF' },
  { name: 'Printer profiles', type: 'ZIP' },
];

export default function DownloadsList() {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
      {downloads.map(({ name, type, href }) => (
        <li key={name} className="flex flex-wrap items-center gap-4 px-6 py-4">
          <FileText className="size-5 shrink-0 text-fg-muted" strokeWidth={1.75} aria-hidden="true" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-display font-semibold text-fg-strong">{name}</span>
            <span className="type-caption">{type}</span>
          </div>
          {href ? (
            <Button variant="download" href={href} aria-label={`Download ${name} (${type})`}>
              Download
            </Button>
          ) : (
            <Button variant="outline" disabled>
              Coming soon
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
