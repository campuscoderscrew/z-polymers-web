import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import CompanyStory from '@/components/pages/CompanyStory';
import OriginStory from '@/components/shared/OriginStory';
import Button from '@/components/shared/Button';

export default function About() {
  return (
    <>
      <Seo
        title="About"
        description="About Z-Polymers, the company behind Tullomer™."
        path="/about"
      />
      <Band>
        <PageHero page="About" title="Material science" accent="built to push what's possible" />
      </Band>
      <Band tone="alt">
        <CompanyStory />
      </Band>
      <Band heading={{ label: 'Made in Lowell', title: 'Built on decades of polymer science' }}>
        <OriginStory>
          <Button variant="outline" href="https://www.linkedin.com/in/mike-zimmerman-6079603">
            Mike Zimmerman on LinkedIn
          </Button>
        </OriginStory>
      </Band>
    </>
  );
}
