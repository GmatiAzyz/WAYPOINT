# WAYPOINT

WAYPOINT is a Tunisia-focused ride-sharing and delivery route marketplace. It helps customers discover scheduled routes published by transport providers and contact a provider about a ride or delivery. Providers can manage their route listings and profile through a separate dashboard.

Listings support rides and deliveries, with route search and map-based discovery. Contact is a lead handoff by phone or WhatsApp; the current application does not implement confirmed reservations, online payments, or in-app messaging.

## Project Preview

No application screenshots are currently included in the repository. Add reviewed screenshots here when they are available.

<!-- Future screenshots: add links to real application screenshots here. -->

## Core Features

### Customers

- Browse active ride and delivery listings by route, date, and service type.
- View listings and providers in a map-based discovery experience.
- Request provider contact details through tracked call or WhatsApp actions. Authentication is required for the contact endpoint.
- Create an account and sign in with email or username.

### Providers

- Register as a driver, courier, or company provider.
- Create, edit, pause, reactivate, mark full, and delete owned listings.
- Configure route details including departure, price, ride seats or delivery capacity, and route coordinates.
- Manage provider profile details and optionally upload a profile image through Cloudinary.
- Change a password and sign out the current or all sessions.

The backend starts a 30-day trial when a provider publishes their first listing and filters public listings by active trial or paid-through date. Admin endpoints can set paid-through dates, but checkout and payment processing are not implemented.

### Administrators

Backend API capabilities include user management, provider verification, subscription date updates, listing management, and aggregate statistics. There is no administrator interface in the current frontend.

### Not currently available

- Booking or reservation confirmation
- Online payments or provider billing checkout
- In-app chat or notifications
- Customer-facing trip history and trip confirmation/dispute workflows
- Customer-facing reviews or ratings management

Trip report, confirmation, and dispute endpoints exist in the backend, but no corresponding frontend journey was created.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 |
| Frontend libraries | TanStack Query, Axios, Motion, MapLibre GL, D3 geo, TopoJSON, Lucide React |
| Backend | Node.js, Express 5, CommonJS JavaScript |
| Database | MongoDB with Mongoose |
| Authentication and security | bcryptjs password hashing, JWT access tokens in HttpOnly cookies, rotating refresh tokens, MongoDB-backed sessions, signed CSRF tokens, CORS origin configuration |
| External services | OpenRouteService/Pelias for route directions and location autocomplete; OpenFreeMap map style/tiles; Cloudinary direct image upload |

## Architecture

The Next.js frontend and Express API are separate applications. The browser uses Axios with credentials to call the Express API. Next.js route handlers proxy location autocomplete and route-direction requests to OpenRouteService so its API key is not sent to the browser. MapLibre loads the configured public map style. Profile image uploads are sent directly from the browser to Cloudinary using a configured upload preset.

```mermaid
flowchart LR
  Browser[Next.js and React UI]
  Next[Next.js route handlers]
  API[Express API]
  Mongo[(MongoDB)]
  ORS[OpenRouteService and Pelias]
  Tiles[OpenFreeMap]
  Cloudinary[Cloudinary]

  Browser -->|Axios, cookies, CSRF header| API
  API --> Mongo
  Browser -->|same-origin autocomplete and directions| Next
  Next -->|server-side ORS key| ORS
  Browser -->|MapLibre style and tiles| Tiles
  Browser -->|preset-based image upload| Cloudinary
```

Typical API request flow:

1. A page or component calls a frontend service or hook.
2. Axios sends a request to `NEXT_PUBLIC_API_URL` with credentials. Unsafe methods first obtain a CSRF token and send it in `X-CSRF-Token`.
3. Express applies CORS and CSRF checks, then routes the request to a controller.
4. Controllers enforce business rules and read or write Mongoose models.
5. The API returns JSON to the frontend.

## Authentication and Security

- Registration and login create a session and set an access cookie and refresh cookie. Passwords are hashed using bcryptjs before storage.
- The access token is a short-lived JWT (15 minutes in the current implementation). The refresh token is random, stored in an HttpOnly cookie, and persisted in MongoDB only as a SHA-256 hash.
- Refresh rotates the refresh token while retaining a session family. Reuse detection can revoke that family. Session records also support logout and revocation checks.
- Protected API requests read the access cookie, verify its JWT, check that the user is active, and confirm that the session family remains valid in MongoDB. Role middleware restricts provider and administrator endpoints.
- Unsafe API requests require an exact configured Origin and a matching signed CSRF token in the CSRF cookie and `X-CSRF-Token` header.
- Cookies are configured as `HttpOnly` and `SameSite=Lax`; `Secure` is enabled when the backend runs with `NODE_ENV=production`.

These mechanisms are implemented in source but have not been independently security-tested. Cross-origin deployment needs matching frontend/API domains, CORS origin, cookie behavior, and CSRF configuration. The frontend provider guard is a navigation aid; backend middleware provides the API authorization checks.

## Project Structure

```text
WAYPOINT/
├── client/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
├── scripts/
│   ├── seed-demo-routes.js
│   └── expire-trial.js
├── PROJECT_OVERVIEW.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm compatible with the installed Next.js and backend dependencies.
- A MongoDB database for the backend.
- An OpenRouteService API key for location autocomplete and route calculation.
- Optional Cloudinary cloud name and unsigned upload preset for provider profile images.

The repository does not specify a Node.js engine version. Check the installed framework’s requirements for your local environment.

### 1. Clone the repository

```bash
git clone <repository-url>
cd WAYPOINT
```

Replace `<repository-url>` with the URL of your repository.

### 2. Configure and start the backend

```bash
cd server
npm install
```

Create `server/.env` using `server/.env.example` as a guide. Set the MongoDB URI, port if needed, JWT secret, and CSRF secret. The CSRF secret must be at least 64 characters. Configure `CLIENT_URL` to the frontend origin; the server currently defaults it to `http://localhost:3000` when unset.

Start the API in development mode:

```bash
npm run dev
```

The backend defaults to port `5000`.

### 3. Configure and start the frontend

In another terminal from the repository root:

```bash
cd client
npm install
```

Create `client/.env.local` using `client/.env.example`. Set `NEXT_PUBLIC_API_URL` to the backend API base URL (locally, `http://localhost:5000/api`) and set `ORS_API_KEY`. Add the Cloudinary variables if profile image uploads are needed; these names are used in source but are not present in the current frontend example file.

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000` in a browser.

Alternatively, from `server/`, `npm run dev:all` starts the frontend and backend development scripts together.

## Environment Variables

Do not commit `.env` or `.env.local` files. The repository `.gitignore` excludes environment files while allowing `.env.example` files.

### Frontend (`client/.env.local`)

| Variable | Purpose | Example file status |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL used by the browser Axios client to reach the Express API. | Listed in `client/.env.example`. |
| `ORS_API_KEY` | Server-side key used by Next.js location and directions route handlers. | Listed in `client/.env.example`. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name used by direct browser image upload. | Used in source; missing from current example. |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary upload preset used for profile image upload. | Used in source; missing from current example. |

### Backend (`server/.env`)

| Variable | Purpose | Example file status |
|---|---|---|
| `MONGODB_URI` | Mongoose connection string. | Listed in `server/.env.example`. |
| `PORT` | Express listening port; defaults to `5000`. | Listed in `server/.env.example`. |
| `JWT_SECRET` | Signs and verifies access JWTs. | Listed in `server/.env.example`; provide a private strong value. |
| `JWT_EXPIRES_IN` | Listed in the backend example, but the current token implementation uses a fixed 15-minute access-token lifetime. | Listed; not used by the inspected token code. |
| `CSRF_SECRET` | HMAC signing key for CSRF tokens; source requires at least 64 characters. | Listed in `server/.env.example`. |
| `CLIENT_URL` | Exact frontend origin allowed by CORS and unsafe-request Origin validation. | Used by source; missing from current example. Defaults to `http://localhost:3000`. |
| `NODE_ENV` | Controls whether auth and CSRF cookies use the `Secure` flag. | Read by source; not listed in the example. |

The demo seeder also accepts `MONGO_URI` as a fallback for `MONGODB_URI`; the application’s normal DB connection uses `MONGODB_URI`.

## API Overview

All Express API routes are mounted under `/api`. Unsafe methods also pass through the global CSRF middleware.

| API group | Main operations |
|---|---|
| `/api/health` | Basic health response. |
| `/api/auth` | CSRF token, register, login, refresh, logout, logout-all, current user, password change. |
| `/api/users` | Administrator-only user list, detail, update, and deletion. |
| `/api/listings` | Public search/detail; provider-owned listing CRUD; authenticated contact tracking. |
| `/api/providers` | Provider profile read and update. |
| `/api/contact-stats` | Provider contact statistics. |
| `/api/admin` | Administrator statistics, listing management, provider verification, and subscription date updates. |
| `/api/trips` | Report, confirm, or dispute a trip between participants. Backend-only in the current frontend. |

The Next.js application also exposes `GET /api/locations/autocomplete` and `POST /api/routes/directions`, which proxy location and routing requests to OpenRouteService/Pelias.

## Database Models

| Model | Purpose and relationships |
|---|---|
| `User` | Customer, provider, or admin account; provider profile, status, verification, subscription dates, and summary counters. |
| `Listing` | Ride or delivery route published by a `User` provider. Stores schedule, pricing, capacity, coordinates, optional route geometry, notes, and status. |
| `Session` | User session family and hashed refresh token state, including expiry and revocation information. |
| `ContactEvent` | A customer’s call or WhatsApp contact event for a listing and its provider. |
| `Trip` | Backend trip report linking a listing, provider, customer, and report/confirmation/dispute state. |

Mongoose references connect listings and sessions to users, contact events to listings and users, and trips to listings and participant users. These models do not represent a reservation/payment ledger.

## Development Scripts

### Frontend (`client/`)

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server. |
| `npm run build` | Build the frontend. |
| `npm run start` | Start the built Next.js application. |
| `npm run lint` | Run ESLint. |

### Backend (`server/`)

| Command | Purpose |
|---|---|
| `npm run dev` | Start Express with nodemon. |
| `npm start` | Start Express with Node.js. |
| `npm run dev:all` | Start backend and frontend development scripts together. |

There is no automated test script declared in either package file. Existing `test-*.ps1` files are manual scripts; they use stale authentication/request assumptions and should not be treated as a currently working automated suite.

Optional database utilities remain in `server/`:

- `seed-demo-routes.js` removes existing records with its demo username prefix, then creates demo provider users and ride listings.
- `expire-trial.js` changes a user’s trial and paid-through dates based on a supplied email argument.

Both modify database records. Use them only with a disposable development database after verifying the configured database target. Do not use them against production data.

## Current Limitations

- The landing page search form has local input state, but source inspection did not show it submitting search parameters to `/discover`.
- Contact is a provider lead handoff, not an in-platform booking or reservation. Ride seats and delivery capacity are listing fields; no capacity reservation flow was found.
- No payment processor, billing checkout, or provider subscription management UI was found. Trial gating and admin date updates are implemented.
- Admin and trip-management functionality exists in the backend but has no matching frontend interface in the inspected application.
- Rating and review counters exist on user records, but review management endpoints or UI were not found.
- Profile image upload depends on Cloudinary variables absent from the frontend example file.
- Backend example configuration omits `CLIENT_URL`, which controls CORS and Origin validation. Deployment must configure the frontend origin and verify credentialed cookie and CSRF behavior across the chosen domains.
- No automated test suite, deployment configuration, or verified production deployment is included in the inspected repository.

## Roadmap

These are potential improvements, not implemented features:

- Add an automated backend test suite for cookie authentication, CSRF, listings, contacts, admin actions, and trial rules.
- Connect the landing-page search flow to discovery and review end-to-end customer journeys.
- Decide whether booking, capacity reservation, payment, and provider billing belong in the product; implement them only with defined business rules.
- Add frontend journeys for admin operations and trip report resolution if those backend capabilities are intended for users.
- Document and validate production deployment, cookie domains, CORS, secrets, and external service configuration.
- Add localization and accessibility improvements based on product requirements and user testing.

## Author

Mohamed Aziz Gmati 
