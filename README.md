# Appointment Recovery

SaaS foundation for recovering missed appointments — built with **Next.js**, **TypeScript**, and **MongoDB Atlas**.

## Prerequisites

| Tool | Purpose |
|------|---------|
| [Node.js (LTS)](https://nodejs.org/) | Runs the TypeScript app |
| [VS Code](https://code.visualstudio.com/) | Editor |
| [Git](https://git-scm.com/) | Version control |
| [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) | Hosted MongoDB |

Verify Node and npm:

```bash
node -v
npm -v
```

This project was scaffolded with Node **v22+** and npm **10+**.

## Local setup

1. Install dependencies (already done if you cloned after scaffold):

   ```bash
   npm install
   ```

2. Create a cluster and database user in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), then copy the connection string.

3. Configure environment variables:

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and set `MONGODB_URI` to your Atlas URI (replace credentials and cluster host).

   Generate a session secret (32+ characters):

   ```bash
   openssl rand -base64 32
   ```

   Add `AUTH_SECRET=` with that value to `.env.local`.

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000). Use **Create clinic account** to register a workspace, then sign in with your clinic ID (slug), email, and password. Clinic routes (`/dashboard`, `/settings`) require a session.

## Authentication (Step 3)

| Route | Purpose |
|-------|---------|
| `/register` | Create a clinic + admin user |
| `/login` | Sign in with clinic ID, email, password |
| `/dashboard` | Clinic workspace (protected) |
| `/settings` | Clinic settings — admins can edit; staff can view |

Passwords are hashed with **bcrypt**. Sessions use an **httpOnly** JWT cookie (`AUTH_SECRET`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run lint` | ESLint |
| `npm run db:sync-indexes` | Create/update MongoDB indexes from Mongoose schemas |

## Project structure

```
src/
  app/              # App Router pages and API routes
  components/       # Reusable React components
  lib/
    mongodb.ts      # cached Mongoose connection
    db/             # clinic-scoped query helpers
  models/           # Clinic, User, Patient, WaitingListEntry, Appointment, Match, ImportHistory
  services/         # Auth and clinic settings
  lib/auth/         # Sessions, passwords, access guards
  types/            # Shared TypeScript types
docs/
  DATA_MODEL.md     # relationships, indexes, tenancy rules
```

After configuring `.env.local`, push indexes to Atlas:

```bash
npm run db:sync-indexes
```

## Quality and pilot (Step 9)

| Command | Purpose |
|---------|---------|
| `npm test` | Unit tests — CSV, matching, tenancy, auth roles |
| `npm run test:integration` | MongoDB checks (tenancy, concurrent recovery) |
| `npm run seed:pilot -- --slug=your-clinic-slug` | Load sample waiting list + cancellations |

Launch checklist, GDPR review, DPA outline, backups, and pilot runbook: **[docs/MVP_LAUNCH.md](docs/MVP_LAUNCH.md)**.

Optional: set `ERROR_WEBHOOK_URL` in `.env.local` for server error notifications (see [docs/BACKUPS_AND_MONITORING.md](docs/BACKUPS_AND_MONITORING.md)).