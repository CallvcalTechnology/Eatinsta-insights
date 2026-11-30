// AnalyticsPage, the one frame of every Insights page: its states live in one
// card, titled as the page, and the period comes from the URL, then the last
// one picked, then 7 days.

import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './utils';
import { fail, fakeApi, ok, R1, restaurantRow, sectionAnswer, T1 } from './insights-api';
import { AnalyticsPage, subtitleOf, upToLabel } from '@/components/frame/analytics-page';
import { tokenStore } from '@/lib/api/client';
import { readPeriod } from '@/lib/analytics/period';
import { InsightsProvider } from '@/lib/session';

const replace = vi.fn();
let search: URLSearchParams;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => '/items',
  useSearchParams: () => search,
}));

const SPICE = restaurantRow({ id: R1, tenantId: T1, name: 'Spice Route Kitchen' });

function renderPage() {
  return renderWithProviders(
    <InsightsProvider>
      <AnalyticsPage title="Items" section="items">
        {(answer) => <p data-testid="answer">{answer.restaurant.name} answered</p>}
      </AnalyticsPage>
    </InsightsProvider>,
  );
}

/** The one card the states live in: the SectionCard titled as the page. */
const card = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-section="Items"]');

beforeEach(() => {
  window.localStorage.clear();
  search = new URLSearchParams();
  replace.mockReset();
  tokenStore.save({ accessToken: `access-${T1}-0`, refreshToken: 'refresh-token-0000000000000000' }, T1);
});
afterEach(() => vi.unstubAllGlobals());

describe('AnalyticsPage', () => {
  it('AnalyticsPage shows loading, error, waiting-for-first-upload and the answer inside the same card', async () => {
    let release!: (r: Response) => void;
    let mode: 'hold' | 'error' | 'waiting' | 'answer' = 'hold';
    const api = fakeApi([SPICE], (c) => {
      if (!c.path.includes('/analytics/')) return undefined;
      if (mode === 'hold') return new Promise<Response>((r) => (release = r));
      if (mode === 'error') return fail('INTERNAL', 'The sales could not be read just now.', 500);
      if (mode === 'waiting') return ok(sectionAnswer('items', { dataFrom: null, dataTo: null, lastUploadAt: null }));
      return ok(sectionAnswer('items'));
    });
    const user = userEvent.setup();
    const { container } = renderPage();

    // Loading: in the card, titled as the page.
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(within(card(container)!).getByRole('heading', { level: 2, name: 'Items' })).toBeInTheDocument();
    expect(within(card(container)!).getByRole('status')).toHaveTextContent('Loading items…');
    await waitFor(() => expect(api.calls.some((c) => c.path.includes('/analytics/'))).toBe(true));

    // Error, with Retry, in the same card.
    mode = 'error';
    release(fail('INTERNAL', 'The sales could not be read just now.', 500));
    const alert = await within(card(container)!).findByRole('alert');
    expect(alert).toHaveTextContent('The sales could not be read just now.');

    // Retry; nothing uploaded yet: waiting, in the same card.
    mode = 'waiting';
    await user.click(within(card(container)!).getByRole('button', { name: 'Try again' }));
    expect(await within(card(container)!).findByText('Waiting for the first upload')).toBeInTheDocument();
    expect(within(card(container)!).getByText('Sales appear here a few minutes after the phone is online.')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-section]')).toHaveLength(1);

    // Another period, now with sales: the page's own content, the state card gone.
    mode = 'answer';
    await user.click(screen.getByRole('tab', { name: '30 days' }));
    expect(await screen.findByTestId('answer')).toHaveTextContent('Spice Route Kitchen answered');
    expect(card(container)).toBeNull();
    expect(api.calls.filter((c) => c.path.includes('/analytics/')).map((c) => c.query.period)).toEqual(['7d', '7d', '30d']);
  });

  it('the answer replaces the state card, under the store and how fresh its data is', async () => {
    fakeApi([SPICE]);
    const { container } = renderPage();
    expect(await screen.findByTestId('answer')).toHaveTextContent('Spice Route Kitchen answered');
    expect(card(container)).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Items' })).toBeInTheDocument();
    expect(screen.getByText(`Spice Route Kitchen · data up to ${upToLabel('2026-11-30T08:35:00.000Z')}`)).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Period' })).toBeInTheDocument();
  });

  it('the subtitle says when uploads are off, and shows a name as text', () => {
    const d = new Date('2026-11-30T08:35:00.000Z');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    expect(upToLabel('2026-11-30T08:35:00.000Z')).toBe(`${d.getDate()} Nov, ${hh}:${mm}`);
    expect(upToLabel(null)).toBeNull();
    expect(subtitleOf({ name: 'Zest', uploadStatus: 'STOPPED', lastUploadAt: null })).toBe('Zest · uploads are off on the phone');
    expect(subtitleOf({ name: 'Zest', uploadStatus: 'ON', lastUploadAt: '2026-11-30T08:35:00.000Z' })).toBe(
      `Zest · data up to ${d.getDate()} Nov, ${hh}:${mm}`,
    );
    expect(subtitleOf({ name: 'Spice ‮gnorw‬', uploadStatus: 'ON', lastUploadAt: null })).toBe('Spice [U+202E]gnorw[U+202C]');
  });
});

describe('the period', () => {
  it('the period comes from the URL, then storage, then 7 days', async () => {
    expect(readPeriod('30d', 'today')).toBe('30d');
    expect(readPeriod(null, 'today')).toBe('today');
    expect(readPeriod('bogus', 'today')).toBe('today');
    expect(readPeriod('bogus', 'x')).toBe('7d');
    expect(readPeriod(undefined, undefined)).toBe('7d');

    const periodAsked = (calls: { path: string; query: Record<string, string> }[]) =>
      calls.filter((c) => c.path.includes('/analytics/')).map((c) => c.query.period);

    // The URL wins over storage.
    search = new URLSearchParams('period=30d');
    window.localStorage.setItem('ein.period', 'today');
    let api = fakeApi([SPICE]);
    let view = renderPage();
    await waitFor(() => expect(periodAsked(api.calls)).toEqual(['30d']));
    expect(screen.getByRole('tab', { name: '30 days' })).toHaveAttribute('aria-selected', 'true');
    view.unmount();

    // No URL: storage.
    search = new URLSearchParams();
    api = fakeApi([SPICE]);
    view = renderPage();
    await waitFor(() => expect(periodAsked(api.calls)).toEqual(['today']));
    view.unmount();

    // Neither (or nonsense in both): 7 days.
    search = new URLSearchParams('period=1y');
    window.localStorage.setItem('ein.period', '90d');
    api = fakeApi([SPICE]);
    view = renderPage();
    await waitFor(() => expect(periodAsked(api.calls)).toEqual(['7d']));

    // Picking one writes both the URL and storage.
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: 'Today' }));
    expect(replace).toHaveBeenCalledWith('/items?period=today', { scroll: false });
    expect(window.localStorage.getItem('ein.period')).toBe('today');
  });
});
