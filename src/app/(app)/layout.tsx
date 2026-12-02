// From eatinsta-pos-admin 631c5cb (src/app/(app)/layout.tsx), changed for Insights: there is no
// platform-admin gate, no ⌘K palette and no role to hide sections from, so the shell is the rail
// and the page; what it wraps is the store session (M2a-R32) instead of the signed-in admin.
// Keep the rest in step.
'use client';

import * as React from 'react';
import { RequireAuth } from '@/components/auth/require-auth';
import { Sidebar } from '@/components/shell/sidebar';
import { LoadingState } from '@/components/ui/states';
import { InsightsProvider } from '@/lib/session';
import { useThemeClass } from '@/lib/theme';

/**
 * The admin's shell (Callvcal super admin's `PlatformShell.jsx`): the rail, then the page with its
 * own top bar and one scroll region beside it. The shell owns the viewport; `body` does not scroll.
 */
function Shell({ children }: { children: React.ReactNode }) {
  useThemeClass();
  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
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
