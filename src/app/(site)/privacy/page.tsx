import type { Metadata } from 'next';
import Link from 'next/link';
import { PRODUCT } from '@/lib/site/content';
import { SHARE_IMAGE } from '@/lib/site/share';

export const metadata: Metadata = {
  title: 'Privacy: EatInsta POS IQ',
  alternates: { canonical: '/privacy' },
  openGraph: { type: 'website', url: '/privacy', siteName: 'EatInsta POS IQ', images: [SHARE_IMAGE] },
};

/**
 * Where the privacy policy will live. Until the owner and the lawyer finish it, no draft is
 * published here; the production launch check refuses while PRIVACY_POLICY_PUBLISHED is false.
 */
export default function PrivacyPage() {
  return (
    <section aria-labelledby="privacy-title" className="site-wrap py-16 sm:py-24">
      <h1 id="privacy-title" className="font-display text-[42px] leading-[44px] text-fg sm:text-[56px] sm:leading-[58px]">
        Privacy
      </h1>
      <div className="mt-6 max-w-[36rem] space-y-4 text-[17px] leading-[27px] text-fg">
        <p>
          We are finishing the privacy policy for {PRODUCT} and Eatinsta Insights. It will be published on this page
          before the app opens to everyone.
        </p>
        <p className="text-fg-muted">
          Until then, the short version: customers’ names, numbers and addresses never leave your phone, and you can
          stop sending your sales at any time.
        </p>
        <p>
          <Link href="/#privacy" className="site-link">
            What is sent, and what stays on your phone
          </Link>
        </p>
      </div>
    </section>
  );
}
