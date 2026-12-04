// What search engines may read (EATINSTA_BUSINESS_SITE_DESIGN §9): the public pages, and only on
// the production address. The console's pages are behind sign-in and are never offered.
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { metadata } from '@/app/(site)/page';
import { isIndexable, robotsFor, sitemapFor } from '@/lib/site/site-url';

const PRODUCTION = 'https://business.eatinsta.com';

/** Every page of the signed-in console, read from the folders, so a new one cannot be missed. */
function consoleRoutes(): string[] {
  const dir = path.resolve(__dirname, '../src/app/(app)');
  return readdirSync(dir)
    .filter((name) => statSync(path.join(dir, name)).isDirectory())
    .map((name) => `/${name}`)
    .sort();
}

describe('search engines', () => {
  it('may index only the production address', () => {
    expect(isIndexable(PRODUCTION)).toBe(true);
    expect(isIndexable('https://qa.business.eatinsta.com')).toBe(false);
    expect(isIndexable('http://localhost:3320')).toBe(false);
  });

  it('read the public pages in production, never the console or sign-in', () => {
    const robots = robotsFor(PRODUCTION);
    expect(robots.rules).toEqual([
      { userAgent: '*', allow: ['/', '/privacy'], disallow: ['/login', ...consoleRoutes()] },
    ]);
    expect(robots.sitemap).toBe(`${PRODUCTION}/sitemap.xml`);
  });

  it('read nothing on qa or a developer’s machine', () => {
    expect(robotsFor('https://qa.business.eatinsta.com')).toEqual({ rules: [{ userAgent: '*', disallow: '/' }] });
  });

  it('are given the two public pages', () => {
    expect(sitemapFor(PRODUCTION).map((entry) => entry.url)).toEqual([`${PRODUCTION}/`, `${PRODUCTION}/privacy`]);
    expect(sitemapFor('https://qa.business.eatinsta.com')).toEqual([]);
  });
});

describe('the page as a shared link', () => {
  it('names the product and the promise', () => {
    expect(metadata.title).toBe('EatInsta POS IQ: restaurant billing that works without internet');
    expect(metadata.description).toMatch(/no internet and no time limit/);
  });

  it('shows the hero as its preview picture, which a WhatsApp link needs', () => {
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({ url: '/share/eatinsta-pos-iq.jpg', width: 1200, height: 630, alt: expect.any(String) }),
    ]);
    expect(existsSync(path.resolve(__dirname, '../public/share/eatinsta-pos-iq.jpg'))).toBe(true);
  });
});
