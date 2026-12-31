import { FileText } from 'lucide-react';
import Button from '@/components/shared/Button';
import { DATA_SHEET } from '@/lib/downloads';
import { ZCAD_DOCS } from '@/lib/links';

const downloads: { name: string; type: string; revision: string; href?: string }[] = [
  {
    name: 'Tullomer™ technical data sheet',
    type: 'PDF',
    revision: 'Rev 1.8, June 2025',
    href: DATA_SHEET,
  },
  {
    name: 'Tullomer™ product guide',
    type: 'PDF',
    revision: 'V2',
    href: '/downloads/tullomer-product-guide-v2.pdf',
  },
  {
    name: 'Printing guides, print settings and printer profiles',
    type: 'Web page',
    revision: 'On z-cad.com, free account needed',
    href: ZCAD_DOCS,
  },
  {
    name: 'Chemical resistance table',
    type: 'PDF',
    revision: 'Ver 1, March 2026',
    href: '/downloads/tullomer-chemical-resistance-v1.pdf',
  },
  {
    name: 'Outgassing study, Lund University',
    type: 'PDF',
    revision: 'Vacuum 233 (2025), CC BY 4.0',
    href: '/downloads/lund-tullomer-outgassing-2025.pdf',
  },
];

export default function DownloadsList() {
  return (
    <>
    <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
      {downloads.map(({ name, type, revision, href }) => (
        <li key={name} className="flex flex-wrap items-center gap-4 px-6 py-4">
          <FileText className="size-5 shrink-0 text-fg-muted" strokeWidth={1.75} aria-hidden="true" />
          <div className="flex min-w-0 flex-[1_1_12rem] flex-col [overflow-wrap:anywhere]">
            <span className="font-display font-semibold text-fg-strong">{name}</span>
            <span className="type-caption">
              {type} · {revision}
            </span>
          </div>
          {href?.startsWith('https://') ? (
            <Button variant="outline" href={href} aria-label={`Open ${name}`}>
              Open
            </Button>
          ) : href ? (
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
    <p className="type-caption mt-4">
      Outgassing study: A. Domingues, A. Martínez-Carboneres and S. Carlson, “Evaluation of 3D-printed plastics for
      Ultra-High Vacuum applications”,{' '}
      <a href="https://doi.org/10.1016/j.vacuum.2024.113970" className="underline underline-offset-2">Vacuum 233 (2025) 113970</a>.
      Shared unchanged under{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/" className="underline underline-offset-2">CC BY 4.0</a>.
    </p>
    </>
  );
}
