'use client';

// Who is signed in to Insights, and which store they are looking at.
//
// pos-business's session (src/lib/session.tsx at a0c0b8c) holds the brand
// picked in its footer card; this holds the STORE picked in the same card
// (M2a-R32). The stores come from `GET /v1/insights/restaurants`: the ones the
// caller may see (`reports.view`), across every workspace they work in. Only a
// listed store can ever be picked or read (Review Focus 3): a stored or linked
// ID that the API did not list falls back to the first listed store.
//
// An access token is for exactly one workspace, and the analytics routes
// answer 404 for a store outside it. So when the picked store is in another
// workspace, the session is refreshed into that workspace (`ensureTenant`)
// BEFORE any of the store's sections is asked for: `ready` is false until the
// token's workspace is the store's, and every section query waits for it.

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, ensureTenant, signOut as endSession, tenantPresence } from '@/lib/api/client';
import { insightsApi } from '@/lib/api/endpoints';
import type { InsightsRestaurant } from '@/lib/api/types';

/** The picked store (an `ein.*` key, so sign-out removes it). */
export const RESTAURANT_KEY = 'ein.restaurantId';
export const RESTAURANTS_QUERY_KEY = ['insights', 'restaurants'] as const;
/** Every section answer is cached under this root, then the store, section and period. */
export const SECTION_QUERY_ROOT = ['insights', 'section'] as const;

/** What a store that could not be opened says (the refresh into its workspace failed). */
export const COULD_NOT_OPEN_STORE = 'Could not open this store. Please try again.';

export interface InsightsSession {
  /** Exactly what the API listed, in its order (by name). */
  restaurants: InsightsRestaurant[];
  /** The store being looked at: always one of `restaurants`, or null when there is none. */
  restaurant: InsightsRestaurant | null;
  pickRestaurant: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** The list is loading, or the session is moving to the store's workspace. */
  loading: boolean;
  /** The token is for the store's workspace: its sections may be read. */
  ready: boolean;
  /** The list failed, or the store's workspace could not be opened. */
  error: unknown;
  retry: () => void;
}

const InsightsContext = React.createContext<InsightsSession | null>(null);

function readStored(): string | null {
  try {
    return window.localStorage.getItem(RESTAURANT_KEY);
  } catch {
    return null;
  }
}

export function InsightsProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const linked = useSearchParams().get('restaurant');
  // An explicit pick in this tab. null: not chosen yet, so the link, then the
  // stored one, then the first store. Derived, never set in an effect.
  const [picked, setPicked] = React.useState<string | null>(null);
  const [stored] = React.useState<string | null>(() => (typeof window === 'undefined' ? null : readStored()));
  /** The workspace whose refresh failed, so the page can say so and retry. */
  const [failedTenant, setFailedTenant] = React.useState<string | null>(null);
  const [attempt, setAttempt] = React.useState(0);

  const list = useQuery({ queryKey: RESTAURANTS_QUERY_KEY, queryFn: ({ signal }) => insightsApi.restaurants(signal) });
  const restaurants = React.useMemo(() => list.data?.items ?? [], [list.data]);

  const restaurant = React.useMemo(() => {
    if (restaurants.length === 0) return null;
    const listed = (id: string | null) => (id ? (restaurants.find((r) => r.id === id) ?? null) : null);
    return listed(picked) ?? listed(linked) ?? listed(stored) ?? restaurants[0]!;
  }, [restaurants, picked, linked, stored]);

  const tokenTenant = React.useSyncExternalStore(tenantPresence.subscribe, tenantPresence.get, tenantPresence.getServer);
  const ready = restaurant !== null && tokenTenant === restaurant.tenantId;
  const wantedTenant = restaurant?.tenantId ?? null;

  // Move the session into the store's workspace when it is not already there
  // (M2a-R32). `ensureTenant` shares any refresh in flight, so this and a pick
  // never spend the rotating refresh token twice.
  React.useEffect(() => {
    if (!wantedTenant || tokenTenant === wantedTenant || failedTenant === wantedTenant) return;
    let live = true;
    void ensureTenant(wantedTenant).then((ok) => {
      if (!ok && live) setFailedTenant(wantedTenant);
    });
    return () => {
      live = false;
    };
  }, [wantedTenant, tokenTenant, failedTenant, attempt]);

  const pickRestaurant = React.useCallback(
    async (id: string) => {
      const target = restaurants.find((r) => r.id === id);
      if (!target) return; // only a listed store can be picked
      setPicked(id);
      setFailedTenant(null);
      try {
        window.localStorage.setItem(RESTAURANT_KEY, id);
      } catch {
        /* the pick still holds for this tab */
      }
      // The token first, then the sections: a section of `target` is never
      // asked for with another workspace's token.
      const ok = await ensureTenant(target.tenantId);
      if (!ok) {
        setFailedTenant(target.tenantId);
        return;
      }
      // Every section answer is marked stale; one already being fetched is
      // kept rather than asked for twice.
      await qc.invalidateQueries({ queryKey: SECTION_QUERY_ROOT }, { cancelRefetch: false });
    },
    [restaurants, qc],
  );

  const signOut = React.useCallback(async () => {
    await endSession();
    qc.clear();
    router.replace('/login');
  }, [qc, router]);

  const switchFailed = wantedTenant !== null && failedTenant === wantedTenant && !ready;
  const retry = React.useCallback(() => {
    if (list.isError) void list.refetch();
    setFailedTenant(null);
    setAttempt((n) => n + 1);
  }, [list]);

  const value: InsightsSession = {
    restaurants,
    restaurant,
    pickRestaurant,
    signOut,
    loading: list.isPending || (restaurant !== null && !ready && !switchFailed),
    ready,
    error: list.isError ? list.error : switchFailed ? new ApiError('INTERNAL', COULD_NOT_OPEN_STORE, 0) : null,
    retry,
  };

  return <InsightsContext.Provider value={value}>{children}</InsightsContext.Provider>;
}

export function useInsights(): InsightsSession {
  const ctx = React.useContext(InsightsContext);
  if (!ctx) throw new Error('useInsights must be used inside <InsightsProvider>');
  return ctx;
}
