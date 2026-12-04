// The production launch gate (EATINSTA_BUSINESS_SITE_DESIGN §11), run by `npm run check:launch`
// and by the deploy workflow for the production branch only. It is skipped in the everyday suite,
// so qa can go up before the owner's details are in. It prints what is still missing.
import { describe, expect, it } from 'vitest';
import { CONTACT, PRIVACY_POLICY_PUBLISHED, launchBlockers } from '@/lib/site/contact';

describe.runIf(process.env.LAUNCH_CHECK === '1')('the public launch of Eatinsta Insights’ site', () => {
  it('has the contact details, the company name and the published privacy policy', () => {
    expect(launchBlockers(CONTACT, PRIVACY_POLICY_PUBLISHED)).toEqual([]);
  });
});
