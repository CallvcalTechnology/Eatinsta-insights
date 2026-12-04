import type { Metadata } from 'next';
import { BillCallouts } from '@/components/site/drawings/bill-callouts';
import { DataReceipt } from '@/components/site/drawings/data-receipt';
import { KotSplit } from '@/components/site/drawings/kot-split';
import { OfflineDiagram } from '@/components/site/drawings/offline-diagram';
import { PrintedBill } from '@/components/site/drawings/printed-bill';
import { SalesPreview } from '@/components/site/drawings/sales-preview';
import { StaffPin } from '@/components/site/drawings/staff-pin';
import { GetStarted } from '@/components/site/sections/get-started';
import { Hero } from '@/components/site/sections/hero';
import { Needs } from '@/components/site/sections/needs';
import { Questions } from '@/components/site/sections/questions';
import { StorySection } from '@/components/site/story-section';
import { DATA_AFTER_VERIFY, DATA_CHECK_IN, DATA_NEVER_SENT } from '@/lib/site/content';
import { SHARE_IMAGE } from '@/lib/site/share';

const TITLE = 'EatInsta POS IQ: restaurant billing that works without internet';
const DESCRIPTION =
  'Bills, KOTs and printing on an Android phone, with no internet and no time limit. Captains’ phones join over your restaurant’s Wi-Fi. See your sales from anywhere.';

/** What a shared link shows, on WhatsApp first of all. */
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'EatInsta POS IQ',
    locale: 'en_IN',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: { card: 'summary_large_image' },
};

/** The EatInsta POS IQ page, in the order of the design (EATINSTA_BUSINESS_SITE_DESIGN §7). */
export default function LandingPage() {
  return (
    <>
      <Hero figure={<PrintedBill animate />} />
      <StorySection id="offline" figure={<OfflineDiagram />} />
      <StorySection id="kitchen" figure={<KotSplit />} />
      <StorySection id="bill" figure={<BillCallouts />} />
      <StorySection id="staff" figure={<StaffPin />} />
      <StorySection id="insights" figure={<SalesPreview />} />
      <StorySection
        id="privacy"
        figure={<DataReceipt checkIn={DATA_CHECK_IN} afterVerify={DATA_AFTER_VERIFY} neverSent={DATA_NEVER_SENT} />}
      />
      <StorySection id="backup" />
      <Needs />
      <GetStarted />
      <Questions />
    </>
  );
}
