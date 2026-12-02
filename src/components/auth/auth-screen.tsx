// From eatinsta-pos-admin 8e87bcb (src/components/auth/auth-screen.tsx), changed for Insights; keep the rest in step.
// From pos-business ee9e134 (src/components/auth/auth-screen.tsx), changed for the admin; keep the rest in step.
'use client';

/**
 * Insights' sign-in screen: pos-business's one auth card, with Google as the
 * only way in (EATINSTA_O2_GOOGLE_ONLY_PLAN, G3; O2-R1) and sign-in only
 * (M2a-R30). The owner signs in with the Google account they verified in the
 * Eatinsta app:
 *
 * - one button and nothing else. There is no one-time code, no email and
 *   password, so no method tabs, no `/signup` route, no sign-up link and no
 *   name step;
 * - a Google account with no Eatinsta account is told to verify in the app, and
 *   nothing is created (`signInOnly: true`, O2-R7);
 * - with no client id configured the card says so rather than showing a button
 *   with nothing behind it (`GoogleButton`, which owns that line too).
 *
 * A sign-in answer for someone with several workspaces carries no access
 * token; `startSession` picks the first before anything else, and the store
 * picker moves the session to the picked store's workspace (M2a-R32).
 *
 * pos-business's notes on the card follow.
 *
 * The card anatomy is the one already shipped on `/login`, taken in turn from
 * Callvcal_partner_web's login card: a 20px-radius card with the ambient
 * `--elev-3` shadow, a centred mark, a 28px/800 heading at `tracking-[-1px]`,
 * 46px fields with floating labels, and a 46px primary button wearing the
 * `--btn-glow` shadow. Nothing here is a new variant of it.
 */

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { UtensilsCrossed } from 'lucide-react';
import { safeNextPath, startSession } from '@/lib/api/client';
import type { Tokens } from '@/lib/api/types';
import { describeError } from '@/lib/describe-error';
import { GoogleButton } from './google-button';

export const COPY = {
  heading: 'Eatinsta Insights',
  sub: 'Sign in with the Google account you verified in the Eatinsta app',
} as const;

/* ── shared primitives ───────────────────────────────────────────────────── */

/** The one error shape on this screen. `role="alert"` so it is announced. */
export function AuthAlert({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-[13px] font-[500] text-danger">
      {children}
    </p>
  );
}

/**
 * Where a visitor lands once they have a session: the gated page they were
 * bounced off (`?next=`, sanitised), else /overview. Insights has no
 * onboarding, so there is one landing for every sign-in.
 *
 * The session is stored first (`startSession`, which may pick a workspace with
 * one refusal or one refresh). If that fails, `onError` gets the sentence to
 * show and the visitor stays here. `describeError` is what turns the failure
 * into that sentence: a refusal (no workspace) says why in the server's own
 * words, and a 5xx never shows the server's text (the websites' security
 * review, finding 8).
 */
export type FinishAuth = (tokens: Tokens) => void;

export function useFinishAuth(onError: (message: string) => void): FinishAuth {
  const router = useRouter();
  const params = useSearchParams();
  // Sanitised, not trusted: `next` is attacker-supplied in any link to /login.
  const next = safeNextPath(params.get('next'));

  return React.useCallback(
    (tokens: Tokens) => {
      startSession(tokens).then(
        () => router.replace(next),
        (err: unknown) => onError(describeError(err, 'Could not sign in. Please try again.')),
      );
    },
    [router, next, onError],
  );
}

/* ── the card ────────────────────────────────────────────────────────────── */

function AuthCard() {
  /** A session that could not be started after the server said yes (see useFinishAuth). */
  const [sessionError, setSessionError] = React.useState<string | null>(null);
  // Called HERE, not in the button: `useSearchParams` is what marks this
  // subtree dynamic, and the prerendered shell stops at the component that
  // calls it, so the card arrives complete rather than with a hole in it.
  const finish = useFinishAuth(setSessionError);

  return (
    <div className="w-full max-w-[420px] overflow-hidden rounded-[20px] border border-border bg-surface px-8 py-8 shadow-elev-3">
      <div className="mb-6 flex justify-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-fg shadow-elev-2">
          <UtensilsCrossed className="size-6" />
        </span>
      </div>

      <h1 className="mb-1 text-center text-[28px] font-[800] leading-tight tracking-[-1px] text-fg">{COPY.heading}</h1>
      <p className="mb-6 text-center text-[14px] text-fg-muted">{COPY.sub}</p>

      <GoogleButton finish={finish} />

      {sessionError ? (
        <div className="mt-4">
          <AuthAlert>{sessionError}</AuthAlert>
        </div>
      ) : null}
    </div>
  );
}

/**
 * The page body for /login.
 *
 * `h-screen` + `overflow-y-auto` on the outer element, not `min-h-screen`:
 * `globals.css` gives `body` `overflow: hidden`, so a wrapper that merely grows
 * past the viewport gets clipped with no way to scroll to the button.
 */
export function AuthScreen() {
  return (
    <div className="scroll-thin h-screen overflow-y-auto bg-bg">
      <div className="flex min-h-full items-center justify-center px-4 py-10">
        {/* `useSearchParams` (for ?next=) makes this subtree client-rendered;
            the boundary keeps the rest of the route prerenderable. */}
        <React.Suspense fallback={null}>
          <AuthCard />
        </React.Suspense>
      </div>
    </div>
  );
}
