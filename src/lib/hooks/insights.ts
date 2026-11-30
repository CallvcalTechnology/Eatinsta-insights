'use client';

// One store's section, for the picked store and period. The query waits until
// the session's token is for the store's workspace (`ready`, M2a-R32), so a
// section is never asked for with another workspace's token.

import { useQuery } from '@tanstack/react-query';
import { insightsApi } from '@/lib/api/endpoints';
import type { Period, Section, SectionAnswer } from '@/lib/api/types';
import { SECTION_QUERY_ROOT, useInsights } from '@/lib/session';

export function useSection<S extends Section>(section: S, period: Period) {
  const { restaurant, ready } = useInsights();
  const id = restaurant?.id ?? null;
  return useQuery<SectionAnswer<S>>({
    queryKey: [...SECTION_QUERY_ROOT, id, section, period],
    queryFn: ({ signal }) => insightsApi.section(id!, section, period, signal),
    enabled: ready && id !== null,
  });
}
