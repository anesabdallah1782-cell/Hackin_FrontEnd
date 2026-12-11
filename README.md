# Hackin frontend

Next.js (App Router) + React + TypeScript + Tailwind CSS frontend for the environmental volunteering platform.
Pages follow the mockups in [`UI_UX/`](UI_UX/); the images in `public/images/` were extracted from them.

## Run

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL = URL of Hackin_BackEnd (default http://localhost:8000)
npm install
npm run dev                  # http://localhost:3000
```

The backend must allow this origin: `CORS_ORIGINS=http://localhost:3000` (or `*`) in `Hackin_BackEnd/.env`.

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Pages

| Route | Mockup | Who | Backend |
|---|---|---|---|
| `/` | Home page | everyone | `GET /events` |
| `/login`, `/signup` | Login, Sign up | everyone | `/auth/login`, `/auth/register`, `/meta/wilayas` |
| `/events` | Events page (+ search bar and Filter button) | everyone | `GET /events` (`q`, `activity_type`, `wilaya`, `only_available`, `lat`/`lng`/`radius_km`) |
| `/events/[id]` | Event details page | everyone; citizens register / cancel | `GET /events/{id}`, `POST /events/{id}/register`, `/cancel-registration` |
| `/events/new` | Launching an event page | admin | `POST /events` (+ `POST /suggestions/{id}/address` when opened from a request) |
| `/leaderboard` | Leader Board | everyone | `GET /leaderboard` |
| `/suggestions/new` | Suggest a location to clean (Accepted / Refused) | citizen | `POST /suggestions` (photo checked by the ML model) |
| `/suggestions` | Citizens' suggestions (+ search bar and Filter button) | admin | `GET /suggestions` |
| Account button | Account menu / Admin Account menu | signed in | `GET /users/me` |

## Citizens' suggestions flow

1. A citizen uploads a photo and a location on `/suggestions/new`.
2. The backend runs the garbage-detection model: a dirty place is accepted ("Suggestion accepted"); anything else is refused ("Suggestion refused") and not stored.
3. An admin sees accepted suggestions in **Citizens requests**, clicks **Organize a cleanup**, and launches a cleanup event prefilled with the location; the request is then marked **Cleanup organized** and links to the event.

## Code layout

```
src/app/(auth)/        login, signup (no header/footer, as in the mockups)
src/app/(site)/        pages with the green header and footer
src/components/        Navbar, AccountMenu, Footer, EventCard, SearchFilterBar, DataTable, AuthLayout
src/lib/api.ts         typed fetch client (JWT in localStorage, automatic refresh, backend error format)
src/lib/auth.tsx       session context (login, signup, logout)
src/lib/hooks.ts       useAsync, useRequireAuth, useWilayas, useDebounced
```
