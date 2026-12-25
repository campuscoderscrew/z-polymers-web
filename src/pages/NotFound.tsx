import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import Button from '@/components/shared/Button';

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="This page does not exist on z-polymers.com." noindex />
      <Band>
        <PageHero page="404" title="Page not found" lede="The page you asked for does not exist or has moved." />
        <Button href="/">Go to the home page</Button>
      </Band>
    </>
  );
}
