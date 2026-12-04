// The header's one sign-in control: a visitor is offered Sign in, an owner who already has a
// session here is offered their sales instead.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SessionLink } from '@/components/site/session-link';

describe('the header sign-in link', () => {
  it('offers Sign in to a visitor', () => {
    render(<SessionLink />);
    expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/login');
  });

  it('offers Eatinsta Insights to an owner who is signed in', () => {
    window.localStorage.setItem('ein.accessToken', 'a-token');
    render(<SessionLink />);
    expect(screen.getByRole('link', { name: 'Open Eatinsta Insights' }).getAttribute('href')).toBe('/overview');
  });
});
