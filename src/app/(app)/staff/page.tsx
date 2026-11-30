'use client';

// Staff: who billed and who served.
// The frame is AnalyticsPage; the section is the shared component (the admin renders the same one).

import { StaffSection } from '@/components/analytics/sections/staff';
import { AnalyticsPage } from '@/components/frame/analytics-page';

export default function StaffPage() {
  return (
    <AnalyticsPage title="Staff" section="staff">
      {(answer) => <StaffSection answer={answer} />}
    </AnalyticsPage>
  );
}
