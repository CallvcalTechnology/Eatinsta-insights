import type { MetadataRoute } from 'next';

/**
 * The site's own address, compiled in at build (NEXT_PUBLIC_SITE_URL, one image per environment,
 * as the API origin is); a developer's machine when unset. Only the production address is offered
 * to search engines: qa and local builds ask them to read nothing.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3320').replace(/\/$/, '');

const PRODUCTION = 'https://business.eatinsta.com';
const PUBLIC_PAGES = ['/', '/privacy'];
/** Sign-in and every page of the signed-in console (src/app/(app)); test/robots.test.ts reads the folders. */
const CONSOLE_PAGES = ['/login', '/adjustments', '/items', '/orders', '/overview', '/payments', '/staff', '/tax'];

export function isIndexable(url: string): boolean {
  return url.replace(/\/$/, '') === PRODUCTION;
}

export function robotsFor(url: string): MetadataRoute.Robots {
  if (!isIndexable(url)) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: PUBLIC_PAGES, disallow: CONSOLE_PAGES }],
    sitemap: `${PRODUCTION}/sitemap.xml`,
  };
}

export function sitemapFor(url: string): MetadataRoute.Sitemap {
  if (!isIndexable(url)) return [];
  return PUBLIC_PAGES.map((page) => ({ url: `${PRODUCTION}${page}` }));
}
