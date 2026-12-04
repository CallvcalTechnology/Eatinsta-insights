// One heading style per level on the public pages: the hero's H1 and the privacy page's H1 are
// the same component, not two copies of a class string that can drift (the owner's reuse rule).
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PrivacyPage from '@/app/(site)/privacy/page';
import { Hero } from '@/components/site/sections/hero';

describe('the public pages’ headings', () => {
  it('set every H1 the same way', () => {
    const { unmount } = render(<Hero />);
    const hero = screen.getByRole('heading', { level: 1 }).className;
    unmount();
    render(<PrivacyPage />);
    expect(screen.getByRole('heading', { level: 1 }).className).toBe(hero);
  });
});
