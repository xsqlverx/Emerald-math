import {readFile, writeFile, access} from 'node:fs/promises';
import {renderToString} from 'react-dom/server';
import {loadEnv} from 'vite';
import App from '../src/App';

const env = loadEnv('production', process.cwd(), 'SITE_');
const base = new URL(env.SITE_URL || (process.env.NETLIFY && process.env.URL) || 'https://emerald-math.vercel.app');
if (base.protocol !== 'https:' || base.href !== base.origin + '/' || !/^[a-z0-9.-]+$/.test(base.host)) {
  throw new Error('SITE_URL must be an HTTPS origin without credentials, path or query');
}
const home = base.href;
const preview = process.env.VERCEL_ENV === 'preview' ||
  ['deploy-preview', 'branch-deploy'].includes(process.env.CONTEXT ?? '');
const card = 'emerald-math-grades-3-12.jpg';
const alt = 'Emerald Math with Joseph Mathew. Grades 3–12 in Courtice and online in Courtice and Calgary.';
const org = {'@id': home + '#organization'};
const tutor = {'@id': home + '#tutor'};
const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {...org, '@type': 'EducationalOrganization', name: 'Emerald Math', url: home,
      telephone: '+14374277040', employee: tutor, image: home + card},
    {...tutor, '@type': 'Person', name: 'Joseph Mathew', jobTitle: 'Head instructor',
      worksFor: org, image: home + 'joseph-mathew.png'},
    {'@type': 'WebSite', name: 'Emerald Math', url: home, publisher: org, inLanguage: 'en-CA'},
    {'@type': 'Service', name: 'In-person math tutoring for Grades 3–12',
      provider: org, areaServed: 'Courtice, Ontario, Canada', url: home + '#formats-section'},
    {'@type': 'Service', name: 'Online math tutoring for Grades 3–12', provider: org,
      areaServed: ['Courtice, Ontario, Canada', 'Calgary, Alberta, Canada'], url: home + '#formats-section'},
  ],
};

async function generate() {
  await access('dist/' + card);
  const html = await readFile('dist/index.html', 'utf8');
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error('Expected an empty Vite root before prerendering');
  const head = `
    <noscript><style>
      button, .weekly, .tabs, .intake__form { display: none !important }
      .intake__grid, .studio__grid { grid-template-columns: 1fr }
    </style></noscript>
    <link rel="canonical" href="${home}">
    <meta name="robots" content="${preview ? 'noindex' : 'index,follow,max-image-preview:large'}">
    <meta property="og:site_name" content="Emerald Math">
    <meta property="og:locale" content="en_CA">
    <meta property="og:url" content="${home}">
    <meta property="og:image" content="${home + card}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${alt}">
    <meta name="twitter:image" content="${home + card}">
    <meta name="twitter:image:alt" content="${alt}">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>
  `;
  const markup = renderToString(<App />);
  await Promise.all([
    writeFile('dist/index.html', html.replace('</head>', head + '</head>')
      .replace(root, () => '<div id="root">' + markup + '</div>')),
    writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + home + 'sitemap.xml\n'),
    writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${home}</loc></url>
</urlset>
`),
  ]);
}
generate().catch(error => { console.error(error); process.exitCode = 1; });
