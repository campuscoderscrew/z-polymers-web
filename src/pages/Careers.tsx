import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import Button from '@/components/shared/Button';
import { CONTACT_EMAIL } from '@/lib/contact';

export default function Careers() {
  return (
    <>
      <Seo
        title="Careers"
        description="Work at Z-Polymers in Lowell, Massachusetts. Send us a note and your résumé."
        path="/careers"
      />
      <Band>
        <PageHero
          page="Careers"
          title="Join our"
          accent="team"
          lede="We have no open positions right now, but we always like to meet talented people who share our passion for innovation."
        />
      </Band>
      <Band tone="alt">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
          <div className="flex flex-col items-start gap-4 rounded-card border border-border bg-surface p-6 md:p-8">
            <h2 className="type-card">Introduce yourself</h2>
            <p className="type-body">
              Tell us what interests you about Z-Polymers and attach your résumé. We'll keep it on file and get in touch
              if a suitable position opens.
            </p>
            <Button href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Website: Careers')}`}>
              Email your résumé
            </Button>
            <p className="type-caption">
              This opens a message to {CONTACT_EMAIL} in your email app. Attach your résumé before you send it.
            </p>
          </div>
          <img
            src="/images/tullomer-fiber.jpg"
            alt="Spools of pale gold Tullomer fiber stacked in the Z-Polymers lab"
            width={800}
            height={1201}
            className="aspect-[4/3] w-full rounded-card object-cover"
          />
        </div>
      </Band>
    </>
  );
}
