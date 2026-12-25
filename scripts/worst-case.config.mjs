import { defineConfig, mergeConfig } from 'vite';
import base from '../vite.config.ts';

const post = (title, date, summary, body = summary) => `---\ntitle: ${title}\ndate: ${date}\nsummary: ${summary}\n---\n\n${body}\n`;
const path = (name) => `/src/content/news/${name}.md`;
const repeat = (n, make) => Array.from({ length: n }, (_, i) => make(i));

const longPost = post(
  '"Z-Polymers and the Fraunhofer-Institut für Produktionstechnologie demonstrate Tullomer-reinforced Hochtemperaturverbundwerkstoffe"',
  '2027-01-15',
  'Read the full report at https://example.com/newsroom/2027/01/z-polymers-fraunhofer-tullomer-high-temperature-composites-final-report.pdf before the webinar.',
  '## What we tested\nTwelve brackets were printed and pulled to failure.\n\n- Pure Tullomer\n- Polycarbonate with 40% Tullomer\n\nSee the **full results** in [the report](https://example.com/report.pdf).\n\n### Next steps\n\n![Test rig](/images/rig.jpg)',
);

const fixtures = {
  worst: {
    news: {
      [path('fraunhofer-tullomer-hochtemperatur')]: longPost,
      [path('100% recyclable Tullomer')]: post('Đặng Thị Ngọc Hân joins', '2026-12-31', 'Hi.'),
      [path('r-and-d')]: post('R&D <b>update</b>', 'December 1, 2026', 'Strength &amp; stiffness, **doubled**.'),
      [path('q')]: post('Q', '2026-11-30', 'A.'),
    },
    specs: {
      filament: {
        tensileStrength: { value: '≥ 250' },
        flammability: { value: 'UL 94 V-0 at 1.5 mm and 3.0 mm' },
        outgassing: { value: '0.03% TML, 0.00% CVCM', method: 'ASTM E595, independent testing, Lund University Synchrotron Radiation Laboratory' },
        lossTangent: { value: 0.0018 },
        density: { value: 1.3999999999999999 },
      },
      comparison: { tensileStrength: { items: [
        { name: 'Carbon-fiber-reinforced PEEK CF30', value: 265 },
        { name: 'Polyetherimide', value: 104.5 },
        { name: 'PEEK', value: 0 },
      ] } },
      reinforcement: { points: [{ percent: 0, average: 53 }, { percent: 12.5, average: 98.75 }, { percent: 100, average: 1250 }] },
      chemicalResistance: { items: [
        { chemical: 'Methylenediphenyldiisocyanate-terminated prepolymer', rating: 'Limited, test first', condition: '1,000 hours at 121 °C, saturated steam, 15 psi' },
        { chemical: 'Acetone', rating: 'Pass', condition: '180 days at 56 °C' },
        { chemical: 'Acetone', rating: 'No rating', condition: '180 days at 56 °C' },
        { chemical: 'NaK', rating: 'Pass', condition: '1 day' },
      ] },
    },
    applications: [
      { tag: 'Pure Tullomer', title: 'Hochspannungsisolatorhalterungen for radio-frequency test chambers', text: 'See https://example.com/case-studies/2027/high-voltage-insulator-brackets-for-anechoic-chambers.html', image: { src: '/images/applications/missing.jpg', alt: 'White bracket holding a high-voltage insulator in a test chamber' } },
      { tag: 'Multi-material', title: 'Jig', text: 'Stiff.' },
    ],
    videos: [
      { title: 'We printed a 3,000-pound car tow hook, a drone wing and an autoclave-safe surgical guide in one weekend', source: '3D Printing Nerd', youtubeId: 'aaaaaaaaaaa' },
      { title: 'Q&A', source: 'Z-Polymers' },
    ],
    resellers: [
      { name: 'Hochleistungskunststoffhandelsgesellschaft Oberhauser-Wettstein GmbH & Co. KG', region: 'Germany, Austria, Switzerland and the Benelux countries', url: 'https://example.com', offer: '1 kg and 500 g spools, 50 g pre-cut samples and cut-to-order lengths', logo: '/images/missing-logo.png' },
      { name: 'Jo', region: 'UK', url: 'https://example.com', offer: 'Spools' },
    ],
    downloads: [
      { name: 'Tullomer™ technical data sheet — FINAL (revised) v12 [approved by legal]', type: 'PDF', revision: 'Rev 1.8, corrected and reissued September 2027', href: '/downloads/tullomer-tds-1.8.pdf' },
      { name: 'Z-Polymers_Tullomer_Design_and_Printing_Guide_2027-01-15_revised.pdf', type: 'PDF', revision: 'V2', href: '/downloads/tullomer-product-guide-v2.pdf' },
      { name: 'SDS', type: 'PDF', revision: '1' },
    ],
  },
  empty: {
    news: {},
    specs: { comparison: { tensileStrength: { items: [] } }, reinforcement: { points: [] }, chemicalResistance: { items: [] } },
    applications: [], videos: [], resellers: [], downloads: [],
  },
  one: {
    news: { [path('one')]: post('First spool ships', '2027-01-01', 'One spool left the building.') },
    specs: { chemicalResistance: { items: [{ chemical: 'Acetone', rating: 'Pass', condition: '1 day at 23 °C' }] }, reinforcement: { points: [{ percent: 40, average: 168 }] } },
    applications: [{ tag: 'Pure Tullomer', title: 'Gears', text: 'Printed on demand.' }],
    videos: [{ title: 'Tow hook', source: 'Z-Polymers', youtubeId: '0WJ8tSQWYe4' }],
    resellers: [{ name: 'Dynamism', region: 'North America', url: 'https://example.com', offer: 'Spools' }],
    downloads: [{ name: 'Data sheet', type: 'PDF', revision: 'Rev 1.8', href: '/downloads/tullomer-tds-1.8.pdf' }],
  },
  many: {
    news: Object.fromEntries(repeat(150, (i) => [path(`post-${i}`), post(`Tullomer update ${i + 1}`, new Date(Date.UTC(2026, 0, 1 - i * 14)).toISOString().slice(0, 10), 'Test results and customer parts from this month.')])),
    specs: { chemicalResistance: { items: repeat(400, (i) => ({ chemical: `Solvent blend ${i + 1}`, rating: 'Pass', condition: '30 days at 23 °C' })) } },
    applications: repeat(60, (i) => ({ tag: 'Pure Tullomer', title: `Bracket ${i + 1}`, text: 'Printed on demand.' })),
  },
  badpost: { news: { [path('typo')]: post('New spool sizes', '2027-13-01', 'The month and day are swapped.') } },
};

const labels = { demo: 'Demo data', worst: 'Worst case', empty: 'Empty', one: 'One', many: 'Many', badpost: 'Post with a typo' };
const lists = { applications: 'ApplicationCards', videos: 'VideoSection', resellers: 'ResellerList', downloads: 'DownloadsList' };

function boot(fixtures, labels) {
  const key = 'worst-case-data';
  const url = new URL(location.href);
  const state = url.searchParams.get('data') ?? sessionStorage.getItem(key) ?? 'demo';
  sessionStorage.setItem(key, state);
  window.__fixture = fixtures[state] ?? {};
  window.__mergeSpecs = (target, changes = {}) => {
    for (const [name, value] of Object.entries(changes)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) window.__mergeSpecs(target[name], value);
      else target[name] = value;
    }
  };
  addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.id = 'worst-case-toggle';
    bar.style.cssText = 'position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;gap:2px;padding:3px;border-radius:999px;background:#d4d4d8;font:12px system-ui;white-space:nowrap;max-width:96vw;overflow-x:auto';
    for (const [name, label] of Object.entries(labels)) {
      const button = document.createElement('button');
      button.textContent = label;
      button.setAttribute('aria-pressed', String(name === state));
      button.style.cssText = `padding:5px 10px;border:0;border-radius:999px;color:#18181b;cursor:pointer;background:${name === state ? '#fff' : 'transparent'}`;
      button.onclick = () => {
        url.pathname = location.pathname;
        url.searchParams.set('data', name);
        location.href = url.href;
      };
      bar.append(button);
    }
    document.body.append(bar);
  });
}

const worstCase = {
  name: 'worst-case-data',
  apply: 'serve',
  enforce: 'pre',
  transform(code, id) {
    if (id.endsWith('/src/lib/specs.ts')) return `${code}\nwindow.__mergeSpecs(tullomer, window.__fixture.specs);`;
    if (id.endsWith('/src/lib/news.ts')) return code.replace('Object.entries(files)', 'Object.entries(window.__fixture.news ?? files)');
    for (const [list, component] of Object.entries(lists)) {
      if (id.endsWith(`/${component}.tsx`)) return `${code}\nif (window.__fixture.${list}) ${list}.splice(0, Infinity, ...window.__fixture.${list});`;
    }
  },
  transformIndexHtml: () => [{ tag: 'script', injectTo: 'head-prepend', children: `(${boot})(${JSON.stringify(fixtures).replaceAll('<', '\\u003c')}, ${JSON.stringify(labels)})` }],
};

export default mergeConfig(base, defineConfig({ plugins: [worstCase], server: { port: 4322, strictPort: true } }));
