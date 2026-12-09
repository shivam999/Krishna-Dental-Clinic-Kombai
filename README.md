# Krishna Dental Clinic Website

A React + TypeScript + Vite website with an Express + SQLite backend (`server.ts`) for Krishna Dental Clinic.

## Run locally

Prerequisites: **Node.js 22.13+** (matching `engines.node` in `package.json`) and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000` (both the Vite frontend middleware and Express API server run on port 3000).

To build and run in production mode:

```bash
npm run build
npm start
```

## Available pages

- Home (`#home` / `/`)
- Treatments & services (`#treatments`)
- Awards & certifications (`#awards`)
- Vision & clinical philosophy (`#vision`)
- Patient shoutouts (`#shoutout`)
- Appointment booking (`#booking`)
- Clinic Desk staff portal (`/desk` or `#desk`)

Public navigation uses URL hashes (for example `#treatments` and `#booking`), and the Clinic Desk staff portal is also accessible at `/desk`.

## Appointment booking & browser session history

- **Server-backed appointment submission**: Submitting the appointment form sends the request to `POST /api/appointments`, where the Express server validates patient fields and clinic hours, records the appointment in SQLite (`server/bookingsDb.ts`), generates a signed PDF slip link, and exposes the booking in the passcode-protected Clinic Desk (`/desk`). Optional WhatsApp and email clinic notifications can be configured via `.env.example`.
- **Server-side slot availability**: Available 30-minute time slots are fetched from the server (`GET /api/appointments/availability`) so confirmed appointments lock their slot across visitors. Clinic staff can mark appointments completed, cancel appointments to free slots, export CSV reports, or delete records from `/desk`.
- **Session-only browser booking history**: The *"Submitted this session"* list on the Booking page is kept strictly in React in-memory state for the active browser session and is cleared on refresh—patient details and appointment records are **not** stored in `localStorage`. Dismissing an entry from that sidebar only removes it from the current screen and does **not** cancel the confirmed appointment on the server; patients can cancel using the signed cancellation link on their appointment slip. To reschedule, contact the clinic directly.

## Production environment variables

Copy `.env.example` to `.env.local` (for local development) or configure secrets in your production host environment.

### Required in production

- **`PDF_SIGNING_SECRET`**: Must be set to a stable, high-entropy secret (at least 32 random bytes, e.g. `openssl rand -hex 32`). Used to HMAC-sign patient appointment slip and PDF download links (valid for 30 days). If omitted or rotated on restart, previously issued patient PDF slip links become invalid.
- **`DESK_SESSION_SECRET`**: Must be set to a stable, high-entropy secret (at least 32 random bytes, e.g. `openssl rand -hex 32`). Used to sign Clinic Desk staff session tokens (valid for 24 hours). If omitted or rotated on restart, active staff sessions are invalidated across restarts or multiple instances.
- **`CLINIC_DESK_PASSCODE`**: Required in production to unlock the Clinic Desk (`/api/desk/setup` is disabled when `NODE_ENV=production`).

### Recommended & optional

- **`PUBLIC_APP_URL`**: Canonical public origin used for SEO tags, `sitemap.xml`, `robots.txt`, and appointment slip URLs.
- **`VITE_GOOGLE_MAPS_API_KEY`**: Restricted Google Maps Platform key with Maps JavaScript API, Places API, and Routes API enabled. Without the key, the rest of the website remains available while interactive map and route features fall back to a Google Maps link. Restrict the key by HTTP referrer and API.
- **Notifications & storage**: See `.env.example` for optional `BOOKINGS_DB_PATH`, `BOOKING_RETENTION_DAYS`, Meta/Twilio WhatsApp, and Resend email variables.

## Important notes before launch

- Public patient shoutouts are currently disabled because the existing sample entries are not clinic-verified. Visitor-submitted feedback is session-only and is not published as a clinic testimonial. Implement server-side consent, moderation and publication before enabling a public review system.
- Patient-initiated cancellation is available through the signed cancellation link on the appointment slip (`GET /slip/:code/cancel` to review and `POST /slip/:code/cancel` to confirm). Rescheduling is handled by contacting the clinic directly.
- Confirm clinic contact details, opening hours, treatment information, and credentials with the clinic before launch.

## Verification commands

```bash
npm run lint
npm run build
```

## Two designs, one site (light = v8, dark = v11)

The site has a light/dark switch in the header. The two modes are two complete presentation layers ("skins"), not just colour changes:

| Mode | Design | Where the code lives |
|------|--------|----------------------|
| Light | v8: clinical teal and crisp white, Plus Jakarta Sans + DM Sans | `src/skins/light/` |
| Dark | v11: obsidian editorial look, Inter | `src/components/` and `src/pages/` |

- `src/skins/dark/index.ts` and `src/skins/light/index.ts` each export the same set of components (Header, Footer, Home and the lazy-loaded pages). `src/skins/types.ts` makes TypeScript fail the build if their props drift apart.
- `src/App.tsx` holds all behaviour (routing, bookings, shout-outs) and picks the skin from the current theme. Only the active skin is downloaded; the other one loads when a visitor first switches.
- `src/context/ThemeContext.tsx` stores the choice in `localStorage` (`krishna_dental_theme`). First-time visitors get their device setting (light if there is none). `public/theme-init.js` applies it before first paint; it is an external file because the production CSP only allows scripts from `'self'`.
- `src/index.css`: design tokens for dark are the default; the light block uses the v8 tokens. v8's own rules are scoped under `:root[data-theme="light"]` and its keyframes are suffixed `-v8`, so neither design can affect the other.

**Changing something that both modes share** (a booking rule, a new page, a text change): edit the logic once in `src/App.tsx`, `src/utils/` or `src/data/`, then update the markup in **both** `src/components/`/`src/pages/` (dark) and `src/skins/light/` (light).
