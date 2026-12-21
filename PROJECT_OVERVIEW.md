# WAYPOINT — Internal Project Overview

> Source audit snapshot: 21 December 2026. This document describes code inspected in `client/` and sibling `server/`; it does not assert that an unexecuted workflow has been manually verified. No environment values are included.

## Executive summary

WAYPOINT is a Tunisia-oriented marketplace for discovering scheduled intercity rides and delivery capacity. Providers publish route listings; customers browse routes on a map and can contact a provider by phone or WhatsApp. The code implements a substantial web UI, Express/MongoDB API, cookie-based access and refresh sessions, listing CRUD, provider profile, contact-event analytics, admin endpoints, and trip-report confirmation logic.

The main product journey is only partly connected end to end. Discovery/search and provider listing management call the API. The public home search form does not submit its values into discovery in the inspected code. Trip reporting/confirmation and admin functions have backend routes but no corresponding user interface found. Subscription records and trial gating exist, but there is no payment integration or customer-facing subscription purchase flow. Profile photo upload is coded against Cloudinary, but its environment variable names are absent from the supplied client example. No test suite or test script is declared; several PowerShell/manual utilities and seed/maintenance scripts exist.

Deployment readiness is unverified. The frontend expects `NEXT_PUBLIC_API_URL` as an Axios base URL, while backend CORS uses `CLIENT_URL`; the checked-in example files do not document `CLIENT_URL`, and the backend requires `CSRF_SECRET` at runtime when issuing CSRF tokens. Separate frontend/backend origins also need cookie and CSRF behavior checked in the actual deployment.

## Product and business understanding

### Problem and audience

The product aims to make existing transport capacity discoverable: drivers/providers can advertise a trip between Tunisian locations, and customers can find a ride or arrange delivery using that route. Evidence includes the landing-page copy and search UI, `Listing.serviceType` (`ride`/`delivery`), Tunisia-constrained location autocomplete, and route listing forms. Likely user groups represented in code are customers, individual driver/courier providers, company providers, and administrators.

### Roles

| Role | Evidence and current capabilities |
|---|---|
| Customer | Can register/login, browse public active listings, and initiate a tracked provider contact. Backend trip-report routes permit a customer participant to report/confirm/dispute, but no customer trip UI was found. |
| Provider | Can create, view, edit/status-change, and delete owned listings; edit provider profile; see contact statistics. Role types are `driver`, `courier`, `company`. |
| Admin | Backend-only user/listing management, verification, stats, and subscription-duration endpoints. No admin frontend page found. |

### Journeys supported by code

1. **Customer discovery:** landing page presents a search form; `/discover` retrieves listings with optional origin/destination/date/service type and displays selectable routes on a MapLibre map. Location suggestions come from a Next route proxy. The landing search form appears not to navigate or submit to discovery, so the conversion from home search to results is incomplete.
2. **Customer contact:** selecting a listing exposes contact actions. `POST /api/listings/:id/contact` records a contact event and returns provider phone; frontend handles unauthenticated users by opening auth UI. The contact action is a lead handoff, not an in-platform booking/payment.
3. **Provider onboarding:** registration can choose provider role/type; profile is edited later. A first listing publication starts a 30-day trial if no trial was recorded.
4. **Provider operations:** provider dashboard, listings table with local search/filter, create/edit modal, status controls, profile and settings. Listing form requests route geometry/distance/duration from ORS through Next handlers.
5. **Trip closeout (backend-only):** a party can report a transaction only after a recorded contact; the other party confirms or disputes. Confirmation increments provider `completedTrips`. There is no surfaced trip inbox or route UI.

### Business model evidence

Subscription/trial fields and backend logic are implemented: first listing creation starts a 30-day trial, public listings are limited to providers with a current trial or `paidUntil`, and admin can extend paid time by months. Expired providers are rejected from listing creation with 402. A payment processor, checkout, billing portal, renewal automation, and provider subscription UI were not found. Therefore monetization is represented by gating/admin data, not a complete paid business flow. `expire-trial.js` is separately present and requires inspection before operational use; database query execution at startup is not evidenced.

### Tunisian market fit evidenced in code

Phone validation requires `+216` plus eight digits; autocomplete sends country boundary `TN`; UI examples and seed data reference Tunisian cities and Tunis/Sousse coordinates; dates are formatted for `Africa/Tunis` in listing display utilities. Arabic/French localization, local payment support, legal/compliance treatment, and real-world operational coverage were not verified.

## Architecture

```mermaid
flowchart LR
  Browser[Next.js / React browser UI]
  Next[Next.js app and route handlers]
  API[Express API]
  DB[(MongoDB)]
  ORS[OpenRouteService / Pelias]
  Tiles[OpenFreeMap tiles]
  Cloud[Cloudinary upload API]
  Browser -->|Axios, cookies, CSRF| API
  Browser -->|same-origin autocomplete and directions| Next
  Next -->|server-side key| ORS
  Browser -->|map style and tiles| Tiles
  Browser -->|unsigned preset upload| Cloud
  API --> DB
```

**Frontend request flow:** UI component → `services/*` or `hooks/use-routes.ts` → Axios instance (`lib/axios-config.tsx`, `NEXT_PUBLIC_API_URL`, credentials) → Express endpoint → controller → Mongoose model → JSON response. Map autocomplete and routing use same-origin Next route handlers and then call ORS server-side.

**Authentication flow:**

```mermaid
sequenceDiagram
  participant U as Browser UI
  participant N as Axios client
  participant A as Express API
  participant M as MongoDB
  U->>N: POST /auth/login (or register)
  N->>A: GET /auth/csrf, then POST with cookie + X-CSRF-Token
  A->>M: verify user / create session record
  A-->>U: HttpOnly access and refresh cookies + user JSON
  U->>A: protected request with cookies
  A->>M: verify user and active session family
  A-->>U: response
  U->>A: POST /auth/refresh when access check returns 401
  A->>M: rotate hashed refresh token/session
  A-->>U: replacement cookies
```

**Database relationships:**

```mermaid
erDiagram
  USER ||--o{ LISTING : publishes
  USER ||--o{ SESSION : has
  LISTING ||--o{ CONTACT_EVENT : receives
  USER ||--o{ CONTACT_EVENT : customer_or_provider
  LISTING ||--o{ TRIP : references
  USER ||--o{ TRIP : provider_customer_reporter
```

## Frontend audit (`client/`)

### Stack and structure

Next.js **16.4.6** App Router, React **19.3.0**, TypeScript (`strict`), Tailwind CSS **4.3.3** plus custom CSS, Axios, TanStack Query 5, Motion 14, MapLibre GL 6, D3 geo/topojson/world-atlas, Lucide icons. Root layout loads Geist fonts, global styles, `AuthProvider`, and a Query client. Relevant Next 16 client-component guidance was read from `node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-client.md`. `next.config.ts` enables cache components and partial prefetching, and configures Tailwind Turbopack CSS loader.

| Route | Purpose and verified behavior | Assessment |
|---|---|---|
| `/` | Marketing hero and search form; animated headline/illustrative map. Search form state exists; no result navigation/data submission found. | Presentational / partial |
| `/discover` | Lists/filter searches, route selection, route detail/map and ORS route calculation. Uses React Query listing hook. | Connected, integration-dependent |
| `/login` | Login modal/form, calls auth service, writes user to context. | Connected |
| `/register` | Registration modal with customer/provider account type and provider-specific fields. | Connected |
| `/provider` | Guarded provider overview and listing-derived summary. | Connected, frontend guard plus API protections |
| `/provider/routes` | Fetches own listings, local filters, create/edit, status update, delete. | Connected |
| `/provider/profile` | Reads/writes profile; uploads image direct to Cloudinary. | Partially integrated; config-dependent |
| `/provider/settings` | Password change, sign out current/all sessions. | Connected |

Route groups `(customer)`, `(auth)`, `(provider)` organize layouts without appearing in URLs. Provider layout/nav exists; provider subpage page components mostly compose their component. Customer layout/nav is shared. `ProviderAuthGuard` provides a client-side role gate; server remains authoritative via middleware.

### Shared code and features

- `contexts/AuthContext.tsx`: bootstraps `/auth/me`, retries refresh after 401, stores user in React state; signout clears state even if request fails.
- `lib/axios-config.tsx`: credentialed Axios and in-memory CSRF token fetched lazily for POST/PUT/PATCH/DELETE.
- `services/auth.ts`, `services/routes.ts`: API wrapper functions. `lib/listings.ts` separately implements listing read/format/mapping behavior, overlapping with `services/routes.ts` and `types/route.ts`.
- `hooks/use-routes.ts`: React Query wrapper for listing search.
- `app/api/locations/autocomplete/route.ts`: bounds Pelias autocomplete to Tunisia; validates query length and coordinates. It logs a truncated external response body, which may expose location search data in deployment logs.
- `app/api/routes/directions/route.ts`: validates coordinate bounds and calls ORS driving-car shortest route; returns geometry/distance/duration.
- MapLibre map implementations are duplicated for customer and provider with parallel style/marker/selected-route modules. Public map style uses OpenFreeMap tiles.
- Forms have local required checks and visible loading/error states in auth, create listing, profile, settings and route screens. Server-side Mongoose validation is the final field validation for listing/user writes. No automated test files or test script were found.

### Upload and configuration

`ProviderProfile.tsx` directly posts a selected image to `https://api.cloudinary.com/v1_1/${cloudName}/image/upload` using a preset. It reads `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`; image URL is saved in provider profile. This is a browser unsigned-preset upload design, not a backend upload. It is present in client code but absent from the supplied `client/.env.example`, so setup documentation is incomplete.

### Page state and concerns

The UI is interactive and designed responsively (Tailwind breakpoints, mobile navigation/table treatments), but no browser session was run. Functional status here means source paths are wired, not runtime success. No dedicated customer booking, payment, trip history, admin UI, reviews, in-app messaging, notification center, or settings were found. Provider dashboard’s contact stats integration should be inspected carefully: the backend exposes `/api/contact-stats`, but frontend references to it were not found in the scanned UI. Static animated map/hero visuals do not represent live trips.

Suspicious/maintenance candidates include duplicate listing types/mapping helpers (`lib/listings.ts` vs `services/routes.ts`/`types/route.ts`), two map implementations and styles, a `hooks/use-routes.ts` wrapper, potentially unused `use-routes`/utility exports, and imported dependencies whose actual usage should be confirmed before pruning. No dependency was removed or changed.

## Backend audit (`server/`)

### Runtime and startup

Node.js CommonJS, Express **5.3.0**, Mongoose **9.12.1**, bcryptjs, jsonwebtoken, cookie-parser, cors and dotenv. Entry point is `server/server.js`: dotenv, CORS, JSON/cookie parsing, `connectDB()`, health/CSRF handlers, global CSRF middleware for unsafe methods, route mounting, then listen on `PORT || 5000`. `connectDB()` is called without awaiting it before listen; inspect startup behavior under database outage. Scripts: `dev` (nodemon), `start` (node), `dev:all` (concurrently frontend/backend). No lint/test/build scripts declared for server.

Architecture: `routes/` → `controllers/` → Mongoose `models/`; `middleware/Auth.js`; `utils/tokens.js`, `utils/csrf.js`; `services/session.service.js`; DB connection in `config/DB.js`. Most controllers use try/catch and JSON errors, but many return raw `error.message` to clients. No central error middleware or general request schema validation library was found.

### Verified API inventory

All endpoints are mounted beneath `/api`. CSRF applies globally to unsafe methods; protected routes additionally require the indicated auth.

| Method | Endpoint | Purpose | Authentication | Authorization | Status |
|---|---|---|---|---|---|
| GET | `/api/health` | Health response | No | — | Implemented |
| GET | `/api/auth/csrf` | Issue signed CSRF token/cookie | No | — | Implemented |
| POST | `/api/auth/register` | Register customer/provider and start session | No | — | Implemented |
| POST | `/api/auth/login` | Login by email/username | No | — | Implemented |
| POST | `/api/auth/refresh` | Rotate refresh session | Refresh cookie | — | Implemented |
| POST | `/api/auth/logout` | Revoke current token family | Cookie if present | — | Implemented |
| POST | `/api/auth/logout-all` | Revoke all user sessions | Yes | Any authenticated user | Implemented |
| GET | `/api/auth/me` | Current user and subscription state | Yes | Any authenticated user | Implemented |
| POST | `/api/auth/change-password` | Verify/update password; revoke other sessions | Yes | Any authenticated user | Implemented |
| GET | `/api/users` | List users | Yes | Admin | Implemented, no frontend found |
| GET | `/api/users/:id` | Read user | Yes | Admin | Implemented, no frontend found |
| PUT | `/api/users/:id` | Update user | Yes | Admin | Implemented, no frontend found |
| DELETE | `/api/users/:id` | Delete user | Yes | Admin | Implemented, no frontend found |
| GET | `/api/listings` | Public search active eligible listings | No | — | Implemented |
| GET | `/api/listings/my` | Current provider listings | Yes | Provider | Implemented |
| GET | `/api/listings/:id` | Read eligible listing | No | — | Implemented |
| POST | `/api/listings` | Create listing/start trial | Yes | Provider | Implemented |
| PUT | `/api/listings/:id` | Update owned listing/status | Yes | Owner provider or admin | Implemented |
| DELETE | `/api/listings/:id` | Delete listing | Yes | Owner provider or admin | Implemented |
| POST | `/api/listings/:id/contact` | Record contact and return provider phone | Yes | Any authenticated role (controller rules) | Implemented |
| GET | `/api/providers/profile` | Read own provider profile | Yes | Provider | Implemented |
| PUT | `/api/providers/profile` | Update own provider profile | Yes | Provider | Implemented |
| GET | `/api/contact-stats` | Provider contact counts | Yes | Provider | Implemented, frontend usage not found |
| GET | `/api/admin/stats` | Admin counts/metrics | Yes | Admin | Implemented, no frontend found |
| GET | `/api/admin/listings` | Admin listing query | Yes | Admin | Implemented, no frontend found |
| DELETE | `/api/admin/listings/:id` | Admin remove listing | Yes | Admin | Implemented, no frontend found |
| PUT | `/api/admin/users/:id/verify` | Set provider verification | Yes | Admin | Implemented, no frontend found |
| PUT | `/api/admin/users/:id/subscription` | Set paid-until by months | Yes | Admin | Implemented, no frontend found |
| POST | `/api/trips/report` | Report contacted listing transaction | Yes | Provider/customer | Implemented, no frontend found |
| PATCH | `/api/trips/:id/confirm` | Other party confirms report | Yes | Provider/customer participant | Implemented, no frontend found |
| PATCH | `/api/trips/:id/dispute` | Other party disputes report | Yes | Provider/customer participant | Implemented, no frontend found |

Next route handlers (separate from Express): `POST /api/routes/directions` and `GET /api/locations/autocomplete`. They require no application auth/CSRF, although they validate input and keep ORS key server-side.

### Data models and rules

| Model | Fields and constraints | Relationships/indexes |
|---|---|---|
| `User` | Required first/last name, unique username/email, required DOB and Tunisian `+216` telephone, required password (min 8); role customer/provider/admin; active/suspended status; providerType driver/courier/company; verification state; nested trial/paid dates; vehicle type/details; rating/review/trip counters; picture, description, business name; timestamps. Telephone/password excluded from default query projection. Password hashes with bcrypt cost 10 on save. | Unique indexes from `userName` and `email`; referenced by listings, sessions, contact events, trips. |
| `Listing` | Required provider, serviceType ride/delivery, origin/destination, departure date/time, nonnegative price; ride requires seats; delivery requires max weight and capacity; optional duration, lat/lng origin/destination, GeoJSON LineString, notes max 500; status active/paused/full/expired; timestamps. | Provider ref; compound `{origin,destination,departureDate}` index. |
| `Session` | Required user, unique SHA-256 refresh token hash, family ID, expiry; revoked/replaced metadata, last-used, user-agent/IP; timestamps. | User/family indexes; TTL index on expiry (auth also checks explicit expiry). |
| `ContactEvent` | Required listing/provider/customer refs, method whatsapp/call, timestamps. | Provider-createdAt, listing, customer-listing-method-createdAt indexes. |
| `Trip` | Required listing/provider/customer refs, service type ride/delivery, status reported/completed/disputed, report/confirmation/completion/dispute metadata, timestamps. | Provider-status and customer-status indexes; unique listing+customer. |

Listing search exact-matches origin and destination case-insensitively (escaped regex), optional date/type, and only active listings from active providers with a current trial or paid date. Create filters request body to allowed fields. Update/delete check ownership/admin. There is no seat/capacity reservation transaction or decrement path in inspected listing logic. Contact is a lead event and returns telephone; duplicate event counting rules are in the contact controller. Trip report requires a contact event and only the other participant can resolve it.

Potential consistency gaps: trip confirmation updates Trip then increments User in a separate operation, so failure between writes can desynchronize counters; listing deletion does not cascade related contact/trip records; a provider can report a customer ID after prior contact, while report path’s participant constraints need manual review for customer identity correctness. Trial start happens after listing insert, so a failure saving the user could leave listing without trial state. Exact date handling is UTC-based in query while presentation uses Tunisia timezone.

## Authentication and security

- Registration validates provider type when requested; Mongoose enforces core schema requirements and unique email/username. Password hash is bcrypt cost 10.
- Login checks email/username and password; suspended users rejected. `utils/tokens.js` signs short-lived 15-minute access JWT; refresh token is random and only its SHA-256 hash is stored. Session service rotates refresh tokens and tracks a session family, with reuse/revocation handling.
- Access and refresh cookies are HttpOnly, `sameSite: lax`, and `secure` in production. Access and refresh cookie lifetime follows token/session constants. `protect` verifies JWT, active user and non-revoked unexpired DB session. Role middleware enforces backend role boundaries.
- CSRF uses a signed random token in an HttpOnly cookie and requires matching `X-CSRF-Token`, exact Origin, and signature on unsafe methods. Axios gets token from `/auth/csrf` and keeps it in memory. CSRF secret must be at least 64 characters or token issue throws.
- Logout revokes token family; logout-all revokes all; password change revokes other session families. Frontend provider guard improves navigation UX but is not the security boundary.

Risks/limits: cookie auth across independently hosted frontend/API requires deliberate same-site/domain/secure/CORS configuration. `CLIENT_URL` is read by server but absent from `.env.example`; default localhost origin will reject production unsafe requests. Axios `NEXT_PUBLIC_API_URL` must include a compatible base path/origin. No rate limiting, login lockout, email verification, password reset, explicit CSP/security-header setup, or request-wide validation/error policy was found. CORS is single-origin configured and credentialed. Several controllers expose raw Mongoose/error text. CSRF GET response returns token in JSON as well as cookie by design; protect logs/transport accordingly. Check proxy trust/IP correctness before relying on stored IP metadata. These are source-level observations, not penetration test results.

## External integrations and environment

| Integration | Use/location | Environment names | Requirement/status |
|---|---|---|---|
| MongoDB/Mongoose | `server/config/DB.js`; users, listings, sessions, contacts, trips | `MONGODB_URI` | Required for API data/auth. Atlas is compatible by URI, but no Atlas deployment was verified. |
| ORS/Pelias | Next route handlers for geocoding/autocomplete and directions | `ORS_API_KEY` | Required for autocomplete and route calculation; listing browsing can still work without map calculations. Server-side key use. |
| Map tiles | MapLibre style URL in both map-style modules | none | Public OpenFreeMap style URL; availability/terms/network not verified. |
| Cloudinary | Browser direct profile image upload in `ProviderProfile.tsx` | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Optional for profile photo; upload code implemented, setup absent from client example. Public preset needs Cloudinary restrictions. |
| Client/API origin | Axios API base; Express CORS allow-origin | `NEXT_PUBLIC_API_URL`, `CLIENT_URL` | Required for client/server communication and cross-origin cookies; only first appears in client example, second absent in server example. |
| Auth/CSRF | JWT, refresh sessions and signed CSRF | `JWT_SECRET`, `JWT_EXPIRES_IN`, `CSRF_SECRET`, `NODE_ENV` | Backend `.env.example` names JWT and CSRF settings; CSRF runtime requires strong configured secret. |
| Server | Express listen | `PORT` | Optional, defaults to 5000. |

`JWT_EXPIRES_IN` appears in server example; token code’s access lifetime is fixed at 15 minutes, so verify whether this variable is used elsewhere before treating it as effective. No Stripe/payment integration was found. `client/.env.local` and `server/.env` exist but their values were deliberately not read or printed.

## Development, build and deployment

- Install independently with `npm install` in `client/` and `server/` (lockfiles exist). Do not commit real env files.
- Frontend: `npm run dev`, `npm run build`, `npm run start`, `npm run lint` from `client/`.
- Backend: `npm run dev` or `npm start` from `server/`; `npm run dev:all` starts both from server package context.
- No test script is declared in either package. No automated test suite was found in the source inventory. Audit did not run build/lint or start services.
- Vercel can host the Next app and route handlers in principle, but Node-compatible Express deployment needs a separate service or explicit adapter; no deployment config proves setup. Render can host Express; configure allowed `CLIENT_URL`, secrets, port and MongoDB network access. Cross-origin cookie/CSRF behavior and domain topology must be tested. MongoDB Atlas is plausible but credentials/network rules are not verified. No CI, Docker, infrastructure-as-code, health probe integration, or production deployment config was found.
- The frontend `api` base URL is not given a fallback; unset/incorrect `NEXT_PUBLIC_API_URL` breaks API calls. Next proxy routes are same-origin and do not use that variable. Production cookie secure behavior depends on `NODE_ENV` on backend. There is no explicit fallback/static mock for missing ORS.

## Feature status matrix

| Feature | Status | Evidence | Remaining work |
|---|---|---|---|
| Marketing home and responsive UI | Partially implemented | Customer home, hero, animated components | Wire search submission; confirm real device/browser behavior |
| Customer registration/login/logout | Implemented in code | Auth forms/services/context and server controllers | Manual end-to-end, cookie and deployment-origin verification |
| Role authorization | Implemented | Provider guard plus backend middleware | Review all APIs and deployment cookies |
| Location autocomplete | Implemented, external-service dependent | Next route handler, TN boundary | Verify key/quota/provider behavior; remove verbose response logging |
| Listing discovery/map | Implemented, integration-dependent | Discover page, query hook, listing API, MapLibre | Verify full API connectivity, empty/error/mobile states |
| Provider listing CRUD/status | Implemented | ProviderRoutes, modals, controllers | Runtime/manual validation, concurrency and date edge cases |
| Ride and delivery listing types | Implemented | Schema/form conditional requirements | Booking/capacity fulfillment is absent |
| Direct provider contact | Implemented as lead tracking | Contact endpoint and UI | Confirm privacy/consent and count semantics |
| Provider profile editing | Implemented | Profile endpoint/controller and page | Validate fields and image integration in deployment |
| Cloudinary image upload | Partially implemented | Direct upload code | Supply config names, restrict preset, test failures/size/types |
| Provider overview/contact analytics | Partially implemented | Overview derives listing totals; contact stats API exists | Frontend contact stats wiring not located |
| Password change/session management | Implemented in code | Settings component and auth endpoints | Verify UX and token revocation scenarios |
| Trial/subscription gating | Partially implemented | User state, listing create/search filters, admin duration route | Billing/renewal/provider UI absent; verify expiration script |
| Admin dashboard/operations | Backend only | Admin routes/controllers | No admin UI found; harden and test admin bootstrap process |
| Trip report/confirm/dispute | Backend only | Trip routes/controller/model | No frontend journey found; test participant/security rules |
| Ratings/reviews | Data placeholders | User rating/review counters only | No review CRUD/UI found |
| In-app booking/payment/messages/notifications | Not found | No corresponding implementation identified | Product decision and implementation required if in scope |

## Testing and file cleanup inventory

Classification is advisory; nothing was removed. “Evidence of usage” describes source references found in this audit.

| File/path | Purpose | Evidence of usage | Dependencies | Risk if deleted | Recommendation |
|---|---|---|---|---|---|
| `server/test-register-login.ps1` | Manual auth smoke script | Not invoked by package scripts; likely calls API | PowerShell, running API | Could remove useful auth regression utility | INVESTIGATE FIRST |
| `server/test-users.ps1` | Manual user/admin endpoint checks | Not package-wired | PowerShell, API/admin account | Admin coverage lost | INVESTIGATE FIRST |
| `server/test-subscription.ps1` | Manual subscription/trial checks | Not package-wired | PowerShell, API/admin account | Gating checks lost | INVESTIGATE FIRST |
| `server/test-contact.ps1` | Manual contact flow checks | Not package-wired | PowerShell, API/auth accounts | Contact verification lost | INVESTIGATE FIRST |
| `server/test-admin.ps1` | Manual admin checks | Not package-wired | PowerShell, privileged account | Admin verification lost | INVESTIGATE FIRST |
| `server/seed-demo-routes.js` | Creates demo provider/listings | No package script reference found | MongoDB, server models | Could remove convenient demo data setup; may create duplicate/sample records | KEEP BUT MOVE (e.g. documented scripts) |
| `server/expire-trial.js` | Trial expiration maintenance/experiment | No scheduler/package reference found | MongoDB, User model | May remove intended maintenance path | INVESTIGATE FIRST |
| `client/README.md` | Existing package README/documentation | Present; contents not exhaustively reconciled here | none | Lose existing docs | KEEP |
| root `README_DRAFT.md` | Draft project documentation | Present at repository root, outside client | none | Lose product history/plans | KEEP BUT MOVE/resolve when preparing public README |
| `client/PROJECT_OVERVIEW.md` | This internal audit | New file | none | Loses audit record | KEEP |
| `client/lib/listings.ts` and `client/services/routes.ts` | Overlapping listing types/read helpers | Both define `ListingFilters`/`ApiListing`; routes service has mutations; `lib/listings` mapping may have consumers | API types/UI | Removing blindly may break imports | INVESTIGATE FIRST |
| `client/app/(customer)/discover/map/*` and `client/app/(provider)/provider/map/*` | Parallel map components/style/marker code | Used by corresponding map views/create flow | MapLibre | Removal can break maps | INVESTIGATE FIRST |
| `client/public/images/mascot/*` | Auth/marketing visual assets | Some referenced by mascot UI; not each asset verified | frontend static assets | Missing images in UI | INVESTIGATE FIRST |
| `client/package-lock.json`, `server/package-lock.json` | Reproducible dependency resolution | Standard npm lockfiles | npm | Non-reproducible installs/CI drift | KEEP |
| `client/.next/`, `client/next-env.d.ts`, `*.tsbuildinfo` (ignored/generated if present) | Next build/type output | `.gitignore`; current tracked inventory does not list them | Next/TypeScript | Regenerated; deleting while processes use them can disrupt build | KEEP generated/ignored; do not commit |
| `.env`, `.env.local` | Local configuration/secrets | Files exist, ignored by `.gitignore`; values not inspected | runtime integrations | Could break local setup and lose private config | KEEP private; never publish |

No dependency is labeled safe to delete from source inspection alone. `d3-geo`, `topojson-client`, and `world-atlas` deserve usage tracing because the home illustration may use them; no pruning recommendation without a full import graph. No build artifacts were confirmed in the non-ignored file inventory.

## Honest assessment and priorities

**Genuinely implemented in source:** core account/session API, provider listing lifecycle, listing search, provider profile, lead contact, route mapping/geocoding proxies, and backend trip/admin logic. **Partially complete:** home-to-discovery journey, subscription business flow, analytics UI, Cloudinary configuration, and actual deployment wiring. **Static/mock-like:** animated landing map/mascot visuals are illustrative; no automated simulation of live marketplace transactions was found. **Unverified:** all runtime/build/manual workflows, service credentials/configuration, map provider availability, scripts’ current safety/intent, and production cookie behavior.

Before public deployment: exercise signup/login/refresh/logout across deployed origins; configure CORS/CSRF/cookies; add rate limiting and stronger request validation; review error leakage/logging; test MongoDB startup failure and transaction consistency; secure image upload preset; document all env names; validate date/timezone and capacity rules; add automated tests and CI; verify accessibility and mobile layouts.

Before recruiter presentation: distinguish implemented backend-only features from user-facing ones; wire or explicitly describe home search; demonstrate real listing CRUD/search and auth; explain cookie/refresh/CSRF flow; show working integrations without implying payment/booking exists; resolve duplicate service/type code and document scripts.

Before production-ready: complete billing/product rules, booking/capacity reservation and transaction safety if required; expose admin/trip workflows or remove unsupported claims; operationalize trial maintenance; add observability, abuse controls, recovery flows, deployment docs, tests, and data lifecycle policies.

## Audit scope and limits

Inspected frontend App Router pages/layouts, components, contexts, hooks, services, utilities, types, CSS, package/config files and env example; inspected backend entry/config, all route modules, controllers, models, auth/session/CSRF utilities/services, package/env example and named scripts. Existing `.env` and `.env.local` values were not read. `node_modules` was inspected only for applicable Next.js guidance. No dependencies were installed; no build, lint, tests, server, or database actions were run. The `README.md` and `README_DRAFT.md` were noted, but source code took precedence for feature claims. Runtime functionality, actual credentials, deployment setup, manual test history, and the current behavior of external providers cannot be proven from static inspection.

## QUESTIONS FOR THE PROJECT OWNER

1. Which end-to-end journeys have you personally tested against a running backend and real MongoDB, and on which browsers/devices?
2. Do provider contact actions return working phone/WhatsApp handoffs in the real app, and are contact counts behaving as intended?
3. Are there known bugs or failing build/lint/runtime paths not visible from source inspection?
4. Should the landing-page search submit into `/discover`, and what exact search/filter behavior is intended?
5. Is booking/seat or delivery-capacity reservation intentionally out of scope, or is it a postponed feature?
6. Is subscription billing planned, and what should happen after the trial expires? Is `expire-trial.js` still an intended operational script?
7. Are trip reporting, admin APIs, and contact statistics intentionally backend-only for now?
8. Which `server/test-*.ps1` scripts did you write for ongoing manual testing, and which are safe to archive after preserving their value?
9. Is `seed-demo-routes.js` still used for demos, and should it remain a maintained setup utility?
10. Are there important deployment, security, product, or data-retention decisions that are not recorded in the code?
