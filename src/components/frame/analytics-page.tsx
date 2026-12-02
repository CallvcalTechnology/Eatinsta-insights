'use client';

/**
 * AnalyticsPage: the one frame every Insights page uses (EATINSTA_M2A_INSIGHTS_PLAN, I1).
 *
 *   PageShell                       the top bar: the page's title, and the store
 *   │                               and how fresh its data is
 *   ├ PageBar (the admin's)         the strip pinned under the bar, holding the
 *   │                               period picker — where the admin puts a
 *   │                               page's own controls, so they stay put while
 *   │                               the page under them scrolls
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
import { PageBar } from '@/components/frame/filter-bar';
import { NoRestaurant } from '@/components/frame/no-restaurant';
import { PageShell } from '@/components/shell/page-shell';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { displayText } from '@/lib/analytics/display';
import { dayLabel } from '@/lib/analytics/format';
import type { RestaurantInfo, Section, SectionAnswer } from '@/lib/api/types';
import { describeError } from '@/lib/describe-error';
import { useSection } from '@/lib/hooks/insights';
import { usePeriod } from '@/lib/hooks/period';
import { businessDateAt, wallClockAt, type StoreClock } from '@/lib/outlet-time';
import { useInsights } from '@/lib/session';

/**
 * "30 Nov, 14:05" (d MMM, HH:mm) on the STORE's clock — its business date and
 * the time on its own wall, from the `timezone` and `cutoffMin` the restaurant
 * list carries — or null when there is no upload yet.
 *
 * Never the browser's zone: every figure beside it is for a business date the
 * server worked out on the store's clock, so an owner reading the page from
 * another zone, or on a laptop with a wrong one, was shown a moment the store
 * never had (M2a-R22; the websites' security review, finding 4).
 */
export function upToLabel(iso: string | null | undefined, clock: StoreClock | null | undefined): string | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  const wall = wallClockAt(ms, clock);
  const hh = String(wall.getUTCHours()).padStart(2, '0');
  const mm = String(wall.getUTCMinutes()).padStart(2, '0');
  return `${dayLabel(businessDateAt(ms, clock))}, ${hh}:${mm}`;
}

/** "<store> · data up to <d MMM, HH:mm>", plus " · uploads are off on the phone" when they are. */
export function subtitleOf(
  r: Pick<RestaurantInfo, 'name' | 'uploadStatus' | 'lastUploadAt'>,
  clock: StoreClock | null | undefined,
): string {
  const parts = [displayText(r.name, 'Your store')];
  const upTo = upToLabel(r.lastUploadAt, clock);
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
  // Only the list answer carries the store's clock, so "data up to" is read on
  // it whichever view of the store the rest of the subtitle came from.
  const clock: StoreClock | null = session.restaurant;
  // The admin's strip under the top bar: a page's own controls sit at its right end.
  const bar = (
    <PageBar>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <PeriodPicker value={period} onChange={setPeriod} />
      </div>
    </PageBar>
  );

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
      <PageShell title={title} subtitle={info ? subtitleOf(info, clock) : undefined} bar={bar}>
        <div data-frame="analytics-body" className="space-y-4">
          {children(query.data)}
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={title} subtitle={info ? subtitleOf(info, clock) : undefined} bar={bar}>
      <SectionCard title={title} flush>
        {state}
      </SectionCard>
    </PageShell>
  );
}
