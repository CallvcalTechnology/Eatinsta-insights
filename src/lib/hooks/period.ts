'use client';

// Insights' period: `?period=` in the URL (so a link keeps it), else the last
// one picked (`ein.period`), else 7 days (`readPeriod`). Picking one writes both.

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PERIOD_STORAGE_KEY, readPeriod, type Period } from '@/lib/analytics/period';

function readStoredPeriod(): string | null {
  try {
    return window.localStorage.getItem(PERIOD_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function usePeriod(): [Period, (period: Period) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  // Read once per mount through a lazy initialiser (never in an effect); the
  // analytics pages render only in the browser, behind RequireAuth.
  const [stored, setStored] = React.useState<string | null>(() =>
    typeof window === 'undefined' ? null : readStoredPeriod(),
  );
  const period = readPeriod(params.get('period'), stored);

  const setPeriod = React.useCallback(
    (next: Period) => {
      setStored(next);
      try {
        window.localStorage.setItem(PERIOD_STORAGE_KEY, next);
      } catch {
        /* the URL still carries it */
      }
      const query = new URLSearchParams(params.toString());
      query.set('period', next);
      router.replace(`${pathname}?${query.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );

  return [period, setPeriod];
}
