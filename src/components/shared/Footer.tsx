import Logo from '@/components/Logo';
import { ADDRESS } from '@/lib/contact';
import { DATA_SHEET } from '@/lib/downloads';
import { ZCAD_APP, ZCAD_DOCS } from '@/lib/links';
import SiteLink from './SiteLink';

const columns: { heading: string; links: [string, string][] }[] = [
  {
    heading: 'Tullomer',
    links: [['/material', 'Filament'], ['/material/fiber', 'Fiber'], ['/applications', 'Applications'], [DATA_SHEET, 'Data sheet (PDF)'], ['/where-to-buy', 'Where to buy']],
  },
  { heading: 'Z-CAD', links: [['/z-cad', 'About Z-CAD'], [ZCAD_APP, 'Web app'], [ZCAD_DOCS, 'Printer profiles']] },
  { heading: 'Company', links: [['/about', 'About'], ['/contact', 'Contact'], ['/careers', 'Careers'], ['/contact?topic=reseller', 'Become a reseller']] },
];

const social = [
  ['https://www.linkedin.com/company/z-polymers', 'LinkedIn'],
  ['https://www.youtube.com/@Z-PolymersInc', 'YouTube'],
  ['https://www.instagram.com/zpolymers2021', 'Instagram'],
  ['https://www.tiktok.com/@zpolymers', 'TikTok'],
];

export default function Footer() {
  return (
    <>
      <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
        <div>
          <Logo className="h-8" />
          <p className="mt-4 max-w-xs text-sm">
            Advanced polymers for demanding applications. Developed in Lowell, Massachusetts. Made in the USA.
          </p>
          <ul className="mt-2 grid w-fit grid-cols-2 gap-x-6 text-sm">
            {social.map(([href, label]) => (
              <li key={label}>
                <a href={href} className="tap-target text-fg no-underline hover:text-link-hover">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {columns.map(({ heading, links }) => (
          <div key={heading}>
            <h2 className="font-display text-sm font-semibold tracking-wide text-fg-strong uppercase">{heading}</h2>
            <ul className="mt-2 md:space-y-1">
              {links.map(([to, label]) => (
                <li key={label}>
                  <SiteLink to={to} className="tap-target text-fg no-underline hover:text-link-hover">
                    {label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-sm text-fg-muted md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} Z-Polymers</p>
        <p>{ADDRESS.street}, {ADDRESS.city}</p>
      </div>
    </>
  );
}
