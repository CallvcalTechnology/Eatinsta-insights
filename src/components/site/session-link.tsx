'use client';

import * as React from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { tokenPresence } from '@/lib/api/client';
import { INSIGHTS } from '@/lib/site/content';

/**
 * The header's one sign-in control. A visitor is offered Sign in; an owner who already has a
 * session in this browser is offered their sales. It reads the same token store as the console,
 * through useSyncExternalStore, so the prerendered page (no storage on the server) and the first
 * client render agree on "Sign in" and the real state follows without a hydration mismatch.
 */
export function SessionLink() {
  const signedIn = React.useSyncExternalStore(tokenPresence.subscribe, tokenPresence.get, tokenPresence.getServer);
  const className = buttonVariants({ variant: 'secondary', size: 'lg' });
  return signedIn ? (
    <Link href="/overview" className={className}>
      Open {INSIGHTS}
    </Link>
  ) : (
    <Link href="/login" className={className}>
      Sign in
    </Link>
  );
}
