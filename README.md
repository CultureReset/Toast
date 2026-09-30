# toast

A restaurant point-of-sale and management platform: marketing site, staff dashboard, and guest online ordering, for many restaurants at once.

## What it is

A self-contained rebuild of the kind of product the commercial "Toast" restaurant platform offers
(this repo is an independent lookalike, not connected to that company). Each business is an
"organisation" with locations, staff, menus and sales, and a person only sees the locations they
have been granted access to. It does not take real card payments and does not send email.

## How it works

- Monorepo using npm workspaces: `apps/web`, `apps/server`, `packages/database`.
- `apps/server` (Express + TypeScript): entry `src/server.ts` and `src/app.ts`; `src/routes/index.ts`
  mounts `/auth`, `/restaurants`, `/team`, `/menus`, `/orders`, `/payments`, `/customers`, `/floor`,
  `/labor`, `/inventory`, `/reports`, `/settings`, `/marketing`, `/devices`, `/storefront`, `/leads`
  (modules in `src/modules/*`). Middleware covers JWT auth, role checks, per-location scoping, rate limits
  and zod validation. Order pricing is in `modules/orders/order.service.ts`. Tests use vitest and supertest.
- `apps/web` (Next.js 15): marketing pages in `src/app/(marketing)`, sign-in and sign-up in `(auth)`,
  the operator dashboard in `(dashboard)`, and guest ordering at `src/app/order/[slug]`.
  The API client is `src/lib/api.ts`.
- `packages/database`: the Prisma schema (38 models), one init migration, and a seed script that creates a
  demo restaurant with 90 days of orders. It is the only code that talks to PostgreSQL 16 (via `docker-compose.yml`).
- Card payments are recorded as ledger entries only; there is no payment gateway or mail client in `apps/server/src`.

## Run it

Not executed while writing this README. From the repo's own scripts:

```bash
cp apps/server/.env.example apps/server/.env
cp apps/server/.env packages/database/.env
cp apps/web/.env.example apps/web/.env.local
npm run db:up        # PostgreSQL via Docker
npm run setup
npm run db:migrate
npm run db:seed
npm run dev          # web :3000, server :4000
```

Server env var names: `NODE_ENV`, `PORT`, `API_URL`, `WEB_URL`, `CORS_ORIGINS`, `DATABASE_URL`,
`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`, `BCRYPT_ROUNDS`,
`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`, `AUTH_RATE_LIMIT_MAX`, `AUTH_IP_RATE_LIMIT_MAX`.
Web: `NEXT_PUBLIC_API_URL`. Other commands: `npm test`, `npm run typecheck`, `npm run build`, `npm run db:reset`.

## Status

Stalled: a substantial, coherent Aug 2026 rebuild with no payment gateway, no email, and no link to any other repo.

## Where it fits

```mermaid
flowchart LR
  G[Guest] -->|/order/slug| W["apps/web (Next.js)"]
  S[Staff] --> W
  W -->|NEXT_PUBLIC_API_URL| A["apps/server (Express API)"]
  A --> D["packages/database (Prisma)"]
  D --> P[(PostgreSQL 16)]
```

## Related repos

- `menu-builder`: overlaps conceptually (menus and specials); no shared files.
- `google-business`: written in the same style and period; a different product.
- `the-ghost-ai-` (branch `claude/redhat-model-hardware-sales-iejnvo`): its status notes name Toast as a possible POS connector target; this repo is not that connector.
