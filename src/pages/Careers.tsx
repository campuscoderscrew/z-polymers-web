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
        <div className="flex max-w-3xl flex-col items-start gap-4 rounded-card border border-border bg-surface p-6 md:p-8">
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
      </Band>
    </>
  );
}
