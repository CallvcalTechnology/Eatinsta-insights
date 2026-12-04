'use client';

import * as React from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { tokenPresence } from '@/lib/api/client';

/**
 * The public pages' one way into the console, wherever it appears (the header, the hero, the
 * footer). A visitor is offered sign-in; an owner who already has a session in this browser is
 * offered their sales instead, never sign-in again. The header's words, "Your sales", are short
 * enough to sit beside the name at 320 px.
 *
 * It reads the same token store as the console, through useSyncExternalStore, so the prerendered
 * page (no storage on the server) and the first client render agree on the signed-out words, and
 * the real state follows without a hydration mismatch (test/session-hydration.test.tsx).
 */
export function SessionLink({
  look = 'button',
  signedOut = 'Sign in',
  signedIn = 'Your sales',
}: {
  look?: 'button' | 'link';
  signedOut?: string;
  signedIn?: string;
}) {
  const hasSession = React.useSyncExternalStore(tokenPresence.subscribe, tokenPresence.get, tokenPresence.getServer);
  const className = look === 'button' ? buttonVariants({ variant: 'secondary', size: 'md' }) : 'site-link';
  return hasSession ? (
    <Link href="/overview" className={className}>
      {signedIn}
    </Link>
  ) : (
    <Link href="/login" className={className}>
      {signedOut}
    </Link>
  );
}
