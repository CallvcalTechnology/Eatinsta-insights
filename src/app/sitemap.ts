import type { MetadataRoute } from 'next';
import { SITE_ENV, SITE_URL, sitemapFor } from '@/lib/site/site-url';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapFor({ url: SITE_URL, env: SITE_ENV });
}
