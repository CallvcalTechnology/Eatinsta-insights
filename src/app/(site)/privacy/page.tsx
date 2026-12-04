import type { Metadata } from 'next';
import Link from 'next/link';
import { Section } from '@/components/site/section';
import { PRODUCT } from '@/lib/site/content';
import { SHARE_IMAGE } from '@/lib/site/share';

export const metadata: Metadata = {
  title: 'Privacy: EatInsta POS IQ',
  alternates: { canonical: '/privacy' },
  openGraph: { type: 'website', url: '/privacy', siteName: 'EatInsta POS IQ', images: [SHARE_IMAGE] },
};

/**
 * Where the privacy policy will live. Until the owner and the lawyer finish it, nothing of it is
 * published here, not even a summary (design §7); the production launch check refuses while
 * PRIVACY_POLICY_PUBLISHED is false.
 */
export default function PrivacyPage() {
  return (
    <Section id="privacy-policy" title="Privacy" level={1}>
      <p>
        We are finishing the privacy policy for {PRODUCT} and Eatinsta Insights. It will be published on this page before
        the app opens to everyone.
      </p>
      <p>
        <Link href="/#privacy" className="site-link">
          What is sent to Eatinsta, and what is never sent
        </Link>
      </p>
    </Section>
  );
}
