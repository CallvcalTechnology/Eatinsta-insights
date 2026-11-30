'use client';

// Overview: one store's sales for the period against the period before.
// The frame is AnalyticsPage; the section is the shared component (the admin renders the same one).

import { OverviewSection } from '@/components/analytics/sections/overview';
import { AnalyticsPage } from '@/components/frame/analytics-page';

export default function OverviewPage() {
  return (
    <AnalyticsPage title="Overview" section="overview">
      {(answer) => <OverviewSection answer={answer} />}
    </AnalyticsPage>
  );
}
