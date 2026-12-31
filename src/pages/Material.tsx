import Seo from '@/components/Seo';
import Band from '@/components/Band';
import PageHero from '@/components/shared/PageHero';
import SpecRail from '@/components/shared/SpecRail';
import StrengthBarChart from '@/components/shared/StrengthBarChart';
import PureVsMmpCards from '@/components/home/PureVsMmpCards';
import SpecTable from '@/components/material/SpecTable';
import WhyReplaceMetals from '@/components/material/WhyReplaceMetals';
import DownloadsList from '@/components/material/DownloadsList';
import PrintHelp from '@/components/material/PrintHelp';
import PropertyApplications from '@/components/material/PropertyApplications';
import PrinterChecker from '@/components/material/PrinterChecker';
import ChemicalLookup from '@/components/material/ChemicalLookup';
import VideoSection from '@/components/material/VideoSection';

export default function Material() {
  return (
    <>
      <Seo
        title="Tullomer filament"
        description="Tullomer™ 3D printing filament: mechanical properties, chemical resistance and data sheets."
        path="/material"
      />
      <Band>
        <PageHero
          page="Filament"
          title="Tullomer™"
          accent="super polymer"
          lede="A high-performance liquid crystal polymer, produced as pellets, 3D printing filament, ultra-fine monofilament and multifilament yarn. Lightweight and very strong, with high thermal performance and the chemical resistance to outlast other polymers."
        />
      </Band>
      <Band tone="alt">
        <SpecRail variant="filament" />
      </Band>
      <Band heading={{ label: 'Specifications', title: 'At a glance' }}>
        <SpecTable />
      </Band>
      <Band tone="alt">
        <StrengthBarChart />
      </Band>
      <Band heading={{
          label: 'Compared with metals',
          title: 'Why replace aluminum and steel',
          intro: 'Against aluminum, stainless steel and magnesium, Tullomer parts are lighter, resist corrosion and come off the printer ready to use.',
        }}>
        <WhyReplaceMetals />
      </Band>
      <PureVsMmpCards tone="alt" />
      <Band heading={{
          label: 'Applications',
          title: 'What each property is good for',
          intro: 'Match what your part has to survive to the parts Tullomer suits.',
        }}>
        <PropertyApplications />
      </Band>
      <Band tone="alt" heading={{
          label: 'Print settings',
          title: 'Profiles and guides are on Z-CAD',
          intro: 'The Z-CAD wiki keeps printer profiles, print settings and user guides up to date in one place.',
        }}>
        <PrintHelp />
      </Band>
      <Band heading={{
          label: 'Printer check',
          title: 'Can your printer run Tullomer?',
          intro: 'Enter your printer’s limits to see what it already meets.',
        }}>
        <PrinterChecker />
      </Band>
      <Band tone="alt" heading={{
          label: 'Chemical resistance',
          title: 'Check a chemical',
          intro: 'See how Tullomer holds up against the chemicals your part will meet.',
        }}>
        <ChemicalLookup />
      </Band>
      <Band heading={{ label: 'Downloads', title: 'Data sheets and guides' }}>
        <DownloadsList />
      </Band>
      <VideoSection tone="alt" />
    </>
  );
}
