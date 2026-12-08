# Security

## Authentication

- Passwords hashed with **bcrypt**; sessions in **httpOnly** JWT cookie (`AUTH_SECRET`, 32+ bytes).
- Middleware protects `/dashboard`, `/settings`, `/waiting-list`, `/cancellations`, `/matches`.
- Unauthenticated users redirect to `/login`.

## Authorization

| Role | Imports, queue edits, recovery | Settings |
|------|----------------------------------|----------|
| admin | Yes | Edit |
| staff | Yes | View |
| clinician | No (read UI where applicable) | View |

Mutations use `requireStaffMutation()` server actions.

## Multi-tenancy

- Every clinic-owned document has `clinicId`.
- Queries use `withClinicFilter(session.clinicId, …)` — never trust client-supplied `clinicId` alone.

## Transport and headers

- Host on HTTPS (Vercel / reverse proxy).
- App sets `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.

## CSV uploads

- Max **2 MB** per file.
- Parsed server-side only; no arbitrary file types.

## Secrets

- Keep `MONGODB_URI` and `AUTH_SECRET` in `.env.local` or host secrets — never commit.
- Rotate `AUTH_SECRET` if compromised (forces re-login).

## Pre-pilot review

- [ ] Staging vs production Atlas separation
- [ ] Least-privilege Atlas database user
- [ ] Error webhook does not include patient identifiers unless required
- [ ] Staff device / clinic physical access policies