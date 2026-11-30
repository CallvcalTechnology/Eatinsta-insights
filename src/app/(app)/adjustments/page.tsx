'use client';

// Discounts & voids: one store's adjustments section, in the AnalyticsPage frame.
// I1 shows the raw answer; the section's components replace it (I2, I3).

import { AnalyticsPage } from '@/components/frame/analytics-page';
import { RawAnswer } from '@/components/frame/raw-answer';

export default function AdjustmentsPage() {
  return (
    <AnalyticsPage title="Discounts & voids" section="adjustments">
      {(answer) => <RawAnswer title="Discounts & voids" answer={answer} />}
    </AnalyticsPage>
  );
}
