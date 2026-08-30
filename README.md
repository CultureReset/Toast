# Toast

The whole platform in one repository: the web app, the API server, and the
database. Multi-tenant — every business is an organisation with its own
locations, staff, menus and sales, and a person only ever sees the locations
they have been granted access to.

```
toast/
  apps/
    web/          Next.js 15 — marketing site, auth, operator dashboard, guest ordering
    server/       Express + TypeScript — the API
  packages/
    database/     Prisma schema, migrations, seed, and the shared client
  docker-compose.yml
```

The database is its own package on purpose: it is the only code that talks to
PostgreSQL. Application code imports `@toast/database` and never reaches for
`@prisma/client` directly, so there is exactly one connection pool and the
storage layer stays swappable.

---

## Quick start

```bash
cp apps/server/.env.example apps/server/.env      # set DATABASE_URL and the JWT secrets
cp apps/server/.env packages/database/.env        # Prisma reads DATABASE_URL from here
cp apps/web/.env.example apps/web/.env.local      # point NEXT_PUBLIC_API_URL at the server

npm run db:up        # PostgreSQL 16 on :5432 via Docker
npm run setup        # install, generate the Prisma client, build the database package
npm run db:migrate   # create the schema
npm run db:seed      # demo business with 90 days of orders

npm run dev          # web on :3000, server on :4000
```

### Demo accounts

| Email | Password | Role |
|---|---|---|
| `owner@harborandvine.com` | `Toast1234` | Owner |
| `maya@harborandvine.com` | `Toast1234` | Admin |
| `andre@harborandvine.com` | `Toast1234` | Manager |
| `priya@harborandvine.com` | `Toast1234` | Server |
| `nour@harborandvine.com` | `Toast1234` | Kitchen |

POS quick-login PINs: `1111` (owner), `1234` (Maya), `3456` (Priya).

---

## Multi-tenancy

```
Organisation  ─┬─ Restaurant (location) ─┬─ Menus, floor plan, taxes, orders, staff schedule
               │                         └─ Membership (user + role at this location)
               ├─ Restaurant (location) …
               ├─ Guests, gift cards, loyalty  ← shared across the whole organisation
               └─ Users
```

Every request that touches location data passes through `resolveRestaurant`,
which resolves the active location from the route, the `X-Restaurant-Id` header
or the caller's sole membership — and **verifies membership before any query
runs**. Handlers then scope on `req.restaurantId`. One business can never read
another's data, and the header is a convenience rather than a trust boundary.

Roles rank `OWNER > ADMIN > MANAGER > {SERVER, BARTENDER, CASHIER} > KITCHEN >
READ_ONLY`. The web app mirrors the same ranking so it hides actions the API
would reject.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run setup` | Install, generate the Prisma client, build the database package |
| `npm run dev` | Run web and server together |
| `npm run dev:web` / `dev:server` | Run one of them |
| `npm run build` | Build database → server → web, in order |
| `npm run typecheck` | Typecheck every workspace |
| `npm test` | Run every workspace's tests |
| `npm run db:up` / `db:down` | Start and stop PostgreSQL |
| `npm run db:migrate` | Create and apply a migration |
| `npm run db:seed` | Seed demo data |
| `npm run db:reset` | Drop, re-migrate, re-seed |
| `npm run db:studio` | Browse the data |

---

## Where things live

| Looking for | Path |
|---|---|
| Marketing site | `apps/web/src/app/(marketing)` |
| Login, signup, password reset | `apps/web/src/app/(auth)` |
| Operator dashboard | `apps/web/src/app/(dashboard)/dashboard` |
| Guest ordering page | `apps/web/src/app/order/[slug]` |
| UI kit | `apps/web/src/components/ui` |
| API routes | `apps/server/src/modules/<domain>` |
| Auth, RBAC, tenancy | `apps/server/src/middleware` |
| Order pricing engine | `apps/server/src/modules/orders/order.service.ts` |
| Schema | `packages/database/prisma/schema.prisma` |
| Seed and starter menus | `packages/database/prisma/seed.ts`, `packages/database/src/starter-config.ts` |

---

## Before going live

1. Set real `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` — the server refuses to
   boot without them when `NODE_ENV=production`.
2. Set `CORS_ORIGINS` to your web origin.
3. Run `npm run db:deploy`, not `db:migrate`.
4. Card payments are recorded as ledger entries, not authorisations. Wire a real
   gateway into `apps/server/src/modules/payments` and the guest checkout.
5. Password-reset tokens are generated and stored but not emailed — connect a
   mail transport in `apps/server/src/modules/auth/auth.service.ts`.
