# Toast

**What it is.** A restaurant management platform in the style of Toast POS, kept as one npm-workspaces monorepo: a Next.js web app, an Express API server and a Prisma/PostgreSQL database package. It is a generic restaurant SaaS and is not part of the A NEXT GENT / NODE product line.

**What it does.** A marketing site, sign-in and password reset, an operator dashboard (orders, kitchen, menus, floor, customers, inventory, payments, reports, team, devices, marketing, settings) and a public guest-ordering page. The API behind it is multi-tenant: an organisation has locations, and a person only sees locations they have a role at.

**Status.** Working prototype, last touched 2026-08-30 (4 commits, none since). Card payments are ledger entries only and reset emails are not sent. The `API` repo holds an earlier standalone copy of the server; this repo is the consolidated one.

## Where it fits

Standalone. No link to Ghost, Paperclip, the approval gateway or other A NEXT GENT services. Related repos: `API` (the server alone, identical code apart from imports) and `n8n-intake-fh-toast-20261111` (a separate repo with "toast" in its name that I did not read; do not assume it is related).

## How it works

1. `packages/database` owns the Prisma schema, the single init migration, the seed, the starter menu/tax config (`src/starter-config.ts`) and a shared client. It builds to `dist/` and is imported as `@toast/database`; nothing else touches `@prisma/client` directly.
2. `apps/server` (Express) mounts 16 routers under `/api/v1` from `src/routes/index.ts`: auth, restaurants, team, menus, orders, payments, customers, floor, labor, inventory, reports, settings, marketing, devices, storefront (public) and leads (public).
3. Every protected request goes through `requireAuth`, then `resolveRestaurant` (location from route, `X-Restaurant-Id` header or sole membership, membership verified), then `requireRole` where needed. Request bodies are checked with zod (`validate.ts`).
4. `modules/orders/order.service.ts` prices checks in integer cents: lines, discounts, service charges, then tax; tip is added with the payment. `modules/payments` records tenders and refunds without calling a card processor.
5. Auth uses 15-minute JWT access tokens plus rotating hashed refresh tokens and POS PIN login. Rate limiting is keyed per IP and per targeted account.
6. `apps/web` (Next.js 15, React 19, Tailwind 4, SWR, Recharts) calls the API through `src/lib/api.ts`, which keeps the access token in memory with a localStorage mirror and retries once through `/auth/refresh`. The most recent commit made the dashboard behave as a mobile web app.
7. Guest ordering at `/order/[slug]` uses the public storefront routes (menu, quote, place order, track order).

## What's inside

| Path | Contents |
|---|---|
| `apps/server/` | API: `src/app.ts`, `server.ts`, `config/env.ts`, `lib/`, `middleware/` (auth, tenant, rbac, validate, error, rateLimit), `modules/<domain>/`, `tests/` (units + supertest e2e) |
| `apps/web/src/app/(marketing)` | Home, products/[slug], restaurant-types/[slug], pricing, why-toast, resources, demo, privacy, terms |
| `apps/web/src/app/(auth)` | login, signup, forgot-password, reset-password |
| `apps/web/src/app/(dashboard)/dashboard` | customers, devices, floor, inventory, kitchen, marketing, menus, orders, payments, reports, settings, team, and the overview page |
| `apps/web/src/app/order/[slug]` | Public guest ordering |
| `apps/web/src/components/` | `dashboard/` (Shell, charts, widgets), `marketing/` (header, footer, sections, legal), `ui/` (kit, icons) |
| `apps/web/src/lib/` | `api.ts` client, `session.tsx`, `content.ts` (marketing copy), `types.ts`, `utils.ts` |
| `packages/database/` | `prisma/schema.prisma` (32 models), `migrations/20260830005541_init`, `seed.ts` (demo business "Harbor and Vine", 90 days of orders), `src/` client and starter config |
| `docker-compose.yml` | PostgreSQL 16 on :5432 |
| `package.json` | Workspace scripts below |

## Run / deploy

```
cp apps/server/.env.example apps/server/.env
cp apps/server/.env packages/database/.env
cp apps/web/.env.example apps/web/.env.local
npm run db:up        # Postgres via docker compose
npm run setup        # install, prisma generate, build database package
npm run db:migrate
npm run db:seed
npm run dev          # web :3000, server :4000
```

Other scripts: `build`, `start`, `typecheck`, `lint`, `test`, `db:deploy` (production), `db:reset`, `db:studio`, `db:down`.

Env var names: server `NODE_ENV`, `PORT`, `API_URL`, `WEB_URL`, `CORS_ORIGINS`, `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`, `BCRYPT_ROUNDS`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX`, `AUTH_IP_RATE_LIMIT_MAX`; web `NEXT_PUBLIC_API_URL`. No Dockerfile, CI or hosting config.

## Last month

Nothing. No commits since 2026-11-07. The whole history is 4 commits on 2026-08-30: build the web app (marketing, auth, dashboard, guest ordering), add the app icon, consolidate the platform into one repository (web + server + database), and make the dashboard a mobile web app. A second branch, `claude/repo-code-analysis-y4n1k7`, exists.

## Gaps and risks

- I did not install dependencies or run tests; the e2e tests need a live Postgres.
- Card payments, gift-card redemption and device records have no processor or hardware behind them. Reset emails are not sent.
- Duplicates the `API` repo's server code (and `apps/web/README.md` still links to `CultureReset/API` as the backend).
- Demo accounts, PINs and the docker-compose database login are local-only seed values documented in the README; `apps/server/src/config/env.ts` has a dev-only fallback JWT secret. No real secrets were noticed.
