'use client';

// Tax: one store's tax section, in the AnalyticsPage frame.
// I1 shows the raw answer; the section's components replace it (I2, I3).

import { AnalyticsPage } from '@/components/frame/analytics-page';
import { RawAnswer } from '@/components/frame/raw-answer';

export default function TaxPage() {
  return (
    <AnalyticsPage title="Tax" section="tax">
      {(answer) => <RawAnswer title="Tax" answer={answer} />}
    </AnalyticsPage>
  );
}
