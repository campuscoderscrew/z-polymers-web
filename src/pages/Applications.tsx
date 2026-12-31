import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import ApplicationCards from '@/components/pages/ApplicationCards';

export default function Applications() {
  return (
    <>
      <Seo
        title="Applications"
        description="Where Tullomer™ filament and fiber are used, with the data behind each application."
        path="/applications"
      />
      <Band>
        <div className="grid items-center gap-8 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <PageHero
            page="Applications"
            title="Applications"
            lede="Pure Tullomer parts print entirely in Tullomer and keep every property of the material. Multi-material parts use Z-CAD to place Tullomer reinforcement inside a second material."
          />
          <img
            src="/images/printed-parts.jpg"
            alt="A spool of filament on a workbench among pale 3D printed parts: a gear, an impeller, wrenches, hooks and brackets"
            width={1134}
            height={882}
            className="aspect-video w-full rounded-card object-cover"
          />
        </div>
      </Band>
      <Band tone="alt" heading={{
          title: 'Parts already in development',
          intro: 'From UHV fixtures to reinforced TPU belts, these are the parts engineers are printing and testing in Tullomer today.',
        }}>
        <ApplicationCards />
      </Band>
    </>
  );
}
