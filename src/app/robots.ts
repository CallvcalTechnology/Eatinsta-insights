import type { MetadataRoute } from 'next';
import { SITE_URL, robotsFor } from '@/lib/site/site-url';

export default function robots(): MetadataRoute.Robots {
  return robotsFor(SITE_URL);
}
