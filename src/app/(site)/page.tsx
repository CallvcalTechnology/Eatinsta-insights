import { GetStarted } from '@/components/site/sections/get-started';
import { Hero } from '@/components/site/sections/hero';
import { Needs } from '@/components/site/sections/needs';
import { Questions } from '@/components/site/sections/questions';
import { StorySection } from '@/components/site/story-section';

/** The EatInsta POS IQ page, in the order of the design (EATINSTA_BUSINESS_SITE_DESIGN §7). */
export default function LandingPage() {
  return (
    <>
      <Hero />
      <StorySection id="offline" />
      <StorySection id="kitchen" />
      <StorySection id="bill" />
      <StorySection id="staff" />
      <StorySection id="insights" />
      <StorySection id="privacy" />
      <StorySection id="backup" />
      <Needs />
      <GetStarted />
      <Questions />
    </>
  );
}
