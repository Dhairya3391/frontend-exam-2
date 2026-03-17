# Clinic Queue Management Frontend

This is my frontend exam project for a Clinic Queue Management System.
It is a role-based app where different users see different dashboards and actions.

## Live URL

- https://exam.noobokay.me

## What this app does

- Login with JWT auth
- Role-based routing for:
  - Admin
  - Patient
  - Receptionist
  - Doctor
- Patient can book and track appointments
- Receptionist can manage daily queue
- Doctor can add prescription and report
- Admin can manage clinic users

## Backend API

- Base API: `https://cmsback.sampaarsh.cloud`
- Swagger reference is in `Docs/SwaggerUI.html`

## Tech Used

- React + Vite + TypeScript
- Tailwind CSS
- React Router
- Axios
- TanStack Query
- React Hook Form + Zod
- Context API (auth only)

## Run Locally

```bash
bun install
bun run dev
```

For production build:

```bash
bun run build
bun run preview
```

## Environment

Create `.env` file:

```env
VITE_API_BASE_URL=https://cmsback.sampaarsh.cloud
```

## Notes

- No public registration flow (login only)
- API is clinic-scoped by backend
- 401 handled by logout/redirect
- 403 handled with unauthorized screen
