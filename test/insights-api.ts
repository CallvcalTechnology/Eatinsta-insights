// A fake pos-backend for the Insights tests: the D5 shapes, every request
// recorded with its path, query, body and bearer token.

import { vi } from 'vitest';
import type { InsightsRestaurant, SectionAnswer, Section } from '@/lib/api/types';

export const T1 = '0193a000-0000-7000-8000-0000000000a1';
export const T2 = '0193a000-0000-7000-8000-0000000000a2';
export const R1 = '0193b000-0000-7000-8000-0000000000b1';
export const R2 = '0193b000-0000-7000-8000-0000000000b2';
export const R_OTHER = '0193b000-0000-7000-8000-0000000000ff';

export function restaurantRow(over: Partial<InsightsRestaurant> = {}): InsightsRestaurant {
  return {
    id: R1,
    tenantId: T1,
    tenantName: 'Spice Route',
    name: 'Spice Route Kitchen',
    timezone: 'Asia/Kolkata',
    cutoffMin: 300,
    today: 20261130,
    uploadStatus: 'ON',
    lastUploadAt: '2026-11-30T08:35:00.000Z',
    dataFrom: 20261101,
    dataTo: 20261130,
    ...over,
  };
}

/** A minimal answer of any section: the shared fields, and the section's own ones empty. */
export function sectionAnswer<S extends Section>(
  section: S,
  restaurant: Partial<SectionAnswer['restaurant']> = {},
): SectionAnswer<S> {
  const base = {
    period: { period: '7d', from: 20261124, to: 20261130, previousFrom: 20261117, previousTo: 20261123, today: 20261130 },
    restaurant: {
      id: R1,
      name: 'Spice Route Kitchen',
      uploadStatus: 'ON',
      lastUploadAt: '2026-11-30T08:35:00.000Z',
      dataFrom: 20261101,
      dataTo: 20261130,
      ...restaurant,
    },
  };
  const own: Record<Section, unknown> = {
    overview: { current: {}, previous: {}, days: [], hours: [], hoursUnreliable: 0, weekdays: [], aheadBills: 0 },
    items: { items: [], categories: [], totalQty: 0, totalAmountMinor: 0 },
    payments: { methods: [], names: [], totalMinor: 0, previousTotalMinor: 0, onAccountMinor: 0 },
    orders: { types: [], dineIn: { orders: 0, guests: 0, billedMinor: 0, perGuestMinor: 0 }, tables: [] },
    staff: { billers: [], waiters: [] },
    adjustments: {},
    tax: {},
  };
  return { ...base, ...(own[section] as object) } as unknown as SectionAnswer<S>;
}

export const ok = (data: unknown, status = 200) =>
  new Response(JSON.stringify({ success: true, data }), { status, headers: { 'content-type': 'application/json' } });
export const fail = (code: string, message: string, status: number) =>
  new Response(JSON.stringify({ success: false, code, message }), { status, headers: { 'content-type': 'application/json' } });

export const tokensFor = (tenantId: string, n: number) => ({
  user: { id: 'u1', name: 'Owner' },
  tenants: [
    { tenantId: T1, tenantName: 'Spice Route', tenantSlug: 'spice', staffId: 's1', displayName: 'Owner' },
    { tenantId: T2, tenantName: 'Zest', tenantSlug: 'zest', staffId: 's2', displayName: 'Owner' },
  ],
  tenantId,
  accessToken: `access-${tenantId}-${n}`,
  accessTokenExpiresIn: 900,
  refreshToken: `refresh-token-${String(n).padStart(16, '0')}`,
});

export interface Call {
  path: string;
  method: string;
  query: Record<string, string>;
  auth: string | null;
  body: unknown;
}

export type Responder = (call: Call) => Response | Promise<Response> | undefined;

/**
 * Stub fetch. `respond` answers what it knows; anything else falls through to
 * a server that knows the restaurants in `restaurants` (by token workspace),
 * refreshes into any workspace, and logs out.
 */
export function fakeApi(restaurants: InsightsRestaurant[], respond: Responder = () => undefined) {
  const calls: Call[] = [];
  let refreshes = 0;
  const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const headers = (init.headers ?? {}) as Record<string, string>;
    const call: Call = {
      path: u.pathname,
      method: init.method ?? 'GET',
      query: Object.fromEntries(u.searchParams.entries()),
      auth: headers.authorization ?? null,
      body: init.body ? JSON.parse(String(init.body)) : undefined,
    };
    calls.push(call);
    const own = await respond(call);
    if (own) return own;
    if (call.path === '/v1/insights/restaurants') return ok({ items: restaurants });
    if (call.path === '/v1/auth/refresh') {
      refreshes += 1;
      return ok(tokensFor((call.body as { tenantId: string }).tenantId, refreshes));
    }
    if (call.path === '/v1/auth/logout') return ok({ loggedOut: true });
    const m = /^\/v1\/insights\/restaurants\/([^/]+)\/analytics\/([a-z]+)$/.exec(call.path);
    if (m) {
      const r = restaurants.find((x) => x.id === decodeURIComponent(m[1]!));
      // As the server: a store outside the token's workspace does not exist.
      const tokenTenant = call.auth?.match(/^Bearer access-([^-]+(?:-[^-]+){4})-/)?.[1];
      if (!r || (tokenTenant && tokenTenant !== r.tenantId)) return fail('NOT_FOUND', 'Restaurant not found', 404);
      return ok(sectionAnswer(m[2] as Section, { id: r.id, name: r.name, uploadStatus: r.uploadStatus, lastUploadAt: r.lastUploadAt, dataFrom: r.dataFrom, dataTo: r.dataTo }));
    }
    return fail('NOT_FOUND', 'no', 404);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { calls, paths: () => calls.map((c) => c.path) };
}
