// From eatinsta-pos-admin 8e87bcb (src/components/auth/auth-screen.tsx), changed for Insights; keep the rest in step.
// From pos-business ee9e134 (src/components/auth/auth-screen.tsx), changed for the admin; keep the rest in step.
'use client';

/**
 * Insights' sign-in screen (EATINSTA_M2A_INSIGHTS_PLAN, I1): pos-business's
 * one auth card, sign-in only (M2a-R30). The owner signs in with the number or
 * the Google account they verified in the Eatinsta app:
 *
 * - the mobile code first, then "Continue with Google";
 * - no email and password panel, so no method tabs (there is one method and a
 *   button under it), no `/signup` route, no sign-up link and no name step;
 * - a number, or a Google account, with no Eatinsta account is told to verify
 *   in the app, and nothing is created (Google sends `signInOnly: true`).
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
import { Loader2, UtensilsCrossed } from 'lucide-react';
import { ApiError, safeNextPath, startSession } from '@/lib/api/client';
import type { Tokens } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { GOOGLE_CLIENT_ID, GoogleButton } from './google-button';
import { MobileOtpPanel } from './mobile-otp-panel';

/** Kept as pos-business's type because its copied panels take it; Insights only ever passes 'signin'. */
export type AuthMode = 'signin' | 'signup';

export const COPY = {
  heading: 'Eatinsta Insights',
  sub: 'Sign in with the number or Google account you verified in the Eatinsta app',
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

/** The 46px primary button, glow and all — identical on every step. */
export function PrimaryButton({
  busy,
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button
      {...props}
      className={cn(
        'mt-1 flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-primary text-[14px] font-[700] text-primary-fg',
        'shadow-[0_3px_16px_rgb(var(--btn-glow)/0.30)] transition-all duration-200',
        'hover:scale-[1.01] hover:bg-primary-hover hover:shadow-[0_5px_24px_rgb(var(--btn-glow)/0.45)]',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-[0_3px_16px_rgb(var(--btn-glow)/0.30)]',
        className,
      )}
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

/** A quiet line under a field — the SMS note, the dev code. */
export function AuthHint({ id, children, mono }: { id?: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <p id={id} className={cn('px-1 text-[12px] text-fg-subtle', mono && 'font-mono')}>
      {children}
    </p>
  );
}

export interface ApiErrorParts {
  /** Field name → the server's own sentence for it. */
  fields: Record<string, string>;
  /** The sentence to show above the button, or null when a field claimed it. */
  message: string | null;
}

/**
 * Split an error into "what to put on which field" and "what to say out loud".
 *
 * The server's own words win wherever it sent any: `/otp/verify` already counts
 * the remaining tries into its message ("that code is not right — 2 tries
 * left") and `/otp/start`'s rate limit already says to wait. Replacing those
 * with house copy throws the only useful part away.
 */
export function apiErrorParts(err: unknown, fallback: string): ApiErrorParts {
  if (!(err instanceof ApiError)) return { fields: {}, message: fallback };
  const fields = err.fieldErrors();
  // A 400 or 409 that blames exactly one field puts its message in
  // `details.field` + `message`, not in the `details.fields` map.
  const named = err.conflictField;
  if (named && !fields[named] && err.serverMessage) fields[named] = err.serverMessage;
  return {
    fields,
    message: Object.keys(fields).length > 0 ? null : (err.serverMessage ?? fallback),
  };
}

/**
 * Where a visitor lands once they have a session: the gated page they were
 * bounced off (`?next=`, sanitised), else /overview. Insights has no
 * onboarding, so `kind` changes nothing.
 *
 * The session is stored first (`startSession`, which may pick a workspace with
 * one refresh). If that fails, `onError` gets the sentence to show and the
 * visitor stays here.
 */
export type FinishAuth = (tokens: Tokens, kind: AuthMode) => void;

export function useFinishAuth(onError: (message: string) => void): FinishAuth {
  const router = useRouter();
  const params = useSearchParams();
  // Sanitised, not trusted: `next` is attacker-supplied in any link to /login.
  const next = safeNextPath(params.get('next'));

  return React.useCallback(
    (tokens: Tokens) => {
      const fallback = 'Could not sign in. Please try again.';
      startSession(tokens).then(
        () => router.replace(next),
        (err: unknown) =>
          // A refusal (no workspace) says why in its own words.
          onError(
            err instanceof ApiError && err.code === 'FORBIDDEN'
              ? err.message
              : (apiErrorParts(err, fallback).message ?? fallback),
          ),
      );
    },
    [router, next, onError],
  );
}

/* ── the card ────────────────────────────────────────────────────────────── */

function AuthCard() {
  const mode: AuthMode = 'signin';
  /** A session that could not be started after the server said yes (see useFinishAuth). */
  const [sessionError, setSessionError] = React.useState<string | null>(null);
  // Called HERE, not in each panel: `useSearchParams` is what marks this
  // subtree dynamic, and the prerendered shell stops at the component that
  // calls it, so the card arrives complete rather than with a hole for the form.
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

      <MobileOtpPanel finish={finish} />

      {sessionError ? (
        <div className="mt-4">
          <AuthAlert>{sessionError}</AuthAlert>
        </div>
      ) : null}

      {/* Only when a client id is configured. A Google button with nothing
          behind it looks live, does nothing at all, and reads as a broken app. */}
      {GOOGLE_CLIENT_ID ? (
        <>
          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-[11px] font-[500] text-fg-subtle">or continue with</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <GoogleButton mode={mode} finish={finish} />
        </>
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
