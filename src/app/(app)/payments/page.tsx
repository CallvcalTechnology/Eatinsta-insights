'use client';

// Payments: one store's payments section, in the AnalyticsPage frame.
// I1 shows the raw answer; the section's components replace it (I2, I3).

import { AnalyticsPage } from '@/components/frame/analytics-page';
import { RawAnswer } from '@/components/frame/raw-answer';

export default function PaymentsPage() {
  return (
    <AnalyticsPage title="Payments" section="payments">
      {(answer) => <RawAnswer title="Payments" answer={answer} />}
    </AnalyticsPage>
  );
}
