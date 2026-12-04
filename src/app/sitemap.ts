import type { MetadataRoute } from 'next';
import { SITE_URL, sitemapFor } from '@/lib/site/site-url';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapFor(SITE_URL);
}
