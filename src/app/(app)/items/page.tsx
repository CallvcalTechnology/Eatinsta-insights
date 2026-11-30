'use client';

// Items: one store's items section, in the AnalyticsPage frame.
// I1 shows the raw answer; the section's components replace it (I2, I3).

import { AnalyticsPage } from '@/components/frame/analytics-page';
import { RawAnswer } from '@/components/frame/raw-answer';

export default function ItemsPage() {
  return (
    <AnalyticsPage title="Items" section="items">
      {(answer) => <RawAnswer title="Items" answer={answer} />}
    </AnalyticsPage>
  );
}
