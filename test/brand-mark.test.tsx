// The app's own icon is the mark everywhere an owner meets this site: the public pages, the
// sign-in card and the console's rail (owner, 2026-12-04), not a generic utensils tile.
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthScreen } from '@/components/auth/auth-screen';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/login',
  useSearchParams: () => new URLSearchParams(),
}));

describe('the sign-in card', () => {
  it('shows the EatInsta POS IQ icon', () => {
    const { container } = render(<AuthScreen />);
    expect(container.querySelector('img[src="/brand/eatinsta-pos-iq.png"]')).not.toBeNull();
  });
});
