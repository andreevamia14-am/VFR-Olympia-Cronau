// Search engine support: robots.txt, sitemap.xml and the meta tags / structured data
// injected into index.html, so Google and link previews see the restaurant without running JavaScript.
import Settings from '../models/Settings.js';

const PAGES = [
  { path: '/', title: 'VfR Clubhaus Olympia · Restaurant in Kronau' },
  { path: '/speisekarte', title: 'Speisekarte · VfR Clubhaus Olympia' },
  { path: '/bestellen', title: 'Online bestellen · VfR Clubhaus Olympia' },
  { path: '/reservieren', title: 'Tisch reservieren · VfR Clubhaus Olympia' },
  { path: '/feiern', title: 'Feiern & Catering · VfR Clubhaus Olympia' },
  { path: '/galerie', title: 'Galerie · VfR Clubhaus Olympia' },
  { path: '/impressum', title: 'Impressum · VfR Clubhaus Olympia' },
  { path: '/datenschutz', title: 'Datenschutz · VfR Clubhaus Olympia' },
];
const DESCRIPTION =
  'VfR Clubhaus Olympia im Sportzentrum Kronau: Schnitzel, Rumpsteaks, Fisch und Balkan-Spezialitäten. Zwei Nebenzimmer für Feiern bis 180 Personen, Biergarten, Catering, Tischreservierung und Online-Bestellung zum Abholen.';
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// The host may change (onrender.com now, an own domain later), so URLs come from the request.
const origin = (req) => `${req.protocol}://${req.get('host')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const robotsTxt = (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${origin(req)}/sitemap.xml\n`);
};

export const sitemapXml = (req, res) => {
  const urls = PAGES.map((p) => `  <url><loc>${origin(req)}${p.path}</loc></url>`).join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
};

// Settings change rarely; one lookup per minute is plenty for page requests.
let cached = { at: 0, settings: null };
async function siteSettings() {
  if (Date.now() - cached.at > 60_000) cached = { at: Date.now(), settings: (await Settings.get()).toObject() };
  return cached.settings;
}

function restaurantData(s, base) {
  const c = s.contact || {};
  const phone = String(c.phone || '').replace(/[^\d+]/g, '').replace(/^0/, '+49');
  const image = s.content?.hero?.image;
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: 'VfR Clubhaus Olympia',
    description: DESCRIPTION,
    url: `${base}/`,
    ...(image && { image: `${base}${image}` }),
    logo: `${base}/logo.svg`,
    ...(phone && { telephone: phone }),
    ...(c.email && { email: c.email }),
    address: {
      '@type': 'PostalAddress',
      streetAddress: c.street,
      postalCode: c.zip,
      addressLocality: c.city,
      addressCountry: 'DE',
    },
    servesCuisine: ['Deutsch', 'Balkan', 'Grill'],
    priceRange: '€€',
    menu: `${base}/speisekarte`,
    acceptsReservations: true,
    hasMap: c.mapsUrl,
    openingHoursSpecification: (s.hours || [])
      .filter((h) => !h.closed && h.open && h.close)
      .flatMap((h) =>
        (h.breakFrom && h.breakTo ? [[h.open, h.breakFrom], [h.breakTo, h.close]] : [[h.open, h.close]]).map(([opens, closes]) => ({
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: DAY_NAMES[h.day],
          opens,
          closes,
        }))
      ),
    sameAs: [s.social?.instagram && `https://www.instagram.com/${s.social.instagram}/`, s.social?.facebook].filter(Boolean),
  };
}

// Returns index.html with the page title, description, link preview tags and structured data filled in.
export async function renderIndex(req, html) {
  const base = origin(req);
  const path = req.path.replace(/\/+$/, '') || '/';
  const page = PAGES.find((p) => p.path === path) || PAGES[0];
  let s = null;
  try {
    s = await siteSettings();
  } catch {
    // Without settings the page still works; it only lacks the structured data.
  }
  const image = s?.content?.hero?.image ? `${base}${s.content.hero.image}` : `${base}/logo.svg`;
  const tags = [
    `<link rel="canonical" href="${esc(base + page.path)}" />`,
    `<meta property="og:type" content="restaurant" />`,
    `<meta property="og:site_name" content="VfR Clubhaus Olympia" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(DESCRIPTION)}" />`,
    `<meta property="og:url" content="${esc(base + page.path)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="de_DE" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  // "<" is escaped so that text from the settings can never close the script tag.
  if (s) tags.push(`<script type="application/ld+json">${JSON.stringify(restaurantData(s, base)).replace(/</g, '\\u003c')}</script>`);
  return html
    .replace(/<title>.*?<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(DESCRIPTION)}" />`)
    .replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
}
