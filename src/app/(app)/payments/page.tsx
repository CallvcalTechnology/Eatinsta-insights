'use client';

// Payments: how the period's bills were paid.
// The frame is AnalyticsPage; the section is the shared component (the admin renders the same one).

import { PaymentsSection } from '@/components/analytics/sections/payments';
import { AnalyticsPage } from '@/components/frame/analytics-page';

export default function PaymentsPage() {
  return (
    <AnalyticsPage title="Payments" section="payments">
      {(answer) => <PaymentsSection answer={answer} title="Payments" />}
    </AnalyticsPage>
  );
}
