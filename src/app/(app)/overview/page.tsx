'use client';

// Overview: one store's overview section, in the AnalyticsPage frame.
// I1 shows the raw answer; the section's components replace it (I2, I3).

import { AnalyticsPage } from '@/components/frame/analytics-page';
import { RawAnswer } from '@/components/frame/raw-answer';

export default function OverviewPage() {
  return (
    <AnalyticsPage title="Overview" section="overview">
      {(answer) => <RawAnswer title="Overview" answer={answer} />}
    </AnalyticsPage>
  );
}
