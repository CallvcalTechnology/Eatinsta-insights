import { BillCallouts } from '@/components/site/drawings/bill-callouts';
import { DataReceipt } from '@/components/site/drawings/data-receipt';
import { KotSplit } from '@/components/site/drawings/kot-split';
import { PrintedBill } from '@/components/site/drawings/printed-bill';
import { StaffPin } from '@/components/site/drawings/staff-pin';
import { GetStarted } from '@/components/site/sections/get-started';
import { Hero } from '@/components/site/sections/hero';
import { Needs } from '@/components/site/sections/needs';
import { Questions } from '@/components/site/sections/questions';
import { StorySection } from '@/components/site/story-section';
import { DATA_SENT, DATA_STAYS } from '@/lib/site/content';

/** The EatInsta POS IQ page, in the order of the design (EATINSTA_BUSINESS_SITE_DESIGN §7). */
export default function LandingPage() {
  return (
    <>
      <Hero figure={<PrintedBill animate />} />
      <StorySection id="offline" />
      <StorySection id="kitchen" figure={<KotSplit />} />
      <StorySection id="bill" figure={<BillCallouts />} />
      <StorySection id="staff" figure={<StaffPin />} />
      <StorySection id="insights" />
      <StorySection id="privacy" figure={<DataReceipt sent={DATA_SENT} stays={DATA_STAYS} />} />
      <StorySection id="backup" />
      <Needs />
      <GetStarted />
      <Questions />
    </>
  );
}
