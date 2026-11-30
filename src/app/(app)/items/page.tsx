'use client';

// Items: what sold, by item and by category.
// The frame is AnalyticsPage; the section is the shared component (the admin renders the same one).

import { ItemsSection } from '@/components/analytics/sections/items';
import { AnalyticsPage } from '@/components/frame/analytics-page';

export default function ItemsPage() {
  return (
    <AnalyticsPage title="Items" section="items">
      {(answer) => <ItemsSection answer={answer} title="Items" />}
    </AnalyticsPage>
  );
}
