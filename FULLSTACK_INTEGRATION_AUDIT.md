# SouqTech — Full-Stack Integration Audit

Date: 2026-11-29
Backend repo: `../SouqTech-backend` (cloned from github.com/Ahmed-Estanboly/SouqTech-backend)

## 1. Frontend architecture (current)

- React 19 + TS + Vite + Tailwind 4 + React Router 7 + Motion/GSAP.
- All 42 routes implemented; every page consumes `src/data/*` mock datasets via
  `catalogService` (`src/lib/services/catalog.ts`) which switches on
  `VITE_USE_MOCKS` through `request()` in `src/lib/api/client.ts`.
- Client state: `useMarketStore` (favorites + compare, persisted),
  `useAuthStore` (fake login against `seedUsers`, persisted),
  `useProfileStore`, `useAdminStore`, `useMerchantStore`, `useUiStore`.
- Types in `src/types/index.ts` are frontend-shaped (slug, image, specs[],
  priceFrom, rating, city enums, etc.) and do NOT match backend payloads.

## 2. Backend architecture

- NestJS 12 + Mongoose 9 + MongoDB Atlas, JWT bearer auth (`{sub, role}`),
  bcrypt, class-validator, global ValidationPipe (whitelist + forbidNonWhitelisted),
  helmet, throttler, Swagger at `/docs`, response envelope
  `{success, data, timestamp}` + flat pagination `{data,total,page,limit,totalPages}`.
- **No `/api` prefix** — controllers mount at root (`/catalog`, `/auth`, ...).
- Roles: `customer | merchant | admin` (lowercase). Frontend also has `workshop`
  role — backend models workshops as `Merchant.type = 'workshop'` instead.
- Enums: merchant status `pending|approved|rejected|suspended`; offer condition
  `new|used|refurbished`; availability `available|unavailable`; offer status
  `active|inactive`; compatibility `confirmed|merchant_reported|community_reported`.
  Frontend uses UPPERCASE variants — mapping layer required.

## 3. Existing backend endpoints

Public:
- `GET /categories`, `GET /categories/:idOrSlug`
- `GET /catalog` (q? no — categoryId, brand, type, sort, page, limit), `GET /catalog/:idOrSlug` (includes active offers + minPrice), `GET /catalog/device-models` (q, brand)
- `GET /merchants`, `GET /merchants/:idOrSlug` (approved only, public fields + activeOfferCount)
- `GET /offers?product=<idOrSlug>` (condition, availability, sort)
- `GET /search` (q, categoryId, brand, type, condition, availability, sort, page, limit)
- `GET /compatibility?deviceModelId=&partId=`, `GET /compatibility/device-models/:id/parts`

Auth:
- `POST /auth/register` (customer only — good, no admin self-registration)
- `POST /auth/login` → `{accessToken, user}`
- `GET /auth/me`, `GET /users/me`

Merchant (JWT):
- `POST /merchants/applications`, `GET /merchants/applications/me`
- `POST /offers`, `PATCH /offers/:id` (ownership + approved checks), `GET /offers/mine`

Admin (JWT + admin role):
- `GET /admin/merchants?status=`, `PATCH /admin/merchants/:id/status`
- `GET/POST /admin/compatibilities`, `PATCH /admin/compatibilities/:id/review`

## 4. Database schemas

- `User`: email, passwordHash, role, status, fullName, phone. No favorites,
  comparisons, addresses, or password-reset fields.
- `Merchant`: owner→User, name/nameAr, slug, description, city, phone, email,
  website, type(store|workshop), status, statusReason. No rating/reviewCount/
  specialties/address fields the frontend shows.
- `Category`: name/nameAr, slug, parent, productTypes. **No comparisonGroup.**
- `Product`: name/nameAr, slug, brand/brandAr, category, type(device|spare_part),
  modelNumber, partNumber, deviceModel, aliases, specifications(Mixed), isActive.
  **No image, rating, or price fields** (price lives on offers).
- `DeviceModel`: brand, family, model, modelNumber, aliases, category, specs.
- `Offer`: product, merchant, price, currency, condition, availability, status,
  quantity, description, contactPhone, url.
- `Compatibility`: part→Product(spare_part), deviceModel, status, source,
  reportedByMerchant, reviewedBy/At, notes.

## 5. Auth system

Solid: bcrypt(10), JWT sign/verify per request via JwtAuthGuard (checks user
still active), RolesGuard, timing-safe dummy hash, throttled login/register.
Gaps: no logout endpoint (stateless JWT — client-side discard is acceptable),
no refresh tokens, no password change, no password reset, no profile update
(`GET /users/me` only), suspended users keep valid tokens until expiry
(guard re-checks status each request — actually OK since it loads user).

## 6. Missing backend functionality (must implement)

- `PATCH /users/me` profile update; `POST /users/me/password` change password.
- Password reset: `POST /auth/forgot-password`, `POST /auth/reset-password`
  (hashed token + expiry; dev-mode token return when no mailer).
- Favorites: `GET/PUT/DELETE /users/me/favorites` (store product ids on User or
  separate collection).
- Comparisons: `comparisonGroup` on Category + `POST /comparisons/validate`
  (or `/comparisons`) enforcing same comparison group; optional saved lists.
- Merchant self-service: `GET /merchants/me`, `PATCH /merchants/me` (own
  approved/pending profile), `GET /merchants/me/services` + CRUD for workshop
  services (add `services` subdocument or collection).
- Public stats: `GET /stats` (products, merchants, offers counts).
- Admin: `GET /admin/users`, `PATCH /admin/users/:id` (role/status);
  `GET /admin/products` + `PATCH /admin/products/:id` (isActive);
  `GET/POST/PATCH /admin/categories`, `GET /admin/device-models`,
  `GET /admin/offers` + `PATCH /admin/offers/:id` (status moderation);
  reports + audit logs (minimal: audit log on admin mutations).
- `GET /catalog/device-models/:id` detail for device finder page.
- Price history: no offer history exists — replace PDP chart with offer spread
  or implement lightweight snapshot (decide: drop chart, show offer table only).

## 7. Frontend features with NO backend equivalent

- Workshops directory/detail (map to `Merchant.type='workshop'` + services).
- Spare-parts page (map to `GET /catalog?type=spare_part` + `/search`).
- Device finder (map to `/catalog/device-models` + `/compatibility/.../parts`).
- Ratings/reviews, responseTime, warrantyMonths, deliveryDays, district,
  coordinates, images — not in backend; must be removed from UI or derived.
- Admin reports, audit logs UI, feature flags — need minimal backend or removal.
- Merchant "products" CRUD — backend model is canonical Product + Offer;
  merchants create offers for existing products, not new canonical products
  (unless we allow merchant product creation — out of scope; adapt UI).

## 8. Integration incompatibilities

- API prefix: frontend expects `/api/v1`; backend mounts at root → set
  `VITE_API_BASE_URL=http://localhost:3000`.
- Response envelope `{success,data}` must be unwrapped in client.
- Enum casing differs (UPPER vs lower) — map in service layer.
- Frontend `Offer` shape (`deliveryDays`, `warrantyMonths`, `verified`,
  `availability: IN_STOCK...`) vs backend (`quantity`, `condition`,
  `availability: available|unavailable`, `status`) — full remap needed.
- Product images: none in backend → deterministic monogram/gradient visual.
- `forbidNonWhitelisted` — only send documented params.

## 9. Mapping plan (frontend feature → backend)

| Feature | Backend |
|---|---|
| Product list/detail | `GET /catalog`, `GET /catalog/:idOrSlug` |
| Search/filters | `GET /search` |
| Categories | `GET /categories` |
| Compare | client list + `POST /comparisons` validation (new) |
| Favorites | `users/me/favorites` (new) |
| Merchants | `GET /merchants[/:slug]` |
| Merchant offers on PDP | `GET /offers?product=` or embedded in catalog detail |
| Workshops | `GET /merchants?type=workshop` (extend filter) + services (new) |
| Device finder | `GET /catalog/device-models` + `GET /compatibility/device-models/:id/parts` |
| Device detail | new `GET /catalog/device-models/:id` + compatibility |
| Spare parts | `GET /catalog?type=spare_part` / `GET /search?type=spare_part` |
| Auth | `POST /auth/register|login`, `GET /auth/me` |
| Profile | `PATCH /users/me` (new) |
| Merchant apply/status | `POST /merchants/applications`, `GET .../me`, admin status |
| Merchant dashboard | `GET /offers/mine`, `PATCH /offers/:id`, `GET/PATCH /merchants/me` |
| Admin | `admin/*` endpoints (extend) |

## 10. Security notes

- Backend authz is solid (server-side roles + ownership checks on offers).
- Bearer JWT in localStorage → XSS exposure; acceptable for this stage,
  document it. No secrets in frontend env.
- Must add: admin cannot be self-registered (already enforced — register
  forces `customer`), merchant approval gate on offers (exists), suspended
  merchant offers hidden (exists), comparison group validation (to add),
  ownership on all merchant mutations (exists for offers; add for profile).
