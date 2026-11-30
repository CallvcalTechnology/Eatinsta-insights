// From eatinsta-pos-admin 8e87bcb (src/lib/api/endpoints.ts), changed for Insights; keep the rest in step.
// One function per backend route. Screens call these, never `api.get`
// directly, so a route change is a one-line edit here.

import { api, request } from './client';
import type {
  GoogleSignInRequest,
  GoogleSignInResult,
  InsightsRestaurantList,
  OtpStartRequest,
  OtpStartResult,
  OtpVerifyRequest,
  OtpVerifyResult,
  Period,
  Section,
  SectionAnswer,
} from './types';

// ── auth: sign-in only (M2a-R30) ──
//
// There is no `signup` and no `phoneSignup` here (m4): Insights never makes an
// account. A number or a Google account with no Eatinsta account is told to
// verify in the app; `/v1/auth/signup*` is never called from this site. There
// is no email and password sign-in either: the owner verified a number or a
// Google account in the app, and that is what signs in here.

/** Every pre-auth call is `anonymous: true`: there is no token to send, and a
 *  401 from one of these must not trigger the refresh-then-sign-out dance. */
const anon = <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body, anonymous: true });

export const authApi = {
  logout: () => api.post<{ loggedOut: boolean }>('/v1/auth/logout'),
  otpStart: (body: OtpStartRequest) => anon<OtpStartResult>('/v1/auth/otp/start', body),
  otpVerify: (body: OtpVerifyRequest) => anon<OtpVerifyResult>('/v1/auth/otp/verify', body),
  /**
   * Google, sign-in only (decision (d), [F11]). `signInOnly: true` always: a
   * Google account with no Eatinsta account gets 404 NO_ACCOUNT and nothing is
   * created on the server.
   */
  google: (idToken: string) =>
    anon<GoogleSignInResult>('/v1/auth/google', { idToken, signInOnly: true } satisfies GoogleSignInRequest),
};

// ── Insights (/v1/insights, D5) ──

export const insightsApi = {
  /** The stores the caller may see, across their workspaces, by name. */
  restaurants: (signal?: AbortSignal) => api.get<InsightsRestaurantList>('/v1/insights/restaurants', undefined, signal),
  /**
   * One section of one store's analytics. The token must be for the store's
   * workspace (`ensureTenant`): any other store answers 404.
   */
  section: <S extends Section>(id: string, section: S, period: Period, signal?: AbortSignal) =>
    api.get<SectionAnswer<S>>(
      `/v1/insights/restaurants/${encodeURIComponent(id)}/analytics/${encodeURIComponent(section)}`,
      { period },
      signal,
    ),
};
