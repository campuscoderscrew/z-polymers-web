import { useEffect, useState } from 'react';
import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import Button from '@/components/shared/Button';

const LAST_RELOAD = 'reloaded-at';
/** One automatic try, then the visitor decides. Without this limit, a page that stays broken would reload forever. */
const TRY_AGAIN_AFTER_MS = 60_000;

export default function PageError() {
  const [reloading] = useState(() => Date.now() - Number(sessionStorage.getItem(LAST_RELOAD)) > TRY_AGAIN_AFTER_MS);

  useEffect(() => {
    if (!reloading) return;
    sessionStorage.setItem(LAST_RELOAD, String(Date.now()));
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
