// Sign-in only (M2a-R30): a mobile code and Google, no email, no password, no
// sign-up; a number or a Google account with no Eatinsta account is told to
// verify in the app, and nothing is ever created. Behind sign-in, the gate.

import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './utils';

// The Google button renders only with a client ID, which Next inlines at build
// time; here it has to exist before the module is first read.
const gis = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
  return { callback: null as null | ((r: { credential?: string }) => void) };
});

import AppLayout from '@/app/(app)/layout';
import { AuthScreen } from '@/components/auth/auth-screen';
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
  it('sign-in offers a mobile code and Google, and no email, password or sign-up', async () => {
    render(<AuthScreen />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Eatinsta Insights');
    expect(
      screen.getByText('Sign in with the number or Google account you verified in the Eatinsta app'),
    ).toBeInTheDocument();
    // The mobile code first…
    expect(screen.getByLabelText('Mobile number')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send OTP' })).toBeInTheDocument();
    // …then Google.
    expect(screen.getByText('or continue with')).toBeInTheDocument();
    await waitFor(() => expect(gis.callback).not.toBeNull());

    // No email or password panel, no method tabs, no sign-up anywhere.
    expect(screen.queryByRole('tab', { name: /email/i })).toBeNull();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByLabelText(/email/i)).toBeNull();
    expect(screen.queryByLabelText(/password/i)).toBeNull();
    expect(document.querySelector('a[href="/signup"]')).toBeNull();
    expect(document.querySelector('a[href*="signup"]')).toBeNull();
    expect(screen.queryByText(/sign up|create an account|creates your account/i)).toBeNull();
    expect(document.body.textContent).not.toMatch(/restaurant/i);
  });

  it('a number with no account is told so, and sign-up is never called', async () => {
    const user = userEvent.setup();
    render(<AuthScreen />);
    expect(screen.getByText('A 6-digit code arrives by SMS.')).toBeInTheDocument();

    answers['/v1/auth/otp/start'] = () =>
      ok({ challengeId: '3f1a6b8e-0000-4000-8000-000000000001', phoneMasked: '•••• 10', expiresInSeconds: 300, resendInSeconds: 30 });
    await user.type(screen.getByLabelText('Mobile number'), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Send OTP' }));
    await waitFor(() => expect(screen.getByRole('group', { name: 'One-time code' })).toBeInTheDocument());
    expect(calls[0]!.body).toEqual({ phone: '9876543210', region: 'IN' });

    answers['/v1/auth/otp/verify'] = () =>
      ok({ isNewUser: true, phone: '+919876543210', signupToken: 'signup-token-abc', needs: ['name'] });
    await user.click(screen.getAllByRole('textbox')[0]!);
    await user.paste('428913');

    expect(
      await screen.findByText('No Eatinsta account for this number. Verify your number in the Eatinsta app first.'),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Full name')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Create account' })).toBeNull();
    expect(paths()).toEqual(['/v1/auth/otp/start', '/v1/auth/otp/verify']);
    expect(paths().some((p) => p.includes('/signup'))).toBe(false);
    expect(replace).not.toHaveBeenCalled();
    expect(Object.keys(window.localStorage).filter((k) => k.startsWith('ein.'))).toEqual([]);
  });

  it('a number with an account signs in and lands on the sanitised next path', async () => {
    search = new URLSearchParams('next=/items?period=30d');
    const user = userEvent.setup();
    render(<AuthScreen />);

    answers['/v1/auth/otp/start'] = () =>
      ok({ challengeId: '3f1a6b8e-0000-4000-8000-000000000002', phoneMasked: '•••• 10', expiresInSeconds: 300, resendInSeconds: 30 });
    await user.type(screen.getByLabelText('Mobile number'), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Send OTP' }));
    await waitFor(() => expect(screen.getByRole('group', { name: 'One-time code' })).toBeInTheDocument());

    answers['/v1/auth/otp/verify'] = () => ok(tokens({ accessToken: 'access-otp' }));
    await user.click(screen.getAllByRole('textbox')[0]!);
    await user.paste('428913');

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/items?period=30d'));
    expect(tokenStore.access).toBe('access-otp');
    expect(tokenStore.tenantId).toBe(T1);
  });

  it('Google sign-in sends signInOnly, and NO_ACCOUNT is told plainly with nothing created', async () => {
    render(<AuthScreen />);
    await waitFor(() => expect(gis.callback).not.toBeNull());

    // A Google account with no Eatinsta account: 404 NO_ACCOUNT (B4). The server
    // creates nothing because signInOnly is sent; the page says so plainly.
    answers['/v1/auth/google'] = () => fail('NO_ACCOUNT', 'Not found', 404);
    await act(async () => gis.callback!({ credential: 'g'.repeat(120) }));

    expect(
      await screen.findByText('No Eatinsta account for this Google account. Verify in the Eatinsta app first.'),
    ).toBeInTheDocument();
    expect(calls).toEqual([{ path: '/v1/auth/google', body: { idToken: 'g'.repeat(120), signInOnly: true } }]);
    expect(replace).not.toHaveBeenCalled();
    expect(tokenStore.access).toBeNull();

    // An existing Google account signs in, and still sends signInOnly.
    answers['/v1/auth/google'] = () => ok(tokens({ accessToken: 'access-google' }));
    await act(async () => gis.callback!({ credential: 'h'.repeat(120) }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/overview'));
    expect(calls[1]).toEqual({ path: '/v1/auth/google', body: { idToken: 'h'.repeat(120), signInOnly: true } });
    expect(tokenStore.access).toBe('access-google');
    expect(paths().some((p) => p.includes('/signup'))).toBe(false);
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
