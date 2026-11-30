'use client';

// Orders: one store's orders section, in the AnalyticsPage frame.
// I1 shows the raw answer; the section's components replace it (I2, I3).

import { AnalyticsPage } from '@/components/frame/analytics-page';
import { RawAnswer } from '@/components/frame/raw-answer';

export default function OrdersPage() {
  return (
    <AnalyticsPage title="Orders" section="orders">
      {(answer) => <RawAnswer title="Orders" answer={answer} />}
    </AnalyticsPage>
  );
}
