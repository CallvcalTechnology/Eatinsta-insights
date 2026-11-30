'use client';

/**
 * AnalyticsPage: the one frame every Insights page uses (EATINSTA_M2A_INSIGHTS_PLAN, I1).
 *
 *   PageShell                       the top bar: the page's title, the store
 *   │                               and how fresh its data is, the period picker
 *   └ SectionCard (the admin's)     while the store's section loads, fails, or
 *     └ LoadingState | ErrorState     has nothing yet: the same card, titled as
 *       | EmptyState                  the page, holds the state (pos-business's
 *                                     states, so the page keeps its shape)
 *   or children(answer)             the section's own cards, once it has data
 *
 * No page builds its own card, header or state. A signed-in account with no
 * store sees `NoRestaurant` in the same frame.
 */

import * as React from 'react';
import { PeriodPicker } from '@/components/analytics/period-picker';
import { SectionCard } from '@/components/frame/detail-page';
import { NoRestaurant } from '@/components/frame/no-restaurant';
import { PageShell } from '@/components/shell/page-shell';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { displayText } from '@/lib/analytics/display';
import type { RestaurantInfo, Section, SectionAnswer } from '@/lib/api/types';
import { describeError } from '@/lib/describe-error';
import { useSection } from '@/lib/hooks/insights';
import { usePeriod } from '@/lib/hooks/period';
import { useInsights } from '@/lib/session';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "30 Nov, 14:05" (d MMM, HH:mm) in this browser's time zone, or null. */
export function upToLabel(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${hh}:${mm}`;
}

/** "<store> · data up to <d MMM, HH:mm>", plus " · uploads are off on the phone" when they are. */
export function subtitleOf(r: Pick<RestaurantInfo, 'name' | 'uploadStatus' | 'lastUploadAt'>): string {
  const parts = [displayText(r.name, 'Your store')];
  const upTo = upToLabel(r.lastUploadAt);
  if (upTo) parts.push(`data up to ${upTo}`);
  if (r.uploadStatus !== 'ON') parts.push('uploads are off on the phone');
  return parts.join(' · ');
}

export const WAITING_TITLE = 'Waiting for the first upload';
export const WAITING_DESCRIPTION = 'Sales appear here a few minutes after the phone is online.';

export function AnalyticsPage<S extends Section>({
  title,
  section,
  children,
}: {
  title: string;
  section: S;
  children: (answer: SectionAnswer<S>) => React.ReactNode;
}) {
  const session = useInsights();
  const [period, setPeriod] = usePeriod();
  const query = useSection(section, period);

  if (!session.loading && !session.error && session.restaurant === null) return <NoRestaurant title={title} />;

  // The answer's own view of the store is the freshest; the list's stands in until it arrives.
  const info: Pick<RestaurantInfo, 'name' | 'uploadStatus' | 'lastUploadAt'> | null =
    query.data?.restaurant ?? session.restaurant;
  const actions = <PeriodPicker value={period} onChange={setPeriod} />;

  let state: React.ReactNode;
  if (session.error) {
    state = <ErrorState description={describeError(session.error)} onRetry={session.retry} />;
  } else if (session.loading || query.isPending) {
    state = <LoadingState label={`Loading ${title.toLowerCase()}…`} />;
  } else if (query.isError) {
    state = <ErrorState description={describeError(query.error)} onRetry={() => void query.refetch()} />;
  } else if (query.data.restaurant.dataTo === null) {
    state = <EmptyState title={WAITING_TITLE} description={WAITING_DESCRIPTION} />;
  } else {
    return (
      <PageShell title={title} subtitle={info ? subtitleOf(info) : undefined} actions={actions}>
        <div data-frame="analytics-body" className="space-y-4">
          {children(query.data)}
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={title} subtitle={info ? subtitleOf(info) : undefined} actions={actions}>
      <SectionCard title={title} flush>
        {state}
      </SectionCard>
    </PageShell>
  );
}
