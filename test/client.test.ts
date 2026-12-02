// Insights' HTTP client: where tokens live (localStorage, ein.*), how a refresh
// keeps the workspace, how sign-out forgets everything, where a hostile ?next=
// lands, which sign-in calls exist, and the response headers.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ensureTenant, safeNextPath, signOut, startSession, tokenStore } from '@/lib/api/client';
import { authApi } from '@/lib/api/endpoints';
import type { SessionTokens } from '@/lib/api/types';
import { PERMISSIONS_POLICY, STRICT_TRANSPORT_SECURITY, contentSecurityPolicy, securityHeaders } from '@/lib/security-headers';
import nextConfig from '../next.config';

const T1 = '0193a000-0000-7000-8000-000000000001';
const T2 = '0193a000-0000-7000-8000-000000000002';

const ok = (data: unknown, status = 200) =>
  new Response(JSON.stringify({ success: true, data }), { status, headers: { 'content-type': 'application/json' } });
const fail = (code: string, message: string, status: number) =>
  new Response(JSON.stringify({ success: false, code, message }), { status, headers: { 'content-type': 'application/json' } });

const TENANTS = [
  { tenantId: T1, tenantName: 'Spice Route', tenantSlug: 'spice', staffId: 's1', displayName: 'Owner' },
  { tenantId: T2, tenantName: 'Zest', tenantSlug: 'zest', staffId: 's2', displayName: 'Owner' },
];

const session = (over: Partial<SessionTokens>): SessionTokens => ({
  user: { id: 'u1', name: 'Owner' },
  tenants: TENANTS,
  tenantId: T1,
  accessToken: 'access-t1',
  accessTokenExpiresIn: 900,
  refreshToken: 'refresh-token-0000000000000001',
  ...over,
});

interface Call {
  path: string;
  method: string;
  auth: string | null;
  body: unknown;
}
let calls: Call[];

function stubFetch(answer: (path: string, n: number, body: unknown) => Response | Promise<Response>) {
  calls = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const path = new URL(url).pathname;
      const headers = (init.headers ?? {}) as Record<string, string>;
      const body = init.body ? JSON.parse(String(init.body)) : undefined;
      calls.push({ path, method: init.method ?? 'GET', auth: headers.authorization ?? null, body });
      return answer(path, calls.filter((c) => c.path === path).length, body);
    }),
  );
}

const einKeys = () => Object.keys(window.localStorage).filter((k) => k.startsWith('ein.'));

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
});
afterEach(() => vi.unstubAllGlobals());

describe('the token store', () => {
  it('tokens are kept in localStorage under ein.*, and a refresh sends the stored tenantId', async () => {
    tokenStore.save({ accessToken: 'access-stale', refreshToken: 'refresh-token-0000000000000003' }, T2);
    expect(window.localStorage.getItem('ein.accessToken')).toBe('access-stale');
    expect(window.localStorage.getItem('ein.refreshToken')).toBe('refresh-token-0000000000000003');
    expect(window.localStorage.getItem('ein.tenantId')).toBe(T2);
    // Nowhere else: not sessionStorage, and no key outside ein.*.
    expect(window.sessionStorage.length).toBe(0);
    expect(Object.keys(window.localStorage).every((k) => k.startsWith('ein.'))).toBe(true);

    stubFetch((path, n) => {
      if (path === '/v1/insights/restaurants') return n === 1 ? fail('TOKEN_INVALID', 'Token expired', 401) : ok({ items: [] });
      if (path === '/v1/auth/refresh')
        return ok(session({ tenantId: T2, accessToken: 'access-fresh', refreshToken: 'refresh-token-0000000000000004' }));
      return fail('NOT_FOUND', 'no', 404);
    });

    await expect(api.get('/v1/insights/restaurants')).resolves.toEqual({ items: [] });

    const refresh = calls.find((c) => c.path === '/v1/auth/refresh')!;
    // The stored workspace goes with the refresh, so the server does not answer
    // "pick a workspace" (accessToken: null) and sign the owner out.
    expect(refresh.body).toEqual({ refreshToken: 'refresh-token-0000000000000003', tenantId: T2 });
    expect(refresh.auth).toBeNull();
    expect(calls.map((c) => c.path)).toEqual(['/v1/insights/restaurants', '/v1/auth/refresh', '/v1/insights/restaurants']);
    expect(calls[2]!.auth).toBe('Bearer access-fresh');
    expect(tokenStore.tenantId).toBe(T2);
    expect(tokenStore.refresh).toBe('refresh-token-0000000000000004');
  });

  it('a sign-in with several workspaces picks the first before anything else', async () => {
    stubFetch((path) =>
      path === '/v1/auth/refresh'
        ? ok(session({ accessToken: 'access-t1-picked', refreshToken: 'refresh-token-0000000000000002' }))
        : fail('NOT_FOUND', 'no', 404),
    );
    await startSession(session({ tenantId: null, accessToken: null }));
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ path: '/v1/auth/refresh', method: 'POST', auth: null });
    expect(calls[0]!.body).toEqual({ refreshToken: 'refresh-token-0000000000000001', tenantId: T1 });
    expect(tokenStore.access).toBe('access-t1-picked');
    expect(tokenStore.tenantId).toBe(T1);
  });

  it('an account with no workspace cannot start a session, and nothing is stored', async () => {
    stubFetch(() => ok({}));
    await expect(startSession(session({ tenants: [], tenantId: null, accessToken: null }))).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(calls).toHaveLength(0);
    expect(einKeys()).toEqual([]);
  });

  it('moving to another workspace refreshes once, even when asked twice at once', async () => {
    tokenStore.save({ accessToken: 'access-t1', refreshToken: 'refresh-token-0000000000000005' }, T1);
    stubFetch((path, _n, body) => {
      if (path !== '/v1/auth/refresh') return fail('NOT_FOUND', 'no', 404);
      const tenantId = (body as { tenantId: string }).tenantId;
      return ok(session({ tenantId, accessToken: `access-${tenantId}`, refreshToken: 'refresh-token-0000000000000006' }));
    });

    // Two callers at once must not spend the same rotating refresh token twice.
    const [a, b] = await Promise.all([ensureTenant(T2), ensureTenant(T2)]);
    expect([a, b]).toEqual([true, true]);
    expect(calls.filter((c) => c.path === '/v1/auth/refresh')).toHaveLength(1);
    expect(calls[0]!.body).toEqual({ refreshToken: 'refresh-token-0000000000000005', tenantId: T2 });
    expect(tokenStore.tenantId).toBe(T2);
    expect(tokenStore.access).toBe(`access-${T2}`);

    // Already there: nothing is asked.
    await expect(ensureTenant(T2)).resolves.toBe(true);
    expect(calls).toHaveLength(1);
  });
});

describe('signing out', () => {
  const fill = () => {
    tokenStore.save({ accessToken: 'access-1', refreshToken: 'refresh-1' }, T1);
    window.localStorage.setItem('ein.restaurantId', 'r1');
    window.localStorage.setItem('ein.period', '30d');
    window.localStorage.setItem('ein.sidebarCollapsed', '1');
    window.localStorage.setItem('someone-else', 'kept');
  };

  it('sign-out calls logout and removes every ein.* key, also when logout fails', async () => {
    fill();
    stubFetch(() => ok({ loggedOut: true }));
    await signOut();
    expect(calls.map((c) => c.path)).toEqual(['/v1/auth/logout']);
    expect(calls[0]).toMatchObject({ method: 'POST', auth: 'Bearer access-1' });
    expect(einKeys()).toEqual([]);
    expect(window.localStorage.getItem('someone-else')).toBe('kept');

    // The server refuses.
    fill();
    stubFetch(() => fail('INTERNAL', 'Database is down', 500));
    await signOut();
    expect(calls.map((c) => c.path)).toEqual(['/v1/auth/logout']);
    expect(einKeys()).toEqual([]);

    // The server cannot be reached at all.
    fill();
    calls = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        calls.push({ path: '/v1/auth/logout', method: 'POST', auth: null, body: undefined });
        throw new TypeError('Failed to fetch');
      }),
    );
    await signOut();
    expect(calls).toHaveLength(1);
    expect(einKeys()).toEqual([]);
    expect(window.localStorage.getItem('someone-else')).toBe('kept');
  });
});

describe('where a sign-in lands', () => {
  it('a next path that is not ours falls back to /overview', () => {
    for (const bad of ['https://evil.test', '//evil.test', '/\\evil.test', '/\t/evil.test', '/\n/evil.test', 'javascript:alert(1)', '', null, undefined]) {
      expect(safeNextPath(bad)).toBe('/overview');
    }
    expect(safeNextPath('/items?period=30d')).toBe('/items?period=30d');
  });
});

describe('sign-in calls', () => {
  it('authApi has Google and sign-out, and no other way in (O2-R1)', () => {
    expect(Object.keys(authApi).sort()).toEqual(['google', 'logout']);
    for (const gone of ['otpStart', 'otpVerify', 'signup', 'phoneSignup', 'login']) {
      expect(gone in authApi).toBe(false);
    }
  });
});

describe('response headers', () => {
  const directive = (csp: string, name: string) =>
    csp.split('; ').find((d) => d.startsWith(`${name} `))?.slice(name.length + 1).split(' ');

  it('the security headers are those of the admin', async () => {
    // The admin's policy (eatinsta-pos-admin 8e87bcb, test/security-headers.test.ts), unchanged.
    const h = Object.fromEntries(securityHeaders({ apiBase: 'http://localhost:4210' }).map((x) => [x.key, x.value]));
    expect(h['X-Frame-Options']).toBe('DENY');
    expect(h['Referrer-Policy']).toBe('no-referrer');
    expect(h['X-Content-Type-Options']).toBe('nosniff');
    const csp = h['Content-Security-Policy']!;
    expect(directive(csp, 'frame-ancestors')).toEqual(["'none'"]);
    expect(directive(csp, 'default-src')).toEqual(["'self'"]);
    expect(directive(csp, 'connect-src')).toEqual(["'self'", 'http://localhost:4210']);
    expect(directive(csp, 'object-src')).toEqual(["'none'"]);
    expect(directive(csp, 'frame-src')).toEqual(["'none'"]);
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toContain('google');

    const google = contentSecurityPolicy({ apiBase: 'http://localhost:4210', googleClientId: 'x.apps.googleusercontent.com' });
    expect(directive(google, 'script-src')).toContain('https://accounts.google.com/gsi/client');
    expect(directive(google, 'frame-src')).toEqual(['https://accounts.google.com/gsi/']);

    // And next.config.ts sends them on every path, with no X-Powered-By.
    expect(nextConfig.poweredByHeader).toBe(false);
    const routes = await nextConfig.headers!();
    expect(routes).toHaveLength(1);
    expect(routes[0]!.source).toBe('/:path*');
    const sent = Object.fromEntries(routes[0]!.headers.map((x) => [x.key, x.value]));
    expect(Object.keys(sent).sort()).toEqual(
      [
        'Content-Security-Policy',
        'Permissions-Policy',
        'Referrer-Policy',
        'Strict-Transport-Security',
        'X-Content-Type-Options',
        'X-Frame-Options',
      ].sort(),
    );
    expect(sent['X-Frame-Options']).toBe('DENY');
    // HSTS and the Permissions-Policy are the admin's too, byte for byte
    // (test/security-headers.test.ts, a copy of the admin's, pins their values).
    expect(sent['Strict-Transport-Security']).toBe(STRICT_TRANSPORT_SECURITY);
    expect(sent['Permissions-Policy']).toBe(PERMISSIONS_POLICY);
    expect(directive(sent['Content-Security-Policy']!, 'frame-ancestors')).toEqual(["'none'"]);
  });
});
