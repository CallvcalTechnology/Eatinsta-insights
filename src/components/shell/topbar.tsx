// From eatinsta-pos-admin 631c5cb (src/components/shell/topbar.tsx), changed for Insights: the ⌘K
// palette, the admin-activity bell and the signed-in-admin menu are the admin's own tools and are
// left out; the store and Sign out stay in the rail's footer card (M2a-R32). The bar's geometry,
// the square control and the theme switch are the admin's. Keep the rest in step.
'use client';

/**
 * TopBar: the admin's 64px row (Callvcal super admin's `PlatformTopBar.jsx`) — the page's title
 * and subtitle on the left, the controls on the right.
 *
 * Three of the admin's four controls are missing here, and each one on purpose:
 *
 *   ⌘K search      there is no palette on this site: seven pages, all of them in the rail. A
 *                  button that opens nothing is worse than no button.
 *   the bell       it shows what OTHER PLATFORM ADMINS did (Admin Activity). An owner must never
 *                  be shown our internal activity, so it is not here and `platformApi` is not
 *                  imported. That is a boundary, not a style.
 *   the account    the admin names the signed-in admin and their role. Insights has no role and no
 *                  admin pages to link to; which store you are reading, and Sign out, are the
 *                  rail's footer card, exactly as pos-business arranges them.
 *
 * What is left is the theme switch, which is the admin's, on the admin's square.
 */

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { SHELL_HEADER_HEIGHT } from '@/components/shell/sidebar';
import { useTheme } from '@/lib/theme';

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header
      className="relative z-10 flex shrink-0 items-center gap-3.5 border-b border-border bg-surface px-6"
      style={{ height: SHELL_HEADER_HEIGHT }}
    >
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[17px] font-bold leading-tight text-fg">{title}</h1>
        {subtitle ? <p className="mt-0.5 hidden truncate text-[12px] text-fg-muted sm:block">{subtitle}</p> : null}
      </div>
      <ThemeSwitch />
    </header>
  );
}

const SQUARE =
  'flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-muted text-fg-muted transition hover:bg-surface';

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={SQUARE}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
