// Motion that explains (EATINSTA_BUSINESS_SITE_DESIGN §8): a drawing animates once, when it is
// seen, and only where the browser can tell it is seen and the reader has not asked for less
// motion. Everywhere else the finished drawing is simply there.
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OfflineDiagram } from '@/components/site/drawings/offline-diagram';
import { SalesPreview } from '@/components/site/drawings/sales-preview';
import { PlayWhenVisible } from '@/components/site/play-when-visible';

class FakeObserver {
  static last: FakeObserver | null = null;
  readonly observe = vi.fn();
  readonly unobserve = vi.fn();
  readonly disconnect = vi.fn();
  readonly takeRecords = vi.fn(() => []);
  constructor(
    readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    FakeObserver.last = this;
  }
  trigger(ratio: number) {
    const entry = { isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

const realObserver = globalThis.IntersectionObserver;
const realMatchMedia = window.matchMedia;

function prefersReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

const motion = (container: HTMLElement) => container.querySelector('[data-motion]')!.getAttribute('data-motion');

afterEach(() => {
  globalThis.IntersectionObserver = realObserver;
  window.matchMedia = realMatchMedia;
  FakeObserver.last = null;
});

describe('playing a drawing when it is seen', () => {
  it('stays finished when the browser cannot tell what is in view', () => {
    // @ts-expect-error jsdom has none; make sure of it
    delete globalThis.IntersectionObserver;
    const { container } = render(<PlayWhenVisible>drawing</PlayWhenVisible>);
    expect(motion(container)).toBe('final');
  });

  it('stays finished for a reader who asked for less motion', () => {
    globalThis.IntersectionObserver = FakeObserver as unknown as typeof IntersectionObserver;
    prefersReducedMotion(true);
    const { container } = render(<PlayWhenVisible>drawing</PlayWhenVisible>);
    expect(motion(container)).toBe('final');
    expect(FakeObserver.last).toBeNull();
  });

  it('plays once when 40% of it is in view, then stops watching', () => {
    globalThis.IntersectionObserver = FakeObserver as unknown as typeof IntersectionObserver;
    prefersReducedMotion(false);
    const { container } = render(<PlayWhenVisible>drawing</PlayWhenVisible>);
    expect(motion(container)).toBe('armed');
    expect(FakeObserver.last!.options?.threshold).toBe(0.4);

    act(() => FakeObserver.last!.trigger(0.2));
    expect(motion(container)).toBe('armed');

    act(() => FakeObserver.last!.trigger(0.5));
    expect(motion(container)).toBe('play');
    expect(FakeObserver.last!.disconnect).toHaveBeenCalledTimes(1);
  });
});

describe('the drawings that move', () => {
  it('shows the restaurant working with the internet off', () => {
    render(<OfflineDiagram />);
    expect(screen.getByRole('figure', { name: /internet is off/i })).toBeInTheDocument();
  });

  it('shows a day of sales by hour, as Eatinsta Insights does', () => {
    render(<SalesPreview />);
    expect(screen.getByRole('figure', { name: /sales by hour/i })).toBeInTheDocument();
    expect(screen.getByText('Data up to 23:40')).toBeInTheDocument();
  });
});
