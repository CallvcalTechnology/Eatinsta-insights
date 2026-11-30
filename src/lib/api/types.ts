// From eatinsta-pos-admin 8e87bcb (src/lib/api/types.ts), changed for Insights: the
// sign-in types kept, the sign-up requests and the admin's own API removed, and
// the Insights routes added (EATINSTA_M2A_INSIGHTS_PLAN D5).
//
// DTOs mirrored from pos-backend. Sources of truth:
//   src/modules/auth/{auth.routes.ts,auth.service.ts}   (sign-in, as pos-business)
//   src/modules/insights/insights.routes.ts             (EATINSTA_M2A_INSIGHTS_PLAN D5)
// Dates are ISO strings as JSON carries them; business dates are yyyymmdd integers.

export type {
  Adjustments,
  Items,
  OrderType,
  Orders,
  Overview,
  Payments,
  Period,
  PeriodInfo,
  ReasonRow,
  RestaurantInfo,
  Section,
  SectionAnswer,
  SectionAnswers,
  SectionBase,
  Staff,
  Tax,
  Totals,
  UploadStatus,
} from '@/lib/analytics/types';
import type { UploadStatus } from '@/lib/analytics/types';

// ── envelope ──

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

// ── auth (as pos-business) ──

/** One workspace the signed-in person works for. */
export interface Membership {
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  staffId: string;
  displayName: string;
}

/**
 * What every sign-in and refresh answers (pos-backend `SessionTokens`).
 *
 * `accessToken` is null when the person works for several workspaces and has
 * not picked one: an access token is always for exactly one workspace.
 * Insights then picks the first (`startSession` in client.ts).
 */
export interface Tokens {
  user?: { id: string; name: string };
  tenants: Membership[];
  tenantId: string | null;
  accessToken: string | null;
  accessTokenExpiresIn?: number;
  refreshToken: string;
}
export type SessionTokens = Tokens;

/** `POST /v1/auth/otp/start`. `region` is always 'IN' here. */
export interface OtpStartRequest {
  phone: string;
  region?: string;
}

export interface OtpStartResult {
  challengeId: string;
  /** "•••• 10": the server never echoes the whole number back. */
  phoneMasked: string;
  expiresInSeconds: number;
  resendInSeconds: number;
  /** Present only when the server's SMS driver is the local log-only one. */
  devCode?: string;
}

export interface OtpVerifyRequest {
  challengeId: string;
  code: string;
  tenantId?: string;
}

/** What `verify` answers for a number that has no account. Insights never redeems it. */
export interface OtpSignupRequired {
  isNewUser: true;
  phone: string;
  signupToken: string;
  needs: string[];
}

export type OtpVerifyResult = (Tokens & { isNewUser?: boolean }) | OtpSignupRequired;

/** Discriminate on `signupToken`, not on `isNewUser` (see pos-business). */
export function needsSignupName(result: OtpVerifyResult): result is OtpSignupRequired {
  return typeof (result as OtpSignupRequired).signupToken === 'string';
}

/** `POST /v1/auth/google`. Insights always sends `signInOnly: true` (decision (d), M2a-R30). */
export interface GoogleSignInRequest {
  idToken: string;
  signInOnly: true;
}

export type GoogleSignInResult = Tokens & { isNewUser?: boolean };

// ── Insights (/v1/insights, D5) ──

/** One row of `GET /v1/insights/restaurants`: a store the caller may see, in any of their workspaces. */
export interface InsightsRestaurant {
  id: string;
  tenantId: string;
  tenantName: string;
  name: string;
  timezone: string;
  cutoffMin: number;
  /** The store's business date today, by the server's clock (yyyymmdd). */
  today: number;
  uploadStatus: UploadStatus;
  lastUploadAt: string | null;
  dataFrom: number | null;
  dataTo: number | null;
}

export interface InsightsRestaurantList {
  items: InsightsRestaurant[];
}
