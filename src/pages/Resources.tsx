import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import ResourcesList from '@/components/pages/ResourcesList';
import VideoSection from '@/components/material/VideoSection';

export default function Resources() {
  return (
    <>
      <Seo
        title="Resources"
        description="Data sheets, videos and news from Z-Polymers."
        path="/resources"
      />
      <Band>
        <PageHero page="Resources" title="Resources" lede="Technical data, videos and the latest news on Tullomer." />
      </Band>
      <Band tone="alt">
        <ResourcesList />
      </Band>
      <Band heading={{
          label: 'See it tested',
          title: "Don't take our word for it",
          intro: 'Pull tests, adhesion demos and independent reviews.',
        }}>
        <VideoSection />
      </Band>
    </>
  );
}
