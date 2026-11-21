// Lightweight list of new-release chambers — names and URLs only (no images
// or page content), so the Header, search and sitemap can import it without
// pulling the full pages into the main bundle.
// Full page content lives in ./newReleases.js (same slugs).

export const NEW_RELEASE_BASE = '/new-release';

export const NEW_RELEASE_INDEX = [
  {
    slug: 'natural-convection-test-chamber',
    name: 'Walk-in Natural Convection Test Chamber',
    navLabel: 'Natural Convection Chamber',
    keywords: 'natural convection still air walk-in electronics thermal new release',
  },
  {
    slug: 'insulator-test-chamber',
    name: 'Walk-in Insulator Test Chamber',
    navLabel: 'Insulator Test Chamber',
    keywords: 'insulator multi-stress solar rain salt spray leakage current high voltage new release',
  },
].map((r) => ({ ...r, path: `${NEW_RELEASE_BASE}/${r.slug}` }));
