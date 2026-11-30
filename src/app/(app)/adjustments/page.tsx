'use client';

// Discounts & voids: discounts, voids, refunds and cancellations, with their reasons.
// The frame is AnalyticsPage; the section is the shared component (the admin renders the same one).

import { AdjustmentsSection } from '@/components/analytics/sections/adjustments';
import { AnalyticsPage } from '@/components/frame/analytics-page';

export default function AdjustmentsPage() {
  return (
    <AnalyticsPage title="Discounts & voids" section="adjustments">
      {(answer) => <AdjustmentsSection answer={answer} />}
    </AnalyticsPage>
  );
}
