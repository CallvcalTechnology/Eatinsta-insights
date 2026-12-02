// From eatinsta-pos-admin 8e87bcb (src/lib/api/endpoints.ts), changed for Insights; keep the rest in step.
// One function per backend route. Screens call these, never `api.get`
// directly, so a route change is a one-line edit here.

import { api, request } from './client';
import type {
  GoogleSignInRequest,
  GoogleSignInResult,
  InsightsRestaurantList,
  Period,
  Section,
  SectionAnswer,
} from './types';

// ── auth: Google only (O2-R1), sign-in only (M2a-R30) ──
//
// Google is the one way in. There is no one-time code, no email and password
// and no sign-up call of any kind (m4): Insights never makes an account. A
// Google account with no Eatinsta account is told to verify in the app (O2-R7).

/** Every pre-auth call is `anonymous: true`: there is no token to send, and a
 *  401 from one of these must not trigger the refresh-then-sign-out dance. */
const anon = <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body, anonymous: true });

export const authApi = {
  logout: () => api.post<{ loggedOut: boolean }>('/v1/auth/logout'),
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
