# SouqTech Frontend — QA & Improvement Report

Scope: backend-driven pagination, filter-dropdown styling, Vercel routing/404s,
and a full audit of routes, APIs and build health. All changes are frontend-only;
no backend business logic was modified.

---

## 1. Pagination

### Architecture added

- **`src/components/common/Pagination.tsx`** (new) — reusable, accessible
  (`<nav aria-label="Pagination">`, `aria-current`, `aria-label` on every
  control, native `<button>` keyboard support) pagination bar:
  first/previous/page-numbers-with-ellipsis/next/last, active-page styling,
  optional rows-per-page selector, total count, disabled states while a fetch
  is in flight.
- **`src/lib/hooks/useDebouncedValue.ts`** (new) — 350 ms debounce used for all
  admin search inputs so typing does not fire a request per keystroke.
- All paginated React Query hooks now use `placeholderData: (p) => p` so page
  transitions keep the previous page visible instead of flashing skeletons.

### Public marketplace

| Section | Endpoint | Params sent | Status |
|---|---|---|---|
| Product catalog (`/products`) | `GET /catalog` or `GET /search` | `page`, `limit=12`, `q`, `categoryId`, `brand`, `sort`, `availability` | ✅ Implemented — page state lives in the URL (`?page=`), filters reset `page` to 1, search/category/brand/availability/sort all compose with pagination. `/search` is used whenever `q` or `availability` is present because `/catalog` does not accept those params (verified in `SearchQueryDto`/`CatalogQueryDto`). |
| Product search (navbar overlay) | `GET /search?q=&limit=20` | bounded preview, intentionally not paginated | ✅ unchanged |
| Merchant directory (`/merchants`) | `GET /merchants` | — | ⚠️ Backend returns a **bare array** and ignores `page`/`limit` (`findPublic` only reads `type`). Per requirements, frontend-only slicing was NOT added. **Backend change required** to paginate (see §7). |
| Workshops (`/workshops`) | `GET /merchants?type=workshop` | — | ⚠️ Same as above — array endpoint. |
| Merchant offers / product offers | `GET /offers?product=|merchant=` | — | ⚠️ Array endpoint, bounded per entity. Backend change required for pagination. |
| Device models (`/device-finder`, `/admin/devices`) | `GET /catalog/device-models` | `page`, `limit`, `q`, `brand` | ✅ `/admin/devices` now paginates via new `useDeviceModelsPage`. Public finder remains a selector list (bounded `limit=100`). |
| Spare parts, device detail, workshops detail | array endpoints | — | ⚠️ Not paginated — backend returns arrays; documented. |

**Sort mapping note:** the backend `ProductSort` enum only supports
`relevance | price_asc | price_desc | newest`. The UI's `name` and `rating`
sorts are applied to the current page client-side (documented in code); the
other three map 1:1. **Availability** is binary on the backend
(`available`/`unavailable` at offer level); the UI's four states map as
`OUT_OF_STOCK → unavailable`, everything else → `available`.

### Admin dashboard — all list endpoints now paginated (limit 20, audit logs 50)

| Page | Endpoint | Server-side params now used |
|---|---|---|
| Users | `GET /admin/users` | `q` (debounced), `role`, `page`, `limit` |
| Merchants | `GET /admin/merchants` | `status`, `page`, `limit` |
| Merchant applications | `GET /admin/merchants` | `status`, `page`, `limit` |
| Products | `GET /admin/products` | `q` (debounced), `isActive`, `page`, `limit` — filtering moved server-side |
| Offers | `GET /admin/offers` | `status`, `page`, `limit` |
| Reports | `GET /admin/reports` | `status`, `page`, `limit` |
| Audit logs | `GET /admin/audit-logs` | `page`, `limit` |
| Compatibility | `GET /admin/compatibilities` | `status`, `page`, `limit` |
| Devices | `GET /catalog/device-models` | `q` (debounced), `page`, `limit` |

Page resets to 1 on every filter/search/sort change (handled in event
handlers — no effect-driven state resets). URL query params are used on the
public catalog; admin pages keep filter state in component state (consistent
with existing design).

### Customer / merchant areas

- Favorites, saved comparisons, `/offers/mine`, merchant applications — all
  return plain arrays from the backend; **no pagination added** (would
  require backend contract changes first).

### Bug fixed while auditing

`adminService.getMerchants()` requested `ApiMerchant[]` but
`GET /admin/merchants` returns `PaginatedResult` — the interceptor returns
`{data,total,...}` and `.map()` on it would throw at runtime. Both admin
merchant pages were effectively broken. Now returns `Paginated<ApiMerchant>`
and both pages consume `result.data` + `Pagination`.

Also fixed: the compatibility filter offered an `UNKNOWN` status the backend
enum rejects (would 400); removed from the filter dropdown.

---

## 2. Dropdown refinement

**Root cause:** all filter dropdowns are native `<select>` elements. The
closed control was already dark-themed, but the **open option list is
rendered by the OS** and defaulted to a white background.

**Fix (`src/index.css`, base layer):**

```css
select { color-scheme: dark; }
select option { background: var(--color-deep); color: var(--color-frost); }
select option:checked { background: var(--color-electric); color: #fff; }
```

This uses existing design tokens (`--color-deep` #0c1424 surface,
`--color-frost` text, `--color-electric` selection) — no new colors, no
redesign, applies to every `<select>` in the app including portal-free native
popups, the new pagination row-size selector, and all admin/merchant filter
dropdowns. No Radix/shadcn dropdown primitives exist in the project, so no
portal content needed restyling.

---

## 3. Vercel routing / 404s

**Verified against production** (`curl`):

| URL | Status |
|---|---|
| `https://souq-tech-frontend.vercel.app/` | 200 |
| `/products`, `/login`, `/admin/dashboard`, `/definitely-not-a-route` | **404** |

**Root cause:** no `vercel.json` existed, so Vercel served only the literal
filesystem — every client-side route 404'd on direct access/refresh (the
React Router `*` NotFound page could never render).

**Fix:** created `vercel.json`:

```json
{ "framework": "vite",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

Vercel resolves existing static files (`/assets/*`, `/media/*`,
`/favicon.svg`) before rewrites, so assets are unaffected; there are no
serverless functions or backend routes in this project to protect. **Requires
a Vercel redeploy to take effect** — not yet live-verified.

---

## 4. Full website testing

Executed locally (no live MongoDB/backend available in this environment, so
runtime API testing was limited to contract verification against backend
source):

- **Routes discovered:** 40+ routes in `App.tsx` — all defined, wildcard
  `*` route renders `PlaceholderPage` (intended Not Found). Direct-access
  correctness now depends on the `vercel.json` redeploy (§3).
- **Route guards:** `RequireAuth` verified in code — `/account/*` requires a
  session, `/merchant/*` requires `merchant` role, `/admin/*` requires `admin`
  role; wrong roles redirect via `roleHome()`.
- **Pagination requests:** verified param names against backend DTOs
  (`page`, `limit`, `q`, `categoryId`, `brand`, `type`, `sort`, `status`,
  `isActive`, `availability`, `entityType`, `actorId`) — all match; enum
  casing verified lowercase where required.
- **Not executed:** live browser click-through of every workflow, auth flows
  against a running backend, and responsive-viewport screenshots — these need
  a deployed backend + seeded DB. No test is claimed as passed that was not
  run.

---

## 5. API & network audit

- Contract re-verified endpoint-by-endpoint against
  `SouqTech-backend/src/**` controllers/DTOs (the repo's
  `docs/api-contract.md` was not present; controllers are the source of truth).
- Previously reported production issues (`/stats` 404, CORS errors,
  `/offers?product=` empty param, hardcoded product slug) were fixed in the
  prior session and remain in the working tree (`CompareSection.tsx`,
  `useCatalog.ts`, `catalog.ts`).
- Frontend `.env` still points at `http://localhost:3000`; production requires
  `VITE_API_BASE_URL=https://<railway-domain>` set in Vercel project env vars.

---

## 6. Technical validation

| Check | Result |
|---|---|
| `tsc -b` (TypeScript) | ✅ 0 errors |
| `oxlint` | ✅ pass — warnings only, all pre-existing patterns (reactbits refs, fast-refresh exports); the two exhaustive-deps warnings introduced during the pass were fixed |
| `vite build` | ✅ pass (~1.7 MB bundle, existing chunk-size warning only) |
| Unit/integration/Playwright tests | ⚠️ none exist in the project — not run |
| Secrets scan | ✅ no credentials added; `.env` untouched |

---

## 7. Remaining issues

**Frontend (fixed here, pending deploy):**
- `vercel.json` must be deployed for deep links to stop 404ing.
- `VITE_API_BASE_URL` must be set to the Railway domain in Vercel env vars.

**Backend changes required (documented, not implemented — out of scope):**
1. `GET /merchants` — accept `page`/`limit` (DTO already has them; service
   ignores them) or formally document the array contract.
2. `GET /offers`, `GET /offers/mine`, `GET /compatibility?partId=`,
   `GET /users/me/favorites`, `GET /users/me/comparisons` — add pagination or
   a `limit` cap if these collections can grow large.
3. `GET /admin/offers` and `GET /admin/audit-logs` — no free-text `q` param;
   the admin UI filters the current page client-side for offers and audit
   logs (backend supports only `status`/`merchantId` and
   `entityType`/`actorId` respectively).
4. `ProductSort` — `name`/`rating` sorts unsupported; UI sorts the current
   page only for those two options.
5. Brand facet — the catalog has no `/brands` or facets endpoint; the
   products page fetches `GET /catalog?limit=100` once (cached 5 min) to
   populate the brand dropdown. A lightweight facets endpoint would be better.

**Infrastructure:**
- CORS_ORIGINS on Railway must exactly match the Vercel origin; backend must
  run the `backend` branch containing all new controllers; `trust proxy`
  recommendation from the earlier audit still applies.
