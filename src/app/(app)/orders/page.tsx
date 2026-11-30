'use client';

// Orders: how the period's bills were ordered.
// The frame is AnalyticsPage; the section is the shared component (the admin renders the same one).

import { OrdersSection } from '@/components/analytics/sections/orders';
import { AnalyticsPage } from '@/components/frame/analytics-page';

export default function OrdersPage() {
  return (
    <AnalyticsPage title="Orders" section="orders">
      {(answer) => <OrdersSection answer={answer} />}
    </AnalyticsPage>
  );
}
