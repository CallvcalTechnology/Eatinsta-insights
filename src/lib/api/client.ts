// From eatinsta-pos-admin 8e87bcb (src/lib/api/client.ts), changed for Insights; keep the rest in step.
// From pos-business ee9e134 (src/lib/api/client.ts), changed for the admin; keep the rest in step.
// Typed HTTP client for pos-backend.
//
// Three things it guarantees so no screen has to think about them:
//   1. Every error becomes an ApiError with the backend's stable machine `code`
//      (ADVANCED_SETUP, CONFLICT, VALIDATION_FAILED, …) and per-field `details`.
//   2. A 401 triggers one refresh attempt, and concurrent 401s share it.
//   3. Responses are unwrapped from the { success, data } envelope.
//
// What the admin changed (EATINSTA_O1 plan, W1):
//   - API_BASE defaults to pos-backend on :4210, the port O1 runs it on.
//   - The business picked at sign-in is stored and sent with every refresh,
//     so an account with several businesses is never asked to pick again (the
//     server answers `accessToken: null` to a refresh without one).
//   - `startSession` turns a sign-in answer into a usable session.
//   - ErrorCode gains the install API's four codes.
//
// What Insights changes (EATINSTA_M2A_INSIGHTS_PLAN, I1):
//   - Tokens live in localStorage under `ein.*`, as pos-business keeps its own
//     (M2a-R31): Insights is an owner-facing site, like pos-business, and an
//     owner expects to stay signed in on their own laptop.
//   - `signOut` tells the server, then removes EVERY `ein.*` key, even when the
//     server could not be reached (M2a-R31's condition).
//   - `ensureTenant` moves the session into another workspace (an access token
//     is for exactly one), for a store picked in another workspace (M2a-R32).
//   - `safeNextPath` falls back to /overview; ErrorCode gains D3's codes.

import type { ApiEnvelope, Tokens } from './types';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, '') ?? 'http://localhost:4210';

/** Every key Insights keeps in this browser starts with this; sign-out removes them all. */
export const STORAGE_PREFIX = 'ein.';
const ACCESS_KEY = 'ein.accessToken';
const REFRESH_KEY = 'ein.refreshToken';
const TENANT_KEY = 'ein.tenantId';
const AUTH_EVENT = 'ein:auth';

export type ErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_FAILED'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'TOKEN_INVALID'
  | 'FORBIDDEN'
  | 'TENANT_INACTIVE'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'IN_USE'
  | 'ADVANCED_SETUP'
  | 'EXTERNALLY_MANAGED'
  | 'ENGINE_RULE'
  | 'RATE_LIMITED'
  | 'BUSY'
  | 'INTERNAL'
  | 'NETWORK'
  // The install API's codes (pos-backend src/core/errors.ts, O1 plan D3).
  | 'INSTALL_AUTH_FAILED'
  | 'ACTIVATION_KEY_INVALID'
  | 'ACTIVATION_KEY_REVOKED'
  | 'INSTALL_LIMIT'
  // The sales upload's codes (EATINSTA_M2A_INSIGHTS_PLAN D3). NO_ACCOUNT is the
  // one Insights meets: Google sign-in only, for an account that does not exist.
  | 'DEVICE_AUTH_FAILED'
  | 'SYNC_NOT_VERIFIED'
  | 'SYNC_CONSENT_NEEDED'
  | 'SYNC_OTHER_OWNER'
  | 'SYNC_RESTAURANT_MISMATCH'
  | 'UPDATE_NEEDED'
  | 'SYNC_GAP'
  | 'SYNC_STOPPED'
  | 'SYNC_ERASED'
  | 'NO_ACCOUNT';

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly status: number,
    readonly details?: Record<string, unknown>,
    /**
     * The sentence the SERVER sent, or null when it sent none.
     *
     * `message` is not that: when a body carries no message it falls back to
     * the status text or to "Request failed", so a screen that shows
     * `error.message` to prefer the server's own words ends up showing ours
     * dressed up as theirs. This is the one that is safe to put in front of a
     * user as "what the server said".
     */
    readonly serverMessage: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /**
   * The edit lost an optimistic-lock race and the caller should reload.
   *
   * Not every 409 is one of these: the backend also returns CONFLICT for
   * business rules like a duplicate name. It tells them apart by what it puts
   * in `details` — `currentVersion` for a lock race, `field` for a rule — and
   * conflating the two told people "someone else saved this" when they had
   * simply reused a name.
   */
  get isStale(): boolean {
    return this.code === 'CONFLICT' && this.details?.currentVersion !== undefined;
  }

  /** The field the server blamed, so a form can mark it. */
  get conflictField(): string | null {
    const f = this.details?.field;
    return typeof f === 'string' ? f : null;
  }

  /** The item uses a feature the simple editor cannot represent. */
  get isAdvanced(): boolean {
    return this.code === 'ADVANCED_SETUP';
  }

  get isReadOnlyBrand(): boolean {
    return this.code === 'EXTERNALLY_MANAGED';
  }

  /** Field name → message, for react-hook-form setError. */
  fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    const d = this.details;
    if (!d) return out;
    // `fields` first, because that is what THIS backend sends: `parse()` in
    // pos-backend/src/http/context.ts:50-55 builds
    // `details.fields = { "<dotted path>": ["<message>"] }`. The other three are
    // kept for zod's own `flatten()` shape and for any route that uses it —
    // but reading only those meant every 422 from this server arrived empty,
    // and the form fell back to a generic sentence with nothing marked.
    const issues = (d.fields ?? d.issues ?? d.fieldErrors ?? d.errors) as unknown;
    if (Array.isArray(issues)) {
      for (const i of issues as Array<{ path?: unknown[]; message?: string }>) {
        const path = Array.isArray(i.path) ? i.path.join('.') : '';
        if (path && i.message) out[path] = i.message;
      }
    } else if (issues && typeof issues === 'object') {
      for (const [k, v] of Object.entries(issues as Record<string, unknown>)) {
        out[k] = Array.isArray(v) ? String(v[0]) : String(v);
      }
    }
    return out;
  }
}

// ── token storage ──────────────────────────────────────────────────────────
//
// localStorage, as pos-business keeps its own (M2a-R31): an owner checks their
// sales from their own laptop and expects to stay signed in. The condition the
// review set on that choice is `signOut` below: it removes every `ein.*` key,
// whether or not the server heard the sign-out. (The admin keeps sessionStorage:
// a platform admin's session ends with the tab.)

function readStored(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export const tokenStore = {
  get access(): string | null {
    return readStored(ACCESS_KEY);
  },
  get refresh(): string | null {
    return readStored(REFRESH_KEY);
  },
  /** The workspace the access token is for; every refresh sends it. */
  get tenantId(): string | null {
    return readStored(TENANT_KEY);
  },
  save(t: { accessToken: string; refreshToken: string }, tenantId?: string | null) {
    try {
      window.localStorage.setItem(ACCESS_KEY, t.accessToken);
      window.localStorage.setItem(REFRESH_KEY, t.refreshToken);
      if (tenantId) window.localStorage.setItem(TENANT_KEY, tenantId);
    } catch {
      /* storage refused (sandboxed frame): the session lives in memory only */
    }
    window.dispatchEvent(new Event(AUTH_EVENT));
  },
  /** The session's three keys only. Sign-out goes further: see `forgetEverything`. */
  clear() {
    try {
      window.localStorage.removeItem(ACCESS_KEY);
      window.localStorage.removeItem(REFRESH_KEY);
      window.localStorage.removeItem(TENANT_KEY);
    } catch {
      /* ignore */
    }
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_EVENT));
  },
};

/**
 * Remove every key Insights keeps in this browser: the session, the picked
 * store, the period and the sidebar's state. Keys are collected first and then
 * removed, because removing while walking `localStorage.key(i)` skips entries.
 */
export function forgetEverything(): void {
  if (typeof window === 'undefined') return;
  try {
    const ours: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key !== null && key.startsWith(STORAGE_PREFIX)) ours.push(key);
    }
    for (const key of ours) window.localStorage.removeItem(key);
  } catch {
    /* storage refused: there is nothing stored to remove */
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/** The refresh body: the stored workspace goes with it whenever there is one. */
function refreshBody(refreshToken: string, tenantId: string | null): { refreshToken: string; tenantId?: string } {
  return tenantId ? { refreshToken, tenantId } : { refreshToken };
}

// ── refresh, shared between concurrent 401s and workspace moves ────────────
//
// pos-backend ROTATES the refresh token on every refresh, and a second refresh
// with the old token is refused (`TOKEN_INVALID`, a lost session). So there is
// only ever one refresh in flight, whatever asked for it: a 401, or a store
// picked in another workspace. Everything else waits for it and shares it.

let refreshInFlight: Promise<boolean> | null = null;

function refreshTokens(tenantId: string | null = tokenStore.tenantId): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const refreshToken = tokenStore.refresh;
    if (!refreshToken) return false;
    try {
      const res = await fetch(`${API_BASE}/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(refreshBody(refreshToken, tenantId)),
      });
      if (!res.ok) return false;
      const body = (await res.json()) as ApiEnvelope<Tokens>;
      // No access token means the server wants a business picked: without one
      // stored there is nothing to retry with, so this is a lost session.
      const accessToken = body.data?.accessToken;
      if (!accessToken) return false;
      tokenStore.save({ accessToken, refreshToken: body.data.refreshToken }, body.data.tenantId ?? tenantId);
      return true;
    } catch {
      return false;
    } finally {
      // Cleared synchronously as the promise settles. Deferring this (e.g. via
      // setTimeout) would let a later 401 join an ALREADY-RESOLVED refresh,
      // retry with the stale token and then sign the user out for nothing.
      // Callers that arrive while a refresh is genuinely in flight still share
      // it, because this assignment happens strictly after they attached.
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

/**
 * Make the stored access token one for `tenantId` (M2a-R32).
 *
 * Every access token is for exactly one workspace, and the Insights routes
 * answer 404 for a store outside it. So before a store in another workspace is
 * read, the session is refreshed INTO that workspace (`/v1/auth/refresh` with
 * `tenantId`). Resolves true once the token is for `tenantId`; false when the
 * server would not (the session is then lost, as for any failed refresh).
 *
 * Waits for a refresh already in flight rather than racing it: the two would
 * spend the same rotating refresh token, and the second would end the session.
 */
export async function ensureTenant(tenantId: string): Promise<boolean> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (tokenStore.tenantId === tenantId && tokenStore.access) return true;
    if (refreshInFlight) {
      await refreshInFlight;
      continue;
    }
    const moved = await refreshTokens(tenantId);
    if (!moved) return false;
  }
  return tokenStore.tenantId === tenantId && Boolean(tokenStore.access);
}

/**
 * Keep only a `next` that is a path on this site.
 *
 * `onSessionLost` below writes `?next=<path>` and the login screen navigates to
 * whatever comes back, so anything that reaches that param is a redirect this
 * app performs on a visitor's behalf. A full URL there sends them off-site with
 * our domain in the link they clicked, which is the shape of a phishing step;
 * `router.replace("https://evil.test")` will happily do it.
 *
 * STRING CHECKS ALONE ARE NOT ENOUGH, which is how this was wrong before.
 * The URL parser *strips* tab, LF and CR out of a href before resolving it, so
 * `"/\t/evil.test"` — one leading slash, no second slash, no backslash, and
 * therefore past every prefix test — is re-read as `"//evil.test"`, a
 * protocol-relative URL, and the visitor lands on another origin. Measured, not
 * theorised: `%09`, `%0A` and `%0D` each sent a real Chrome to `http://evil.test/`
 * from a real sign-in.
 *
 * So the value is now PARSED rather than pattern-matched. It is resolved against
 * a sentinel origin and has to still be on it; what comes back is the parser's
 * own normalised path, not the caller's string, so there is no second
 * interpretation left for the browser to make. The prefix checks are kept in
 * front of it as a cheap, readable first pass.
 *
 * Rejected therefore: "https://evil.test" (scheme), "//evil.test"
 * (protocol-relative), "/\evil.test" (normalised to protocol-relative),
 * "/\t/evil.test" and its LF/CR twins, and "javascript:…". Anything rejected
 * falls back to the app's own landing route rather than failing the sign-in.
 */
export function safeNextPath(next: string | null | undefined, fallback = '/overview'): string {
  if (!next || !next.startsWith('/')) return fallback;
  if (next.startsWith('//') || next.startsWith('/\\')) return fallback;
  // Any C0 control, DEL or literal whitespace is refused outright. A real path
  // carries these percent-encoded; unencoded, they are only ever an attempt to
  // smuggle something past a string check.
  if (/[\u0000-\u001F\u007F\s]/.test(next)) return fallback;
  // SENTINEL_ORIGIN, not location.origin: this has to behave identically on the
  // server, where there is no location, and the only question being asked is
  // "did this value stay relative".
  try {
    const parsed = new URL(next, SENTINEL_ORIGIN);
    if (parsed.origin !== SENTINEL_ORIGIN) return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/** An origin that cannot exist, used only to resolve a relative path for checking. */
const SENTINEL_ORIGIN = 'https://pos.invalid';

function onSessionLost() {
  tokenStore.clear();
  if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
    // A hard navigation on purpose. This runs in the fetch layer, outside React,
    // where no router is in scope — and a full reload is what we want anyway, so
    // no query cache or component state survives a lost session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  }
}

// ── request ────────────────────────────────────────────────────────────────

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Skip the Authorization header and the refresh dance (login, refresh). */
  anonymous?: boolean;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = new URL(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

async function toApiError(res: Response): Promise<ApiError> {
  let code: ErrorCode = 'INTERNAL';
  let message = res.statusText || 'Request failed';
  let serverMessage: string | null = null;
  let details: Record<string, unknown> | undefined;
  try {
    const body = (await res.json()) as {
      code?: string;
      message?: string;
      error?: string;
      details?: Record<string, unknown>;
    };
    if (body.code) code = body.code as ErrorCode;
    serverMessage = body.message ?? body.error ?? null;
    message = serverMessage ?? message;
    details = body.details;
  } catch {
    /* non-JSON body */
  }
  return new ApiError(code, message, res.status, details, serverMessage);
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, anonymous = false, signal } = opts;

  const send = async (): Promise<Response> => {
    const headers: Record<string, string> = { accept: 'application/json' };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (!anonymous) {
      const token = tokenStore.access;
      if (token) headers.authorization = `Bearer ${token}`;
    }
    return fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  };

  let res: Response;
  try {
    res = await send();
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError('NETWORK', 'Could not reach the server. Check your connection.', 0);
  }

  if (res.status === 401 && !anonymous) {
    const refreshed = await refreshTokens();
    if (refreshed) {
      try {
        res = await send();
      } catch {
        throw new ApiError('NETWORK', 'Could not reach the server.', 0);
      }
    }
    if (res.status === 401) {
      onSessionLost();
      throw new ApiError('UNAUTHENTICATED', 'Your session has expired. Please sign in again.', 401);
    }
  }

  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;

  const payload = (await res.json()) as ApiEnvelope<T> | T;
  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return (payload as ApiEnvelope<T>).data;
  }
  return payload as T;
}

export const api = {
  get: <T>(path: string, query?: RequestOptions['query'], signal?: AbortSignal) =>
    request<T>(path, { method: 'GET', query, signal }),
  post: <T>(path: string, body?: unknown, query?: RequestOptions['query']) =>
    request<T>(path, { method: 'POST', body, query }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  del: <T>(path: string, query?: RequestOptions['query']) =>
    request<T>(path, { method: 'DELETE', query }),
};

// ── turning a sign-in answer into a session ────────────────────────────────

/** What an account with no workspace at all is told at sign-in. */
export const NO_STORE_FOR_ACCOUNT = 'No store is linked to this account yet. Verify this Google account in the Eatinsta app first.';

/**
 * Store a session from what a sign-in answered, picking a workspace first when
 * the answer has none.
 *
 * pos-backend answers `accessToken: null` to someone who works for several
 * workspaces: an access token is always for one. Insights picks the first with
 * `POST /v1/auth/refresh` before anything else, and stores it so every later
 * refresh asks for it again (see `refreshBody`). The store picker then moves
 * the session into the picked store's workspace when it differs
 * (`ensureTenant`, M2a-R32).
 *
 * An account with no workspace at all can hold no access token, so it cannot
 * use Insights; that is refused here and nothing is stored.
 */
export async function startSession(tokens: Tokens): Promise<void> {
  if (tokens.accessToken) {
    tokenStore.save({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }, tokens.tenantId);
    return;
  }
  const first = tokens.tenants?.[0];
  if (!first) {
    throw new ApiError(
      'FORBIDDEN',
      NO_STORE_FOR_ACCOUNT,
      403,
      undefined,
      null,
    );
  }
  const picked = await request<Tokens>('/v1/auth/refresh', {
    method: 'POST',
    body: refreshBody(tokens.refreshToken, first.tenantId),
    anonymous: true,
  });
  if (!picked.accessToken) {
    // Status 0: nothing failed over HTTP — the answer simply held no session
    // this client can use. `describeError` shows a status-0 sentence as ours,
    // which this is; a 500 here would be read as the server's and replaced.
    throw new ApiError('INTERNAL', 'Could not sign in. Please try again.', 0);
  }
  tokenStore.save({ accessToken: picked.accessToken, refreshToken: picked.refreshToken }, first.tenantId);
}

// ── session presence, hydration-safe ───────────────────────────────────────

/** Subscribes to sign-in and sign-out, in this tab and (through `storage`) in the others. */
function subscribeToToken(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', onChange);
  window.addEventListener(AUTH_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(AUTH_EVENT, onChange);
  };
}

export const tokenPresence = {
  subscribe: subscribeToToken,
  /** On the client, after hydration. */
  get: () => Boolean(tokenStore.access),
  /** On the server and during hydration — localStorage does not exist there, so
   *  both renders agree on `false` and React swaps in the real value after. */
  getServer: () => false,
};

/** The workspace the stored token is for, for `useSyncExternalStore`. */
export const tenantPresence = {
  subscribe: subscribeToToken,
  get: () => tokenStore.tenantId,
  getServer: () => null,
};

// ── signing out ─────────────────────────────────────────────────────────────

/**
 * Sign out (M2a-R31): tell the server to end this session, then remove every
 * `ein.*` key from this browser, EVEN WHEN the server could not be reached or
 * refused. A sign-out that left the refresh token behind would leave the
 * session usable by the next person at this laptop.
 */
export async function signOut(): Promise<void> {
  try {
    if (tokenStore.access || tokenStore.refresh) await api.post<{ loggedOut: boolean }>('/v1/auth/logout');
  } catch {
    /* signing out here matters more than the server's answer */
  } finally {
    forgetEverything();
  }
}
