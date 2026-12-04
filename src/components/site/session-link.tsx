'use client';

import * as React from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { tokenPresence } from '@/lib/api/client';

/**
 * The header's one sign-in control. A visitor is offered Sign in; an owner who already has a
 * session in this browser is offered "Your sales", short enough to sit beside the name at 320 px.
 * It reads the same token store as the console, through useSyncExternalStore, so the prerendered page (no storage on the server) and the first
 * client render agree on "Sign in" and the real state follows without a hydration mismatch.
 */
export function SessionLink() {
  const signedIn = React.useSyncExternalStore(tokenPresence.subscribe, tokenPresence.get, tokenPresence.getServer);
  const className = buttonVariants({ variant: 'secondary', size: 'md' });
  return signedIn ? (
    <Link href="/overview" className={className}>
      Your sales
    </Link>
  ) : (
    <Link href="/login" className={className}>
      Sign in
    </Link>
  );
}
