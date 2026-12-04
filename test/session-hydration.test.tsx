// A signed-in owner opens the prerendered `/`: the server's HTML says "Sign in" (there is no
// storage on the server), and hydration must take it over without a mismatch before showing
// "Your sales" (the plan's Review Focus 1, checked here rather than by hand).
import * as React from 'react';
import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SessionLink } from '@/components/site/session-link';

describe('the header link, hydrated', () => {
  it('takes over the server’s "Sign in" for a signed-in owner without a hydration mismatch', async () => {
    const html = renderToString(<SessionLink />);
    expect(html).toContain('Sign in');

    window.localStorage.setItem('ein.accessToken', 'a-token');
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    const recoverable: unknown[] = [];
    await act(async () => {
      hydrateRoot(container, <SessionLink />, { onRecoverableError: (error) => recoverable.push(error) });
    });

    expect(recoverable).toEqual([]);
    expect(container.textContent).toBe('Your sales');
    container.remove();
  });
});
