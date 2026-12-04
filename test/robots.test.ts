// What search engines may read (EATINSTA_BUSINESS_SITE_DESIGN §9): the public pages, and only from
// a production build at an https address. The build's environment decides, never its domain:
// Insights' own domain is given later (owner, 2026-12-04), so the addresses here are stand-ins.
// The console's pages are behind sign-in and are never offered.
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { metadata } from '@/app/(site)/page';
import { isIndexable, robotsFor, sitemapFor } from '@/lib/site/site-url';

const PRODUCTION = { env: 'production', url: 'https://insights.example.com' };
const QA = { env: 'qa', url: 'https://qa.insights.example.com' };
const DEVELOPER = { env: undefined, url: 'http://localhost:3320' };
const READ_NOTHING = { rules: [{ userAgent: '*', disallow: '/' }] };

/** Every page of the signed-in console, read from the folders, so a new one cannot be missed. */
function consoleRoutes(): string[] {
  const dir = path.resolve(__dirname, '../src/app/(app)');
  return readdirSync(dir)
    .filter((name) => statSync(path.join(dir, name)).isDirectory())
    .map((name) => `/${name}`)
    .sort();
}

describe('search engines', () => {
  it('may index only a production build at an https address', () => {
    expect(isIndexable(PRODUCTION)).toBe(true);
    expect(isIndexable(QA)).toBe(false);
    expect(isIndexable(DEVELOPER)).toBe(false);
    // a production build run on a developer's machine, and an image that names no environment
    expect(isIndexable({ env: 'production', url: 'http://localhost:3321' })).toBe(false);
    expect(isIndexable({ env: undefined, url: 'https://insights.example.com' })).toBe(false);
  });

  it('read the public pages in production, never the console or sign-in', () => {
    const robots = robotsFor(PRODUCTION);
    expect(robots.rules).toEqual([
      { userAgent: '*', allow: ['/', '/privacy'], disallow: ['/login', ...consoleRoutes()] },
    ]);
    expect(robots.sitemap).toBe('https://insights.example.com/sitemap.xml');
  });

  it('read nothing on qa or a developer’s machine', () => {
    expect(robotsFor(QA)).toEqual(READ_NOTHING);
    expect(robotsFor(DEVELOPER)).toEqual(READ_NOTHING);
  });

  it('are given the two public pages, at the site’s own address', () => {
    expect(sitemapFor(PRODUCTION).map((entry) => entry.url)).toEqual([
      'https://insights.example.com/',
      'https://insights.example.com/privacy',
    ]);
    expect(sitemapFor(QA)).toEqual([]);
  });
});

describe('robots.txt and the sitemap, as an image builds them', () => {
  afterEach(() => vi.unstubAllEnvs());

  /** The two routes, compiled with the values a build is given (one image per environment). */
  async function built(env: string | undefined, url: string) {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', env);
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', url);
    vi.resetModules();
    const [{ default: robots }, { default: sitemap }] = await Promise.all([import('@/app/robots'), import('@/app/sitemap')]);
    return { robots: robots(), sitemap: sitemap() };
  }

  it('offer the public pages of a production build, at the address it was given', async () => {
    const { robots, sitemap } = await built('production', 'https://insights.example.com/');
    expect(robots.sitemap).toBe('https://insights.example.com/sitemap.xml');
    expect(sitemap.map((entry) => entry.url)).toEqual(['https://insights.example.com/', 'https://insights.example.com/privacy']);
  });

  it('offer nothing from a qa build, or from one that names no environment', async () => {
    for (const [env, url] of [
      ['qa', 'https://qa.insights.example.com'],
      [undefined, 'https://insights.example.com'],
    ] as const) {
      const { robots, sitemap } = await built(env, url);
      expect(robots).toEqual(READ_NOTHING);
      expect(sitemap).toEqual([]);
    }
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
