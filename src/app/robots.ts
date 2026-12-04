import type { MetadataRoute } from 'next';
import { SITE_ENV, SITE_URL, robotsFor } from '@/lib/site/site-url';

export default function robots(): MetadataRoute.Robots {
  return robotsFor({ url: SITE_URL, env: SITE_ENV });
}
