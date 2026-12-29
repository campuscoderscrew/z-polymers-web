import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import ResellerList from '@/components/pages/ResellerList';
import SampleOffer from '@/components/pages/SampleOffer';

export default function WhereToBuy() {
  return (
    <>
      <Seo
        title="Where to buy"
        description="Buy Tullomer™ filament and fiber from Z-Polymers or an authorized reseller."
        path="/where-to-buy"
      />
      <Band>
        <PageHero
          page="Where to buy"
          title="Where to buy"
          lede="Tullomer filament is one material in two spool sizes, both 1.75 mm: 1 kg (F100120) and 500 g (F100165). For a smaller amount to test, Dynamism sells pre-cut samples and 3D Printing Canada cuts 5 m lengths to order."
        />
      </Band>
      <Band tone="alt">
        <ResellerList />
      </Band>
      <Band>
        <SampleOffer />
      </Band>
    </>
  );
}
