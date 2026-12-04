// The header's one sign-in control: a visitor is offered Sign in, an owner who already has a
// session here is offered their sales instead.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SessionLink } from '@/components/site/session-link';
import { SiteFooter } from '@/components/site/site-footer';
import { Hero } from '@/components/site/sections/hero';

describe('the header sign-in link', () => {
  it('offers Sign in to a visitor', () => {
    render(<SessionLink />);
    expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/login');
  });

  it('offers an owner who is signed in their sales, in words short enough for a 320 px header', () => {
    window.localStorage.setItem('ein.accessToken', 'a-token');
    render(<SessionLink />);
    expect(screen.getByRole('link', { name: 'Your sales' }).getAttribute('href')).toBe('/overview');
  });

  it('offers a signed-in owner their sales from the hero and the footer too, never Sign in again', () => {
    window.localStorage.setItem('ein.accessToken', 'a-token');
    render(
      <>
        <Hero />
        <SiteFooter />
      </>,
    );
    expect(screen.getByRole('link', { name: 'See your sales' }).getAttribute('href')).toBe('/overview');
    expect(screen.getByRole('link', { name: 'Open Eatinsta Insights' }).getAttribute('href')).toBe('/overview');
    expect(screen.queryByRole('link', { name: /sign in/i })).toBeNull();
  });
});
