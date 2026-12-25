import { useEffect, useState } from 'react';
import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import Button from '@/components/shared/Button';

const KEY = 'reloaded-at';

export default function PageError() {
  const [reloading] = useState(() => Date.now() - Number(sessionStorage.getItem(KEY)) > 60_000);

  useEffect(() => {
    if (!reloading) return;
    sessionStorage.setItem(KEY, String(Date.now()));
    window.location.reload();
  }, [reloading]);

  if (reloading) return null;
  return (
    <>
      <Seo title="Page not loaded" description="This page could not be loaded." noindex />
      <Band>
        <PageHero page="Error" title="This page didn't load" lede="Check your connection, then try again." />
        <Button type="button" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </Band>
    </>
  );
}
