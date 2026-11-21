// Lightweight list of blog articles — titles, dates and SEO text only (no
// images or body), so the Header, search, seoConfig and the build step
// (vite.config.js → sitemap/prerender) can import it cheaply.
// Article bodies + images live in ./blogPosts.js (same slugs).
//
// To add an article: add an entry here (newest first), add its body in
// blogPosts.js, then rebuild. Routes, sitemap, SEO and search update themselves.

export const BLOG_BASE = '/blog';

export const BLOG_INDEX = [
  {
    slug: 'refrigerant-leakage-climatic-test-chambers',
    title: 'Expert Solutions for Refrigerant Leakage in Climatic Test Chambers',
    seoTitle: 'Refrigerant Leak Repair in Climatic Test Chambers | SESS',
    description:
      'How SESS finds and fixes refrigerant leaks in climatic test chambers: visual check, N2 pressure-hold test, vacuuming, recharging and final system testing.',
    keywords:
      'refrigerant leakage test chamber, climatic chamber refrigerant leak, N2 pressure test, test chamber gas recharge, climatic chamber service Chennai',
    category: 'Service',
    datePublished: '2024-08-21',
    originalUrl: 'https://sesschennai.blogspot.com/2024/08/expert-solutions-for-refrigerant.html',
  },
  {
    slug: 'oem-vs-local-rewinding-fan-motors',
    title: 'Service Planning: OEM vs. Local Rewinding for Test Chamber Fan Motors',
    seoTitle: 'OEM vs Local Rewinding for Test Chamber Fan Motors | SESS',
    description:
      'OEM service or local rewinding for a test chamber fan motor? Compare turnaround time and quality, and plan spares to avoid downtime. Advice from SESS.',
    keywords:
      'test chamber fan motor, motor rewinding, OEM motor service, test chamber spares, test chamber downtime, test chamber maintenance planning',
    category: 'Service',
    datePublished: '2024-08-17',
    originalUrl: 'https://sesschennai.blogspot.com/2024/08/service-planning-oem-vs-local-rewinding.html',
  },
  {
    slug: 'solar-test-chamber-for-isolator-testing',
    title: 'Cutting-Edge Solar Test Chamber for Isolator Testing',
    seoTitle: 'Solar Test Chamber for Isolator Testing | SESS',
    description:
      'SESS supplied a solar test chamber that runs rain, salt spray, temperature and humidity tests on 6 isolators at once, with leakage-current monitoring.',
    keywords:
      'solar test chamber, isolator testing chamber, multi-stress test chamber, salt spray rain test chamber, leakage current test, Siemens PLC test chamber',
    category: 'Projects',
    datePublished: '2024-08-16',
    originalUrl: 'https://sesschennai.blogspot.com/2024/08/cutting-edge-solar-test-chamber-for.html',
  },
  {
    slug: 'test-chamber-maintenance-guidelines',
    title: 'Test Chamber Maintenance: Key Service Guidelines for Optimal Performance',
    seoTitle: 'Test Chamber Maintenance Guidelines | SESS',
    description:
      'Key test chamber maintenance intervals: terminal re-tightening torque, compressor oil change, solenoid valve cycle limits and condenser cleaning.',
    keywords:
      'test chamber maintenance, climatic chamber service, compressor oil change interval, condenser cleaning, solenoid valve life, preventive maintenance test chamber',
    category: 'Maintenance',
    datePublished: '2024-08-16',
    originalUrl: 'https://sesschennai.blogspot.com/2024/08/www.html',
  },
  {
    slug: 'safe-operation-of-test-chambers',
    title: 'Ensuring Safe Operation of Test Chambers: Essential Guidelines',
    seoTitle: 'Test Chamber Safety: Essential Operating Guidelines | SESS',
    description:
      'Six safety rules for operating environmental test chambers: operator training, routine maintenance, emergency stops, operating limits, PPE and load capacity.',
    keywords:
      'test chamber safety, environmental chamber operation, test chamber operating guidelines, laboratory safety, climatic chamber safety',
    category: 'Safety',
    datePublished: '2024-08-12',
    originalUrl: 'https://sesschennai.blogspot.com/2024/08/ensuring-safe-operation-of-test.html',
  },
].map((p) => ({ ...p, path: `${BLOG_BASE}/${p.slug}` }));

export const getBlogEntry = (slug) => BLOG_INDEX.find((p) => p.slug === slug);
