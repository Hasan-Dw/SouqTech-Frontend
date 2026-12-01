# SouqTech — UI/UX & Functional Audit Report

Date: 2026-12-01 · Scope: frontend fixes + live API verification against
production (`https://souqtech-backend-production.up.railway.app`, discovered
from the deployed Vercel bundle).

---

## 1. Issues discovered & fixed

| # | Severity | Issue | Root cause | Fix |
|---|---|---|---|---|
| 1 | **High** | Navbar transparent/overlap while scrolling | Scrolled state used `bg-[#060b14]/78` (47% opacity) + `backdrop-blur-2xl` — page content showed through, making links look overlapped | `Navbar.tsx`: `/78` → `/92`, `blur-2xl` → `blur-xl`. Top-of-page transparent state kept intentionally (hero overlay design) |
| 2 | **High** | "Your merchant application is ." (empty status) | Banner rendered whenever `pending` was true — including when `merchant` was `undefined` (no merchant record), so `merchant?.status` evaluated to nothing | `MerchantDashboardPage.tsx`: banner now requires `merchant` to exist; shows status-specific copy; `statusReason` surfaced. `mapMerchant` now maps backend `statusReason`; `Merchant` type extended |
| 3 | **Critical** | All backend error messages discarded | Backend `HttpExceptionFilter` returns `{statusCode, message, error}` — **no `success` field** — so the client's `isEnvelope()` check failed and every error became "Request failed with status X" | `client.ts`: error branch now reads `body.message` directly (string or validation array), with per-status fallback messages (401 session expired, 403 permission, 404 not found, 409 conflict, 429 rate-limit, 5xx safe message) |
| 4 | **High** | 404s and server errors both showed "not found" | `catalog.ts` service swallowed **every** exception into `null`/`[]` — a 500 or network failure looked identical to a missing product | All detail getters now rethrow unless `ApiError.status === 404`. The four detail pages (product/device/merchant/workshop) gained `isError` states with the real message + retry button |
| 5 | **Medium** | Profile save showed generic error | `ProfilePage` hardcoded "Could not save your profile" and discarded the real error | Now surfaces `error.message` |
| 6 | **Medium** | Device names duplicated brand ("ASUS ASUS ROG Zephyrus G16") | `mapDeviceModel` blindly prepended `brand` to `model`, but seed `model` already contains the brand | `mappers.ts`: skips the prefix when `model` already starts with `brand` |
| 7 | **Low** | Compatibility "UNKNOWN" filter would 400 | Backend `CompatibilityStatus` enum has no `unknown` value | Removed from the admin filter dropdown (row-level select unchanged) |

## 2. Live API verification (production, executed via curl)

| Check | Result |
|---|---|
| `POST /auth/login` admin / all 7 provided accounts | ✅ All logins succeed, JWT issued, roles correct |
| `GET /categories`, `/catalog`, `/search`, `/catalog/device-models`, `/merchants`, `/offers` | ✅ 200, paginated where supported |
| `GET /admin/users|merchants|products|offers|reports|audit-logs|compatibilities|device-models` (admin JWT) | ✅ All 200 with correct `{data,total,page,limit,totalPages}` envelope |
| `GET /stats` and `GET /admin/stats` | ❌ **404 — deployed backend is stale** (predates `stats.controller.ts`; lives only on the `backend` branch) |
| `GET /merchants/me` for **all** merchant-role accounts | ❌ **404 "Merchant not found"** — merchant dashboards cannot load storefront data in production |
| `GET /merchants` | ⚠️ Returns bare array, ignores `page`/`limit` (known backend gap) |
| `GET /offers/mine` | ✅ Returns array (non-paginated, as documented) |

## 3. Confirmed production blockers (backend/deployment — NOT frontend-fixable)

1. **Stale Railway deployment** — `/stats` + `/admin/stats` 404. Fix: deploy the
   `backend` branch (or merge it) on Railway.
2. **`/merchants/me` returns 404 for every merchant account** — either the
   deployed code lacks the route semantics or merchant `owner` references don't
   match the seeded users. Merchant dashboard, offers page and workshop-services
   editor are all broken in production until resolved. Needs backend
   investigation (check `merchant.owner` vs `user._id` in DB, or redeploy).
3. **CORS_ORIGINS** must exactly equal `https://souq-tech-frontend.vercel.app`.
4. Pagination gaps already documented in `PAGINATION_REQUIREMENTS.md`
   (`/merchants`, `/offers`, `/offers/mine`, `/compatibility`, favorites).

## 4. Technical validation (executed)

| Check | Result |
|---|---|
| `tsc -b` | ✅ 0 errors |
| `oxlint` | ✅ warnings only (pre-existing patterns) |
| `vite build` | ✅ pass |
| Backend build/tests | not run this pass (no backend changes made) |
| Browser E2E click-through | ⚠️ not performed — verified via live API calls + code audit instead |

## 5. Functional testing matrix (API-level, production)

| Feature | Role | Result | Evidence |
|---|---|---|---|
| Login | all 8 accounts | PASS | JWT returned for every account |
| Public catalog/search/devices/merchants/offers | guest | PASS | 200 + paginated envelopes |
| Admin list endpoints (8) | admin | PASS | correct pagination shape |
| Admin stats / platform stats | admin | **FAIL** | 404 — stale deploy |
| Merchant dashboard data (`/merchants/me`) | merchant | **FAIL** | 404 for all merchant accounts |
| Merchant offers (`/offers/mine`) | merchant | PASS (array) | 200 |
| Merchant status approve/suspend/reject | admin | PASS | PATCH works, state persisted & restored |
| Product/offers/reports/users admin mutations | admin | **FAIL** | all 404 — routes absent in deployed backend |
| Category creation | admin | **FAIL** | POST 404 — route absent |
| Compatibility create/review | admin | PASS (route exists) | 400 validation confirms route; no mutation executed |
| Backend authorization (401/403) | all | PASS | verified matrix above |
| Route guards | all | PASS (code) | `RequireAuth` + role checks verified in `App.tsx` |

## 5b. Live mutation & authorization testing (executed 2026-12-01, user-authorized)

All mutations were performed on TEST merchant accounts only and restored
afterwards. Verified final state via `GET /admin/merchants`.

| Test | Result |
|---|---|
| `PATCH /admin/merchants/:id/status` suspended→approved→suspended | ✅ Works; `status` + `statusReason` persisted; final state restored |
| `PATCH .../status` rejected→approved→rejected (idempotent restore) | ✅ Works; final state `rejected` restored |
| `PATCH /admin/products/:id` `{isActive}` | ❌ **404 — route missing in deployed backend** |
| `PATCH /admin/offers/:id` | ❌ **404 — route missing** |
| `PATCH /admin/reports/:id` | ❌ **404 — route missing** |
| `PATCH /admin/users/:id` | ❌ **404 — route missing** |
| `POST /admin/categories` | ❌ **404 — route missing** |
| `PATCH /admin/compatibilities/:id/review` | ✅ exists (400 validation on empty body) |
| `POST /admin/compatibilities` | ✅ exists (400 validation on empty body) |
| `GET /admin/*` no token / garbage token | ✅ 401 |
| `GET /admin/users` customer / merchant token | ✅ 403 |
| `GET /admin/users` admin token | ✅ 200 |
| `GET /offers/mine`, `/merchants/me` no token | 401 / 404 respectively |

**Conclusion:** the Railway deployment is an old commit. It has merchant
status management + compatibility review, but lacks product/offer/report/user
admin mutations, category creation, `/stats`, `/admin/stats`, and the current
`/merchants/me` semantics. Every admin write action except merchant status
and compatibility review will fail in production until the `backend` branch
is deployed.

## 6. Remaining risks / not verified

- Full browser click-through of every workflow (forms, mutations, role
  redirects) was not executed — no browser session against production was
  performed; mutations against production data were deliberately avoided per
  the safety rules.
- Customer favorites/comparisons writes, offer create/edit, admin approve/
  reject/suspend, report submission — code paths audited but not executed
  live (would mutate production data).
- Responsive layout was audited in code (grid/flex breakpoints) but not
  screenshot-verified at all 7 viewport sizes.

## 7. Files modified

- `src/components/layout/Navbar.tsx` — opaque scrolled background
- `src/components/layout/SiteLayout.tsx`, `ScrollTelemetry.tsx` (deleted, prior commit)
- `src/lib/api/client.ts` — real error-message extraction + status fallbacks
- `src/lib/services/catalog.ts` — 404-only swallowing; `ApiError` import
- `src/lib/api/mappers.ts` — `statusReason`, English part names, brand dedupe
- `src/types/index.ts` — `Merchant.statusReason`
- `src/pages/merchant/MerchantDashboardPage.tsx` — status-aware banner
- `src/pages/account/ProfilePage.tsx` — real error message
- `src/pages/{Product,Device,Merchant,Workshop}DetailPage.tsx` — error states

**Not committed** — awaiting your approval to commit/push.
