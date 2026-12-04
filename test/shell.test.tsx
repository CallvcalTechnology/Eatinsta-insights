// The shell Insights wears, after it took the admin's Callvcal layout (G6).
//
// Two things are pinned here. The first is the layout the owner now sees: a
// 64px top bar with the page's title, the page's own controls in the strip
// PINNED UNDER it (not in the bar), a 272px rail of exactly seven sections
// with the store switcher at its foot, and the theme switch the admin has.
//
// The second is the boundary. The admin's top bar also carries a ⌘K palette, a
// bell showing what other PLATFORM ADMINS did, and a menu into our own
// settings. None of that may reach an owner's site, so this file proves the
// shell does not render it and that no source file here can reach for it.

import * as React from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './utils';
import { fakeApi, ok, R1, restaurantRow, sectionAnswer, T1 } from './insights-api';
import AppLayout from '@/app/(app)/layout';
import { AnalyticsPage } from '@/components/frame/analytics-page';
import { NAV, SHELL_HEADER_HEIGHT, SIDEBAR_WIDTH } from '@/components/shell/sidebar';
import { tokenStore } from '@/lib/api/client';

let search: URLSearchParams;
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/items',
  useSearchParams: () => search,
}));

const SPICE = restaurantRow({ id: R1, tenantId: T1, name: 'Spice Route Kitchen' });

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.className = '';
  search = new URLSearchParams();
  tokenStore.save({ accessToken: `access-${T1}-0`, refreshToken: 'refresh-token-0000000000000000' }, T1);
});
afterEach(() => vi.unstubAllGlobals());

/** The whole shell, as the owner meets it: the rail, the top bar, a page inside. */
async function renderShell() {
  fakeApi([SPICE], (c) => (c.path.includes('/analytics/') ? ok(sectionAnswer('items')) : undefined));
  const rendered = renderWithProviders(
    <AppLayout>
      <AnalyticsPage title="Items" section="items">
        {() => <p data-testid="answer">answered</p>}
      </AnalyticsPage>
    </AppLayout>,
  );
  await screen.findByTestId('answer');
  return rendered;
}

/** Every source file under `src`, with its comment lines dropped: a comment that
 *  says WHY an admin-only thing was left out is the point, not a leftover. */
function sources(dir = path.resolve(__dirname, '..', 'src')): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return sources(full);
    return /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
}
const code = (file: string) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .filter((l) => !/^\s*(\/\/|\/?\*)/.test(l))
    .join('\n');

describe('the top bar and the strip under it', () => {
  it('is the admin 64px bar with the page title, and the period picker is under it, not in it', async () => {
    const { container } = await renderShell();

    const header = container.querySelector('header')!;
    expect(SHELL_HEADER_HEIGHT).toBe(64);
    expect(header.style.height).toBe(`${SHELL_HEADER_HEIGHT}px`);
    expect(within(header).getByRole('heading', { level: 1 })).toHaveTextContent('Items');

    // The admin moved a page's controls out of the top bar into the strip below it.
    const picker = screen.getByRole('tablist', { name: 'Period' });
    expect(header.contains(picker)).toBe(false);
    expect(header.nextElementSibling!.contains(picker)).toBe(true);
  });

  it('offers the theme switch, paints .dark on <html> and remembers it as an ein. key', async () => {
    const user = userEvent.setup();
    await renderShell();

    await user.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(true));
    expect(window.localStorage.getItem('ein.theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(false));
  });

  it('carries none of the admin top bar: no ⌘K search, no notifications, no admin menu', async () => {
    const { container } = await renderShell();
    const header = container.querySelector('header')!;

    for (const name of [/search/i, /notification/i, /your account/i, /admin/i]) {
      expect(within(header).queryByRole('button', { name })).toBeNull();
    }
    expect(within(header).queryByText('⌘K')).toBeNull();
    // The whole page, not only the bar: no route of ours leads into our own tools.
    expect(container.querySelector('a[href^="/admin"], a[href="/settings"], a[href="/account"]')).toBeNull();
  });
});

describe('the rail', () => {
  it('is the admin 272px rail listing exactly the seven sections, with the store at its foot', async () => {
    const { container } = await renderShell();
    const rail = container.querySelector('aside')!;
    expect(SIDEBAR_WIDTH).toBe(272);
    expect(rail.style.width).toBe(`${SIDEBAR_WIDTH}px`);

    const nav = within(rail).getByRole('navigation', { name: 'Main' });
    expect(within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(NAV.map((n) => n.href));
    // The page we are on is the lit row, in the a11y tree and not only by its fill.
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent('Items');
    // The foot is the store switcher (M2a-R32): the store, and Sign out, are there
    // and not in the top bar.
    const foot = rail.lastElementChild!;
    expect(within(foot as HTMLElement).getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(within(foot as HTMLElement).getByText('Spice Route Kitchen')).toBeInTheDocument();
  });
});

describe('the boundary, in the source', () => {
  it('no file reaches for the admin platform API, its actions, its activity or its nav', () => {
    const forbidden = /platformApi|auditLogs|openPalette|@\/components\/admin\b|@\/lib\/admin-actions|@\/lib\/nav\b|AdminCapability|PlatformMe/;
    const found = sources()
      .filter((file) => forbidden.test(code(file)))
      .map((file) => path.relative(path.resolve(__dirname, '..'), file));
    expect(found).toEqual([]);
  });
});

describe('the console rail’s mark', () => {
  it('is the EatInsta POS IQ icon, as on the public pages and the sign-in card', async () => {
    await renderShell();
    const home = screen.getByRole('link', { name: 'Eatinsta Insights' });
    expect(home.querySelector('img[src="/brand/eatinsta-pos-iq.png"]')).not.toBeNull();
  });
});
