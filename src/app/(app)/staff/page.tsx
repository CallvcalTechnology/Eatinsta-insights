'use client';

// Staff: one store's staff section, in the AnalyticsPage frame.
// I1 shows the raw answer; the section's components replace it (I2, I3).

import { AnalyticsPage } from '@/components/frame/analytics-page';
import { RawAnswer } from '@/components/frame/raw-answer';

export default function StaffPage() {
  return (
    <AnalyticsPage title="Staff" section="staff">
      {(answer) => <RawAnswer title="Staff" answer={answer} />}
    </AnalyticsPage>
  );
}
