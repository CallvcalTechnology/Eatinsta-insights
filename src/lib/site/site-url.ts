import type { MetadataRoute } from 'next';

/**
 * The site's own address and the environment it was built for, both compiled in at build
 * (NEXT_PUBLIC_SITE_URL and NEXT_PUBLIC_SITE_ENV, one image per environment, as the API origin
 * is); a developer's machine, and no environment, when unset. The environment decides what search
 * engines are offered, never the domain (Insights' own is given later: owner, 2026-12-04). Only a
 * production build at an https address is offered to them; qa and local builds ask them to read
 * nothing.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3320').replace(/\/$/, '');
export const SITE_ENV = process.env.NEXT_PUBLIC_SITE_ENV;
/** The address as a browser's address bar shows it, for the drawings of the product. */
export const SITE_HOST = new URL(SITE_URL).host;

/** One build of the site: the address it serves, with no trailing slash, and its environment. */
export type Site = { url: string; env: string | undefined };

const PUBLIC_PAGES = ['/', '/privacy'];
/** Sign-in and every page of the signed-in console (src/app/(app)); test/robots.test.ts reads the folders. */
const CONSOLE_PAGES = ['/login', '/adjustments', '/items', '/orders', '/overview', '/payments', '/staff', '/tax'];

export function isIndexable({ url, env }: Site): boolean {
  return env === 'production' && url.startsWith('https://');
}

export function robotsFor(site: Site): MetadataRoute.Robots {
  if (!isIndexable(site)) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: PUBLIC_PAGES, disallow: CONSOLE_PAGES }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}

export function sitemapFor(site: Site): MetadataRoute.Sitemap {
  if (!isIndexable(site)) return [];
  return PUBLIC_PAGES.map((page) => ({ url: `${site.url}${page}` }));
}
