'use client';

// Tax: a GST summary for the period.
// The frame is AnalyticsPage; the section is the shared component (the admin renders the same one).

import { TaxSection } from '@/components/analytics/sections/tax';
import { AnalyticsPage } from '@/components/frame/analytics-page';

export default function TaxPage() {
  return (
    <AnalyticsPage title="Tax" section="tax">
      {(answer) => <TaxSection answer={answer} />}
    </AnalyticsPage>
  );
}
