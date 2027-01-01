# WAYPOINT

**A route-based rides and delivery marketplace for Tunisia.**

WAYPOINT helps customers discover scheduled routes published by independent transport providers and contact them directly about a ride or delivery. Providers manage their profiles and listings through a dedicated dashboard.

> **Product scope:** WAYPOINT currently supports discovery and provider contact through phone or WhatsApp. It does not provide confirmed bookings, online payments, or in-app messaging.

## Product capabilities

### Customer experience
- Browse active ride and delivery listings by route, date, and service type.
- Discover routes and providers through an interactive map.
- View listing and provider details.
- Contact providers through tracked phone-call or WhatsApp actions.
- Create an account and sign in using email or username.

### Provider experience
- Register as a driver, courier, or company.
- Create, edit, pause, reactivate, mark as full, and delete owned listings.
- Configure departure details, pricing, ride seats or delivery capacity, and route coordinates.
- Manage provider profile information and optionally upload a profile image.
- Manage account sessions and change passwords.

### Platform and administration
- A 30-day trial starts when a provider publishes their first listing.
- Public listings are filtered according to trial and paid-through dates.
- Backend administrator endpoints support user management, provider verification, listing management, subscription date updates, and aggregate statistics.
- Backend trip report, confirmation, and dispute endpoints are present, but do not currently have a corresponding customer-facing frontend journey.

## Screenshots and demo

The repository currently contains no committed application screenshots. The live application can be explored at:

**[Open WAYPOINT](https://waypoint-client-eight.vercel.app/)**

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 |
| Frontend libraries | TanStack Query, Axios, Motion, MapLibre GL, D3 Geo, TopoJSON, Lucide React |
| Backend | Node.js, Express 5, JavaScript (CommonJS) |
| Database | MongoDB with Mongoose |
| Authentication | bcryptjs, JWT access tokens, rotating refresh tokens, MongoDB-backed sessions |
| Security | HttpOnly cookies, signed CSRF tokens, CORS origin validation |
| Maps and routing | MapLibre GL, OpenFreeMap, OpenRouteService, Pelias |
| Media | Cloudinary direct image upload |

## Architecture

The frontend and API are separate applications. The browser communicates with the Express API using credentialed Axios requests. Next.js route handlers proxy location autocomplete and route-direction requests to OpenRouteService, keeping its API key out of browser code.

```mermaid
flowchart LR
  Browser[Next.js / React] -->|Axios, cookies, CSRF| API[Express API]
  API --> DB[(MongoDB)]
  Browser -->|Same-origin route requests| Next[Next.js route handlers]
  Next -->|Server-side API key| ORS[OpenRouteService / Pelias]
  Browser -->|Map style and tiles| Map[OpenFreeMap]
  Browser -->|Preset-based image upload| Media[Cloudinary]
```

### Authentication and request security

- Passwords are hashed before storage.
- Authentication uses a short-lived access JWT in an HttpOnly cookie and a rotating refresh token stored in MongoDB as a SHA-256 hash.
- Refresh-token reuse detection can revoke the associated session family.
- Protected API requests validate the access token, user status, and session state.
- Unsafe requests require an allowed Origin and a matching signed CSRF token in the cookie and `X-CSRF-Token` header.
- Cookies use `HttpOnly` and `SameSite=Lax`; `Secure` is enabled in production.

These mechanisms are implemented in the application, but this repository does not claim an independent security audit. Production deployment must correctly configure frontend/API origins, credentialed CORS, cookies, and CSRF.

## Repository layout

```text
WAYPOINT/
├── client/
│   ├── app/
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   └── types/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── utils/
│   └── server.js
├── PROJECT_OVERVIEW.md
└── README.md
```

## Run locally

### Requirements
- Node.js and npm compatible with the installed dependencies.
- A MongoDB database.
- An OpenRouteService API key for autocomplete and route directions.
- Optional Cloudinary cloud name and upload preset for provider profile images.

### 1. Clone

```bash
git clone https://github.com/GmatiAzyz/WAYPOINT.git
cd WAYPOINT
```

### 2. Configure and start the API

```bash
cd server
npm install
```

Create `server/.env` using `server/.env.example` as a starting point. Configure:

- `MONGODB_URI`
- `PORT` (optional; defaults to `5000`)
- `JWT_SECRET`
- `CSRF_SECRET` (at least 64 characters)
- `CLIENT_URL` (frontend origin; defaults to `http://localhost:3000`)
- `NODE_ENV` (set to `production` for production cookie security)

Start the backend:

```bash
npm run dev
```

### 3. Configure and start the frontend

In a second terminal:

```bash
cd client
npm install
```

Create `client/.env.local` using `client/.env.example` and set:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
ORS_API_KEY=your_openrouteservice_api_key
```

For provider profile image uploads, also configure the Cloudinary variables used by the client:

```dotenv
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

Then run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The backend also defines `npm run dev:all` to start both development servers from the `server/` directory.

## Environment variables

| Application | Variable | Purpose |
| --- | --- | --- |
| Client | `NEXT_PUBLIC_API_URL` | Express API base URL. |
| Client | `ORS_API_KEY` | Server-side key used by Next.js route handlers for location and routing requests. |
| Client | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary account used for profile image uploads. |
| Client | `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Upload preset used for profile image uploads. |
| Server | `MONGODB_URI` | MongoDB connection string. |
| Server | `PORT` | API port; defaults to `5000`. |
| Server | `JWT_SECRET` | Secret used to sign access JWTs. |
| Server | `CSRF_SECRET` | HMAC secret used to sign CSRF tokens. |
| Server | `CLIENT_URL` | Allowed frontend origin. |
| Server | `NODE_ENV` | Controls production cookie security. |

Keep real secrets in local environment files. Never commit `.env` or `.env.local`.

## API surface

Express routes are mounted under `/api`.

| Route group | Responsibility |
| --- | --- |
| `/api/health` | Health response. |
| `/api/auth` | CSRF token, registration, login, refresh, logout, current user, password change. |
| `/api/users` | Administrator user management. |
| `/api/listings` | Public listing search/details, provider listing management, contact tracking. |
| `/api/providers` | Provider profile read and update. |
| `/api/contact-stats` | Provider contact statistics. |
| `/api/admin` | Platform statistics, listing management, provider verification, subscription date updates. |
| `/api/trips` | Backend trip report, confirmation, and dispute operations. |

The Next.js application also exposes `GET /api/locations/autocomplete` and `POST /api/routes/directions` as location/routing proxies.

## Development commands

Run commands from the relevant application directory.

**Client**

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server. |
| `npm run build` | Build the frontend. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |

**Server**

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express with nodemon. |
| `npm start` | Start Express. |
| `npm run dev:all` | Start client and server development processes together. |

There is no automated test command declared in the client or server package scripts. Existing PowerShell test scripts are manual utilities and should not be assumed to form a current automated test suite.

## Current scope and limitations

- Discovery and provider contact are implemented; booking confirmation and capacity reservation are not.
- There is no online payment processor or subscription checkout. Trial filtering and administrator subscription-date controls are backend capabilities.
- There is no in-app messaging or customer-facing trip history.
- Administrator and trip-management endpoints do not have matching frontend interfaces.
- The landing-page search form has local input state; a complete submission flow into discovery was not found in the inspected source.
- Review/rating counters exist in user data, but a complete review-management feature was not found.
- Cloudinary upload configuration is used by the client but is not fully represented in the current client environment example.
- No independent security audit or automated end-to-end test suite is included.

## Potential next steps

These are future possibilities, not existing features:
- Add automated tests for authentication, CSRF, listing permissions, contact tracking, and trial rules.
- Complete and test the landing-page search journey.
- Decide whether booking, reservation, payment, and subscription checkout belong in the product before implementing them.
- Add frontend administration and trip-management experiences if needed.
- Document and test production deployment, cross-origin cookies, CORS, and CSRF settings.
- Add real application screenshots and a short walkthrough to the repository.

## Author

**Mohamed Aziz Gmati**  
[GitHub](https://github.com/GmatiAzyz) · [Portfolio](https://github.com/GmatiAzyz/MyPortfolio)
