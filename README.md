# Eatinsta Insights and the EatInsta POS IQ page

Eatinsta Insights' own website, on a domain the owner gives later (the banner of
EATINSTA_BUSINESS_SITE_DESIGN, owner, 2026-12-04): the EatInsta POS IQ product
page at `/`, one Google sign-in, and behind it **Eatinsta Insights**, a store
owner's sales, on a website, from any desk, while the counter phone keeps
billing offline (EATINSTA_M2A_INSIGHTS_PLAN, Part I). It is deployed on its
own; pos-business keeps a site of its own.

## The public pages

- **`/`** is the product page, static, in its own `(site)` route group with its
  own header, footer and stylesheet (`src/app/(site)/`). **`/privacy`** says the
  policy will be published there before the app opens to everyone.
- **Every word** is in `src/lib/site/content.ts`, and `test/claims.test.ts` holds
  it to what the app does today (design §4): no "GST-compliant", no mock
  features, no "only you can see your sales".
- **The drawings** (`src/components/site/drawings/`) are real text on one shared
  paper; the bill is priced by `src/lib/site/sample-bill.ts`. Motion is CSS,
  played once by `PlayWhenVisible`; without script or with reduced motion every
  drawing is simply finished.
- **Contacts** (`src/lib/site/contact.ts`): the WhatsApp number, the email and the
  company's name are placeholders until the owner gives them. `npm run
  check:launch` fails while any is missing or the privacy policy is unpublished,
  and the deploy runs it for production only.

## Eatinsta Insights

- **Google only, sign-in only.** The owner signs in with the Google account
  they verified in the Eatinsta app, and there is no other way in
  (EATINSTA_O2_GOOGLE_ONLY_PLAN, O2-R1): no one-time code, no email and
  password, no sign-up. Google always sends `signInOnly: true`: an account that
  does not exist is told to verify in the app, and nothing is created (O2-R7).
  With no client id configured the card says so instead of showing a button
  that cannot work.
- **Their stores only.** The store picker (the sidebar's footer card) lists
  what `GET /v1/insights/restaurants` returns; a store in another workspace is
  opened by refreshing the session into that workspace first.
- **Seven pages**, one per section of `GET /v1/insights/restaurants/:id/analytics/:section`:
  Overview, Items, Payments, Orders, Staff, Discounts & voids, and Tax, for
  today, 7 days or 30 days.

The console's look is the super admin's: the shell, cards, tables and states
are copied from eatinsta-pos-admin and pos-business (see `PROVENANCE.md` and
`scripts/copies-from-eatinsta-pos-admin.tsv`; `npm run copies` checks them).

## Ports

| What | Port |
|---|---|
| `npm run dev` | `3320` |
| `npm run start` (production build; use it for every render check) | `3321` |
| pos-backend (the API) | `4210` |

## Settings

Copy `.env.example` to `.env.local`. All four are read at build time, so
rebuild after a change. None is a secret: each ends up in the browser or in
robots.txt.

| Name | Default | Meaning |
|---|---|---|
| `NEXT_PUBLIC_API_BASE` | `http://localhost:4210` | pos-backend |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | empty (no way in: the card says so) | the Web OAuth client, as pos-backend's `GOOGLE_CLIENT_ID`; its authorised JavaScript origins must include `http://localhost:3320` and `http://localhost:3321` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3320` | this site's own address, for links, previews, the address drawn in the picture of Insights, robots.txt and the sitemap |
| `NEXT_PUBLIC_SITE_ENV` | empty (a developer's machine) | `production` or `qa`, which the deploy sets per branch; only a production build at an `https://` address is offered to search engines (`src/lib/site/site-url.ts`) |

## Deploy

`git push origin qa` or `production`; the runbook, the first-time setup and the
GitHub settings are in `deploy/server/README.md`. Nothing is built or deployed
until Insights' domain is written into the kit: the workflow's first check
fails, on every branch, and names the files.

## Run it against pos-backend on 4210

1. In the pos-backend build clone (`/Users/debesh/pos-backend-build`), start
   the API on `:4210` with Insights' origins allowed:

   ```sh
   docker start eatinsta_ds_pg
   PORT=4210 CORS_ORIGINS=http://localhost:3310,http://localhost:3311,http://localhost:3320,http://localhost:3321 npx tsx src/server.ts
   ```

   It uses the build clone's `.env` (the `pos_ds_build` database), and it
   refuses to start without `GOOGLE_CLIENT_ID` (O2-R4).
2. Here: `npm ci`, then `npm run build && npm run start`, and open
   <http://localhost:3321>.
3. Sign in with the Google account the store's owner verified in the Eatinsta
   app. No Google client exists yet, so this cannot be run until one does (the
   O2 plan's "Blocked on the owner").

## Checks

```sh
npm run typecheck
npm run lint
npm test               # vitest, then the copy check
npm run build
npm run check:launch   # the production launch gate (fails until the owner's details are in)
```

Tests run on mocked API answers (`test/insights-api.ts`) in the exact shapes of
the plan's D5; they need no server.

## Where things are

| Path | What |
|---|---|
| `src/lib/api/client.ts` | the HTTP client: tokens in `localStorage` (`ein.*`), refresh, `ensureTenant`, `signOut` |
| `src/lib/api/endpoints.ts` | one function per route: `authApi` (Google sign-in and sign-out) and `insightsApi` |
| `src/lib/session.tsx` | `useInsights()`: the stores, the picked one, `pickRestaurant`, `signOut` |
| `src/components/frame/analytics-page.tsx` | `AnalyticsPage`, the one frame every page uses |
| `src/components/analytics/`, `src/lib/analytics/` | the analytics components and helpers; the admin copies them verbatim |
