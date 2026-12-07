# Krishna Dental Clinic Website

A React + TypeScript + Vite website for Krishna Dental Clinic.

## Run locally

Prerequisites: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (the dev server is configured for port 3000).

## Available pages

- Home
- Treatments & indicative pricing
- Awards & credentials
- Patient shoutouts
- Appointment request

Navigation uses URL hashes (for example `#treatments` and `#booking`).

## Optional Google Maps integration

Copy `.env.example` to `.env.local` and set `VITE_GOOGLE_MAPS_API_KEY` to a restricted Google Maps Platform key with the required Maps JavaScript API, Places API, and Routes API access. Without the key, the rest of the website remains available; interactive map and route features are not initialized. Restrict the key by HTTP referrer and API.

## Important production limitations

- Appointment requests are currently held in React state for the current page session only. They are not transmitted to the clinic, do not reserve a slot, and are cleared on refresh. Connect a secure backend or booking provider before using this as a live booking system.
- Patient shoutouts are stored in the current browser's local storage only. They are not published to other visitors and are not sent to clinic staff. Add server-side moderation and consent handling before public use.
- Award, registration, and accreditation claims were removed because no supporting documents were included in the supplied website files. Add only verified claims.
- Treatment prices are indicative content from the supplied source and must be checked by the clinic before publication.
- Confirm the phone number, address, opening hours, clinic contact details, treatment information, and doctor credentials with the clinic before launch.

## Checks

The supplied environment did not have the project dependencies installed, and package installation timed out. TypeScript/TSX syntax transpilation and CSS parsing were run successfully, but a full Vite production build and interactive browser test remain outstanding.
