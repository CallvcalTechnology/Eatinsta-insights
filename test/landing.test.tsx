// The EatInsta POS IQ page at `/` (EATINSTA_BUSINESS_SITE_DESIGN §7).
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LandingPage from '@/app/(site)/page';
import { FAQ, STEPS } from '@/lib/site/content';

describe('the landing page', () => {
  it('leads with the promise', () => {
    render(<LandingPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Billing that doesn’t wait for the internet.');
  });

  it('tells the story in the order of the design', () => {
    render(<LandingPage />);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'No internet? Nothing stops.',
      'Orders reach the right kitchen.',
      'The bill your guests expect.',
      'Everyone signs in as themselves.',
      'Today’s sales, from anywhere.',
      'Your customers’ details stay with you.',
      'If the phone is lost.',
      'What you need.',
      'Getting started.',
      'Questions owners ask.',
    ]);
  });

  it('sends every WhatsApp button to Getting started while there is no number', () => {
    render(<LandingPage />);
    const buttons = screen.getAllByRole('link', { name: 'Message us on WhatsApp' });
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) expect(b.getAttribute('href')).toBe('#get-started');
    // Inside Getting started such a button would only link to itself.
    expect(within(document.getElementById('get-started')!).queryByRole('link', { name: 'Message us on WhatsApp' })).toBeNull();
  });

  it('lets a pilot owner sign in from the first screen', () => {
    render(<LandingPage />);
    expect(screen.getByRole('link', { name: 'Sign in to see your sales' }).getAttribute('href')).toBe('/login');
  });

  it('lists the four steps in order', () => {
    render(<LandingPage />);
    const steps = within(document.getElementById('get-started')!).getAllByRole('listitem');
    expect(steps.map((s) => s.textContent)).toEqual(STEPS);
  });

  it('answers the phone-only worry in its own section, and only there', () => {
    render(<LandingPage />);
    const section = document.getElementById('backup')!;
    for (const fact of ['passphrase', 'Google Drive', 'every day', 'recovery code']) expect(section.textContent).toContain(fact);
    expect(FAQ.map((item) => item.q)).not.toContain('What if I lose the phone?');
  });

  it('says sales are sent only when the owner sends them', () => {
    expect(FAQ.find((item) => item.q === 'Is there a time limit without internet?')!.a).toContain('If you send your sales to Eatinsta');
  });

  it('answers every question in its own disclosure', () => {
    render(<LandingPage />);
    expect(document.querySelectorAll('details')).toHaveLength(FAQ.length);
    expect(FAQ.length).toBeGreaterThanOrEqual(8);
  });
});
