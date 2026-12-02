// Google is the only way in (EATINSTA_O2_GOOGLE_ONLY_PLAN, G3; O2-R1), sign-in
// only (M2a-R30): no one-time code, no email, no password, no sign-up. A Google
// account with no Eatinsta account is told to verify in the app and nothing is
// created (O2-R7). Behind sign-in, the gate.

import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from './utils';

// The Google button renders only with a client ID, which Next inlines at build
// time; here it has to exist before the module is first read.
const gis = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
  return { callback: null as null | ((r: { credential?: string }) => void) };
});

import AppLayout from '@/app/(app)/layout';
import { AuthScreen } from '@/components/auth/auth-screen';
import { GOOGLE_SIGN_IN_FAILED } from '@/components/auth/google-button';
import { tokenStore } from '@/lib/api/client';

const replace = vi.fn();
let search: URLSearchParams;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => '/overview',
  useSearchParams: () => search,
}));

const T1 = '0193a000-0000-7000-8000-000000000001';
const ONE = [{ tenantId: T1, tenantName: 'Spice Route', tenantSlug: 'spice', staffId: 's1', displayName: 'Owner' }];
const tokens = (over: Record<string, unknown> = {}) => ({
  user: { id: 'u1', name: 'Owner' },
  tenants: ONE,
  tenantId: T1,
  accessToken: 'access-1',
  accessTokenExpiresIn: 900,
  refreshToken: 'refresh-token-0000000000000001',
  ...over,
});

const ok = (data: unknown, status = 200) =>
  new Response(JSON.stringify({ success: true, data }), { status, headers: { 'content-type': 'application/json' } });
const fail = (code: string, message: string, status: number) =>
  new Response(JSON.stringify({ success: false, code, message }), { status, headers: { 'content-type': 'application/json' } });

let calls: { path: string; body: Record<string, unknown> }[];
let answers: Record<string, () => Response>;

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  search = new URLSearchParams();
  calls = [];
  answers = {};
  gis.callback = null;
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init: RequestInit = {}) => {
      const path = new URL(url).pathname;
      calls.push({ path, body: init.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {} });
      const answer = answers[path];
      return Promise.resolve(answer ? answer() : ok({}));
    }),
  );
  window.google = {
    accounts: {
      id: {
        initialize: (config) => {
          gis.callback = config.callback;
        },
        renderButton: () => {},
      },
    },
  };
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete window.google;
});

const paths = () => calls.map((c) => c.path);

describe('sign-in', () => {
  it('offers Google and nothing else: no code, no email, no password, no sign-up', async () => {
    render(<AuthScreen />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Eatinsta Insights');
    expect(screen.getByText('Sign in with the Google account you verified in the Eatinsta app')).toBeInTheDocument();
    // The one way in is live.
    await waitFor(() => expect(gis.callback).not.toBeNull());

    // No one-time code anywhere: no number field, no boxes, no SMS note.
    expect(screen.queryByLabelText('Mobile number')).toBeNull();
    expect(screen.queryByRole('group', { name: 'One-time code' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Send OTP' })).toBeNull();
    // No email or password panel, no method tabs, no sign-up anywhere.
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByLabelText(/email/i)).toBeNull();
    expect(screen.queryByLabelText(/password/i)).toBeNull();
    expect(document.querySelector('a[href*="signup"]')).toBeNull();
    // Google is the only method, so there is nothing to continue "or" with.
    expect(screen.queryByText('or continue with')).toBeNull();
    expect(document.body.textContent).not.toMatch(/one-time|\bOTP\b|\bSMS\b|mobile number|password/i);
  });

  it('a Google account with no Eatinsta account is told so, with nothing created (O2-R7)', async () => {
    render(<AuthScreen />);
    await waitFor(() => expect(gis.callback).not.toBeNull());

    // 404 NO_ACCOUNT (B4). The server creates nothing because signInOnly is
    // sent; the page says so plainly.
    answers['/v1/auth/google'] = () => fail('NO_ACCOUNT', 'Not found', 404);
    await act(async () => gis.callback!({ credential: 'g'.repeat(120) }));

    expect(
      await screen.findByText('No Eatinsta account for this Google account. Verify in the Eatinsta app first.'),
    ).toBeInTheDocument();
    expect(calls).toEqual([{ path: '/v1/auth/google', body: { idToken: 'g'.repeat(120), signInOnly: true } }]);
    expect(replace).not.toHaveBeenCalled();
    expect(tokenStore.access).toBeNull();
    expect(Object.keys(window.localStorage).filter((k) => k.startsWith('ein.'))).toEqual([]);
  });

  it('an existing Google account signs in and lands on the sanitised next path', async () => {
    search = new URLSearchParams('next=/items?period=30d');
    render(<AuthScreen />);
    await waitFor(() => expect(gis.callback).not.toBeNull());

    answers['/v1/auth/google'] = () => ok(tokens({ accessToken: 'access-google' }));
    await act(async () => gis.callback!({ credential: 'h'.repeat(120) }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/items?period=30d'));
    expect(calls).toEqual([{ path: '/v1/auth/google', body: { idToken: 'h'.repeat(120), signInOnly: true } }]);
    expect(tokenStore.access).toBe('access-google');
    expect(tokenStore.tenantId).toBe(T1);
    expect(paths().some((p) => p.includes('/signup'))).toBe(false);
  });

  // The button showed `err.message`, which for a 5xx is the SERVER's sentence
  // (the websites' security review, finding 8).
  it("a Google exchange that crashes the server says our own sentence, not the server's", async () => {
    render(<AuthScreen />);
    answers['/v1/auth/google'] = () => fail('INTERNAL', 'TypeError: cannot read sub of undefined at verifyIdToken', 500);
    await waitFor(() => expect(gis.callback).not.toBeNull());
    await act(async () => gis.callback!({ credential: 'g'.repeat(120) }));

    expect(await screen.findByText(GOOGLE_SIGN_IN_FAILED)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('TypeError');
    expect(tokenStore.access).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });
});

describe('the gate', () => {
  it('a visitor with no session is sent to sign in, with the page as next', async () => {
    renderWithProviders(
      <AppLayout>
        <p>page body</p>
      </AppLayout>,
    );
    await waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringMatching(/^\/login\?next=/)));
    expect(screen.queryByText('page body')).toBeNull();
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(paths()).toEqual([]);
  });
});
