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

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000). The home page shows app and database status. You can also hit [http://localhost:3000/api/health](http://localhost:3000/api/health) directly.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run lint` | ESLint |

## Project structure

```
src/
  app/              # App Router pages and API routes
  components/       # Reusable React components
  lib/mongodb.ts    # default `connectDB()` Mongoose connection (cached for dev)
  models/           # Mongoose models (next steps)
  types/            # Shared TypeScript types
```

## Next steps

- Define appointment and outreach models under `src/models/`
- Add authentication and tenant scoping
- Build recovery workflows and notifications