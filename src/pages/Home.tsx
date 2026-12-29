import Seo from '@/components/Seo';
import Band from '@/components/Band';
import HomeHero from '@/components/home/HomeHero';
import SpecRail from '@/components/shared/SpecRail';
import StrengthBarChart from '@/components/shared/StrengthBarChart';
import PathsCards from '@/components/home/PathsCards';
import HowZcadWorks from '@/components/home/HowZcadWorks';
import PureVsMmpCards from '@/components/home/PureVsMmpCards';
import ProductCards from '@/components/home/ProductCards';
import ApplicationCards from '@/components/pages/ApplicationCards';
import ResellerList from '@/components/pages/ResellerList';
import DownloadsList from '@/components/material/DownloadsList';
import VideoSection from '@/components/material/VideoSection';
import OriginStory from '@/components/shared/OriginStory';
import Button from '@/components/shared/Button';

export default function Home() {
  return (
    <>
      <Seo
        title="Z-Polymers | Tullomer™ filament and fiber"
        description="Z-Polymers makes Tullomer™, sold as 3D printing filament and as fiber. Specs, applications and where to buy."
        path="/"
      />
      <Band>
        <HomeHero />
      </Band>
      <Band tone="alt">
        <div className="flex flex-col gap-16">
          <SpecRail />
          <ProductCards />
        </div>
      </Band>
      <Band
        heading={{
          label: 'Get started',
          title: 'Three ways to try Tullomer',
          intro:
            'Start with a free design tool, buy a small pre-cut sample, or have our team check whether Tullomer fits your application.',
        }}
      >
        <PathsCards />
      </Band>
      <Band tone="alt">
        <StrengthBarChart />
      </Band>
      <Band
        heading={{
          label: 'Two ways to use it',
          title: 'Print it pure, or build it in',
          intro:
            'Pure Tullomer keeps every property of the material. Selective reinforcement puts Tullomer only where the strength is needed. It is the most economical way to make continuous-fiber-strength parts on stock, open-source hardware.',
        }}
      >
        <PureVsMmpCards />
      </Band>
      <Band
        tone="alt"
        heading={{
          label: 'How Z-CAD works',
          title: 'From your model to a reinforced part',
          intro: 'Continuous-fiber-class reinforcement, without a proprietary printer.',
        }}
      >
        <HowZcadWorks />
      </Band>
      <Band
        heading={{
          label: 'Applications',
          title: 'Parts already in development',
          intro: 'From flight hardware to reinforced brackets, these are parts engineers are printing and testing in Tullomer today.',
        }}
      >
        <div className="flex flex-col items-start gap-8">
          <ApplicationCards featured />
          <Button variant="outline" href="/applications">
            See all applications
          </Button>
        </div>
      </Band>
      <Band
        tone="alt"
        heading={{
          label: 'See it tested',
          title: "Don't take our word for it",
          intro: 'Pull tests, adhesion demos and independent reviews.',
        }}
      >
        <VideoSection />
      </Band>
      <Band heading={{ label: 'Downloads', title: 'Data sheets and guides' }}>
        <DownloadsList />
      </Band>
      <Band
        tone="alt"
        heading={{
          label: 'Where to buy',
          title: 'Spools, samples and cut lengths',
          intro: 'Buy from a reseller, or start with a small sample.',
        }}
      >
        <ResellerList headingLevel="h3" />
      </Band>
      <Band heading={{ label: 'Made in Lowell', title: 'Built on decades of polymer science' }}>
        <OriginStory>
          <Button variant="outline" href="/about">
            About Z-Polymers
          </Button>
        </OriginStory>
      </Band>
    </>
  );
}
