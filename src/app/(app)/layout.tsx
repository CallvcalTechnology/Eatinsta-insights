// From eatinsta-pos-admin 8e87bcb (src/app/(app)/layout.tsx), changed for Insights; keep the rest in step.
'use client';

import * as React from 'react';
import { RequireAuth } from '@/components/auth/require-auth';
import { Sidebar, useSidebarCollapsed } from '@/components/shell/sidebar';
import { LoadingState } from '@/components/ui/states';
import { InsightsProvider } from '@/lib/session';

/**
 * pos-business's shell (src/app/(app)/layout.tsx at a0c0b8c): the shell owns
 * the viewport, the sidebar is a full-height rail, and each screen's PageShell
 * supplies the top bar and the one scroll region beside it.
 */
function Shell({ children }: { children: React.ReactNode }) {
  const { collapsed, toggle } = useSidebarCollapsed();

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

/**
 * Signed in (RequireAuth), then the session (the stores this account may see
 * and the one picked), then the shell — as pos-business's layout does with its
 * SessionProvider. The session reads `?restaurant=` and the pages read
 * `?period=`, so the boundary keeps the URL read inside the client render.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <React.Suspense fallback={<LoadingState label="Checking your session…" />}>
        <InsightsProvider>
          <Shell>{children}</Shell>
        </InsightsProvider>
      </React.Suspense>
    </RequireAuth>
  );
}
