# Provenance

Eatinsta Insights is built from two sibling repos, so the three sites cannot
drift apart (EATINSTA_M2A_INSIGHTS_PLAN, I1; the owner's UI rule):

- **eatinsta-pos-admin at `8e87bcb`** (the platform admin, itself built from
  pos-business at `ee9e134`): the shell, the shared frames, the ui components,
  sign-in, the security headers, the config.
- **pos-business at `a0c0b8c`** (the owner's business site; a dependency bump
  over `ee9e134`, no screen changed): `package.json`, `package-lock.json` and
  the business switcher.

Every copied source file says where it came from on its first line:
`// From eatinsta-pos-admin 8e87bcb (<path>); keep in step.` (CSS:
`/* … */`), above the pos-business line it already carried. A file that was
changed for Insights says `changed for Insights; keep the rest in step.`

## Files that cannot carry a line

| File | From | How |
|---|---|---|
| `tsconfig.json` | eatinsta-pos-admin `8e87bcb` (`tsconfig.json`) | unchanged |
| `AGENTS.md` | eatinsta-pos-admin `8e87bcb` (`AGENTS.md`) | unchanged (Next's own agent block) |
| `.gitignore` | eatinsta-pos-admin `8e87bcb` (`.gitignore`) | unchanged |
| `src/app/favicon.ico` | eatinsta-pos-admin `8e87bcb` (= pos-business) | unchanged |
| `package.json` | pos-business `a0c0b8c` | changed: `name` `eatinsta-insights`, `dev` on `:3320`, `start` on `:3321`, the description; 11 packages no file imports removed with `npm uninstall` |
| `test/fixtures/sales-cases.json` | pos-backend `bda66dd` (`contract/sales-cases.json`, B2) | verbatim; the section tests render its `sections` |
| `package-lock.json` | pos-business `a0c0b8c` | `npm uninstall` only: 41 packages removed, 0 changed, 0 added (the I1 report has the list) |

## Every copied file

| File | From | How |
|---|---|---|
| `eslint.config.mjs` | eatinsta-pos-admin `8e87bcb` | changed |
| `next.config.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/app/(app)/layout.tsx` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/app/globals.css` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/app/layout.tsx` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/app/login/page.tsx` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/app/providers.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/auth/auth-screen.tsx` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/components/auth/google-button.tsx` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/components/auth/live-challenge.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/auth/mobile-otp-panel.tsx` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/components/auth/otp-boxes.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/auth/require-auth.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/frame/detail-page.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/shell/page-shell.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/shell/restaurant-switcher.tsx` | pos-business `a0c0b8c` | changed |
| `src/components/shell/sidebar.tsx` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/components/shell/topbar.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/badge.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/button.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/card.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/combobox.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/confirm.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/dialog.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/drawer.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/field.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/floating-field.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/input.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/menu.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/option-highlight.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/segmented.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/select.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/skeleton.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/states.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/table.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/components/ui/tooltip.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/lib/analytics/display.ts` | eatinsta-pos-admin `8e87bcb` | `displayText` and its pattern, taken unchanged out of `src/lib/format.ts` |
| `src/lib/api/client.ts` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/lib/api/endpoints.ts` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/lib/api/types.ts` | eatinsta-pos-admin `8e87bcb` | changed |
| `src/lib/describe-error.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/lib/hooks/countdown.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/lib/hooks/debounce.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/lib/security-headers.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `src/lib/utils.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `test/setup.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `test/utils.tsx` | eatinsta-pos-admin `8e87bcb` | unchanged |
| `vitest.config.ts` | eatinsta-pos-admin `8e87bcb` | unchanged |

What changed in each "changed" file is said in its own header comment.
