import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import ChecklistCard from '@/components/shared/ChecklistCard';
import Button from '@/components/shared/Button';
import { VideoCard } from '@/components/material/VideoSection';

export default function Fiber() {
  return (
    <>
      <Seo
        title="Tullomer fiber"
        description="Tullomer™ ultra-fine monofilament fiber: thin, strong and low creep, for functional fabrics and technical textiles."
        path="/material/fiber"
      />
      <Band>
        <PageHero
          page="Fiber"
          title="Tullomer™"
          accent="fiber"
          lede="Ultra-fine monofilament for functional fabrics and technical textiles. You have to feel it to believe it."
        />
      </Band>
      <Band tone="alt" heading={{ title: 'Fiber attributes' }}>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
          <img
            src="/images/tullomer-fiber.jpg"
            alt="Spools of pale gold Tullomer fiber stacked in the Z-Polymers lab"
            width={800}
            height={1201}
            className="aspect-[4/5] w-full rounded-card object-cover"
          />
          <div className="flex flex-col items-start gap-6">
            <ChecklistCard
              label="Ultra-fine monofilament"
              items={[
                'Up to 6 times stronger than common steel',
                'Thinnest monofilament fiber available in the US',
                "Enables the world's thinnest functional fabric",
                'Negligible shrinkage and a low creep rate',
                'More than 4 times the mechanical strength of PEEK',
                'Higher elongation than Kevlar and Dyneema',
              ]}
            />
            <Button href="/contact?topic=fiber">Request fiber information</Button>
          </div>
        </div>
      </Band>
      <Band heading={{ title: 'See the fiber' }}>
        <div className="mx-auto max-w-3xl">
          <VideoCard title="Z-Polymers introduces Tullomer™ ultra-fine monofilament fiber" source="Z-Polymers" youtubeId="cSQTCAYllfw" />
        </div>
      </Band>
    </>
  );
}
