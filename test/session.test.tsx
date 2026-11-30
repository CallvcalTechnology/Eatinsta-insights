// The session and the store picker (M2a-R32, Review Focus 3): only the stores
// the API lists can be picked or read; a store in another workspace is read
// only after the token has been moved into that workspace; sign-out forgets
// everything.

import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './utils';
import { fakeApi, fail, R1, R2, R_OTHER, restaurantRow, T1, T2 } from './insights-api';
import AppLayout from '@/app/(app)/layout';
import OverviewPage from '@/app/(app)/overview/page';
import { tokenStore } from '@/lib/api/client';

const replace = vi.fn();
let search: URLSearchParams;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => '/overview',
  useSearchParams: () => search,
}));

const SPICE = restaurantRow({ id: R1, tenantId: T1, tenantName: 'Spice Route', name: 'Spice Route Kitchen' });
const ZEST = restaurantRow({ id: R2, tenantId: T2, tenantName: 'Zest', name: 'Zest Cafe' });

function signedIn(tenantId = T1) {
  tokenStore.save({ accessToken: `access-${tenantId}-0`, refreshToken: 'refresh-token-0000000000000000' }, tenantId);
}

function renderOverview() {
  return renderWithProviders(
    <AppLayout>
      <OverviewPage />
    </AppLayout>,
  );
}

const sectionCalls = <C extends { path: string }>(calls: C[]) => calls.filter((c) => c.path.includes('/analytics/'));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  search = new URLSearchParams();
  replace.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

describe('the store picker', () => {
  it("an account with several workspaces is given a token for the picked restaurant's workspace", async () => {
    // Signed in to the first workspace; the store picked last time is in the second.
    signedIn(T1);
    window.localStorage.setItem('ein.restaurantId', R2);
    const api = fakeApi([SPICE, ZEST]);
    renderOverview();

    await waitFor(() => expect(sectionCalls(api.calls)).toHaveLength(1));
    expect(within(await screen.findByRole('button', { name: 'Switch store' })).getByText('Zest Cafe')).toBeInTheDocument();

    const refresh = api.calls.find((c) => c.path === '/v1/auth/refresh')!;
    expect(refresh.body).toEqual({ refreshToken: 'refresh-token-0000000000000000', tenantId: T2 });
    const section = sectionCalls(api.calls)[0]!;
    expect(section.path).toBe(`/v1/insights/restaurants/${R2}/analytics/overview`);
    // The section went out with the second workspace's token, after the refresh.
    expect(section.auth).toBe(`Bearer access-${T2}-1`);
    expect(api.calls.indexOf(refresh)).toBeLessThan(api.calls.indexOf(section));
    expect(tokenStore.tenantId).toBe(T2);
    // Never once with the first workspace's token.
    expect(sectionCalls(api.calls).every((c) => c.auth !== `Bearer access-${T1}-0`)).toBe(true);
  });

  it('the switcher lists only the restaurants the API returns, and picking one in another workspace refreshes the token first', async () => {
    signedIn(T1);
    const api = fakeApi([SPICE, ZEST]);
    const user = userEvent.setup();
    renderOverview();

    // The first listed store, in the token's own workspace: no refresh.
    await waitFor(() => expect(sectionCalls(api.calls)).toHaveLength(1));
    expect(sectionCalls(api.calls)[0]!.path).toBe(`/v1/insights/restaurants/${R1}/analytics/overview`);
    expect(api.paths()).not.toContain('/v1/auth/refresh');

    // The footer card: two stores, so its second line is the count.
    const trigger = await screen.findByRole('button', { name: 'Switch store' });
    expect(within(trigger).getByText('Spice Route Kitchen')).toBeInTheDocument();
    expect(within(trigger).getByText('2 stores')).toBeInTheDocument();

    await user.click(trigger);
    const items = await screen.findAllByRole('menuitemradio');
    // Exactly the API's stores, in its order (the initials disc is aria-hidden).
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAccessibleName('Spice Route Kitchen');
    expect(items[1]).toHaveAccessibleName('Zest Cafe');
    expect(items[0]).toHaveAttribute('aria-checked', 'true');

    const before = api.calls.length;
    await user.click(screen.getByRole('menuitemradio', { name: /Zest Cafe/ }));

    await waitFor(() => expect(sectionCalls(api.calls)).toHaveLength(2));
    const after = api.calls.slice(before);
    const refreshAt = after.findIndex((c) => c.path === '/v1/auth/refresh');
    const sectionAt = after.findIndex((c) => c.path === `/v1/insights/restaurants/${R2}/analytics/overview`);
    expect(refreshAt).toBeGreaterThanOrEqual(0);
    expect(after[refreshAt]!.body).toEqual({ refreshToken: 'refresh-token-0000000000000000', tenantId: T2 });
    expect(sectionAt).toBeGreaterThan(refreshAt);
    expect(after[sectionAt]!.auth).toBe(`Bearer access-${T2}-1`);
    // One refresh, however many parts of the page wanted the move.
    expect(after.filter((c) => c.path === '/v1/auth/refresh')).toHaveLength(1);
    expect(window.localStorage.getItem('ein.restaurantId')).toBe(R2);
    await waitFor(() => expect(within(screen.getByRole('button', { name: 'Switch store' })).getByText('Zest Cafe')).toBeInTheDocument());
  });

  it('a restaurant the API does not list cannot be opened by URL', async () => {
    signedIn(T1);
    search = new URLSearchParams(`restaurant=${R_OTHER}`);
    window.localStorage.setItem('ein.restaurantId', R_OTHER);
    const api = fakeApi([SPICE]);
    renderOverview();

    await waitFor(() => expect(sectionCalls(api.calls)).toHaveLength(1));
    expect(sectionCalls(api.calls)[0]!.path).toBe(`/v1/insights/restaurants/${R1}/analytics/overview`);
    expect(api.calls.some((c) => c.path.includes(R_OTHER))).toBe(false);
    expect(api.paths()).not.toContain('/v1/auth/refresh');
    expect(await screen.findByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    // One store: the switcher's second line is its workspace.
    expect(screen.getByText('Spice Route')).toBeInTheDocument();
  });

  it('a listed restaurant can be linked by URL', async () => {
    signedIn(T1);
    search = new URLSearchParams(`restaurant=${R2}`);
    const api = fakeApi([SPICE, ZEST]);
    renderOverview();
    await waitFor(() => expect(sectionCalls(api.calls)).toHaveLength(1));
    expect(sectionCalls(api.calls)[0]!.path).toBe(`/v1/insights/restaurants/${R2}/analytics/overview`);
  });

  it('with no restaurant the page says how to link one', async () => {
    signedIn(T1);
    const api = fakeApi([]);
    renderOverview();

    expect(await screen.findByText('No store is linked to this account yet')).toBeInTheDocument();
    expect(
      screen.getByText(
        "In the Eatinsta app, verify your number with this account (Account › Eatinsta activation). Your store's sales appear here after the phone is online.",
      ),
    ).toBeInTheDocument();
    expect(sectionCalls(api.calls)).toHaveLength(0);
    // The shell is still there, with a way out.
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('a store whose workspace cannot be opened says so and offers a retry', async () => {
    signedIn(T1);
    const api = fakeApi([ZEST], (c) => (c.path === '/v1/auth/refresh' ? fail('TOKEN_INVALID', 'Session expired', 401) : undefined));
    renderOverview();
    expect(await screen.findByText('Could not open this store. Please try again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(sectionCalls(api.calls)).toHaveLength(0);
  });
});

describe('the shell', () => {
  it('the sidebar lists the seven pages in order', async () => {
    signedIn(T1);
    fakeApi([SPICE]);
    renderOverview();
    const nav = await screen.findByRole('navigation', { name: 'Main' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => [l.textContent, l.getAttribute('href')])).toEqual([
      ['Overview', '/overview'],
      ['Items', '/items'],
      ['Payments', '/payments'],
      ['Orders', '/orders'],
      ['Staff', '/staff'],
      ['Discounts & voids', '/adjustments'],
      ['Tax', '/tax'],
    ]);
    expect(within(nav).getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
  });

  it('sign-out from the footer card calls logout, forgets every ein.* key and goes to sign in', async () => {
    signedIn(T1);
    window.localStorage.setItem('ein.period', '30d');
    const api = fakeApi([SPICE]);
    const user = userEvent.setup();
    renderOverview();
    await waitFor(() => expect(sectionCalls(api.calls)).toHaveLength(1));
    expect(window.localStorage.getItem('ein.restaurantId')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(api.paths()).toContain('/v1/auth/logout');
    expect(Object.keys(window.localStorage).filter((k) => k.startsWith('ein.'))).toEqual([]);
  });
});
