import { Brand } from './brand';
import { SessionLink } from './session-link';

export function SiteHeader() {
  return (
    <header className="site-wrap flex h-16 items-center justify-between gap-2 sm:h-20 sm:gap-4">
      <Brand />
      <nav aria-label="Account">
        <SessionLink />
      </nav>
    </header>
  );
}
