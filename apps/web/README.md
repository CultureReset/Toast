# Toast — Web

The Toast front end: the marketing site, authentication, the operator dashboard,
and the public guest-ordering storefront.

Built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + SWR + Recharts**.

Talks to the [Toast API](https://github.com/CultureReset/API).

---

## Quick start

```bash
cp .env.example .env.local     # point NEXT_PUBLIC_API_URL at the API
npm install
npm run dev                    # http://localhost:3000
```

The API must be running first (default `http://localhost:4000/api/v1`).

Sign in with the seeded demo account — the login screen has a one-click button
for it:

```
owner@harborandvine.com / Toast1234
```

---

## What's in here

### Marketing site — `src/app/(marketing)`

| Route | Page |
|---|---|
| `/` | Home — hero, products, segments, testimonials, pricing teaser |
| `/products/[slug]` | POS · Online Ordering · Payments · Payroll · Marketing · Reporting |
| `/restaurant-types/[slug]` | Full service · Quick service · Café · Bar · Pizza · Fine dining |
| `/pricing` | Three tiers plus FAQ |
| `/why-toast`, `/resources` | Positioning and guides |
| `/demo` | Demo request form — posts to `/leads` |
| `/privacy`, `/terms` | Legal templates |

Product and segment pages are generated from `src/lib/content.ts` and
prerendered at build time.

### Auth — `src/app/(auth)`

`/login` (with PIN-free email sign-in), `/signup` (two-step, creates the
organization, location and a starter menu), `/forgot-password`,
`/reset-password`.

### Dashboard — `src/app/(dashboard)/dashboard`

| Route | What it does |
|---|---|
| `/dashboard` | Live overview — sales, orders, average check, tips, trend, best sellers, open checks |
| `/orders` | Filterable order list, detail drawer, void lines, apply discounts, take payment |
| `/kitchen` | Kitchen display — ticket cards banded by age, advance through prep states |
| `/floor` | Floor plan by section with the open check on each table |
| `/menus` | Menus, groups, items, modifier groups; 86 an item in one click |
| `/team` | Staff CRUD with roles, hourly rates and POS PINs, plus the time clock |
| `/customers` | Guest CRM — history, loyalty, marketing opt-in |
| `/inventory` | Stock levels, counts, vendors |
| `/reports` | Sales, product mix, labor, servers, channels |
| `/payments` | Every tender with tips and refunds |
| `/marketing` | Campaigns, audiences, gift cards |
| `/devices` | Terminals, KDS, printers |
| `/settings` | Location, hours, tax, discounts, online ordering, your profile |

### Guest ordering — `src/app/order/[slug]`

Public, no login. Live menu, item customization with required/optional modifier
groups, cart, and checkout for pickup, delivery or curbside. The total shown is
quoted from the server so tax is exact — the guest is never charged a different
number than the one on the button.

---

## Architecture

```
src/
  app/
    (marketing)/     Public site, its own header/footer layout
    (auth)/          Split-screen auth layout
    (dashboard)/     Protected shell with sidebar + location switcher
    order/[slug]/    Public storefront
  components/
    ui/              Buttons, fields, modal, table, badges, toasts, icons
    marketing/       Header, footer, logo, section primitives
    dashboard/       Shell, stat tiles, range picker, charts
  lib/
    api.ts           Fetch client with token refresh
    session.tsx      Auth context and role gating
    types.ts         Shared API types
    utils.ts         Money, date and string formatting
    content.ts       Marketing page copy
```

### Auth

Access tokens live in memory with a `localStorage` mirror so a reload keeps you
signed in. On a 401 the client refreshes once and replays the request;
concurrent 401s collapse into a single refresh. `<SessionProvider>` restores the
session on first paint, and the dashboard shell redirects to `/login?next=…`
when there is no session.

### Multi-location

The location switcher writes the active restaurant to storage; every request
carries it as `X-Restaurant-Id`. The server still verifies membership, so the
header is a convenience, not a trust boundary.

### Roles

`useCan('MANAGER')` mirrors the server's role ranking, so the UI hides actions
the API would reject rather than showing a button that fails.

### Charts

Palette validated for the colorblind-safe checks (lightness band, chroma floor,
CVD separation, normal-vision floor, contrast). Single-measure charts use one
hue — color encodes magnitude, not identity — with direct value labels, thin
marks, recessive grids and a hover tooltip on every series.

Report date ranges snap to day boundaries. That is not cosmetic: the range
string is an SWR cache key, and a `to` of "right now" would change on every
render and restart the request forever.

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server on :3000 |
| `npm run build` / `start` | Production build and serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

---

## Notes before launch

- Swap the placeholder logo and wordmark in `src/components/marketing/Logo.tsx`
  and the marketing copy in `src/lib/content.ts` for your own brand and claims —
  the statistics on the marketing pages are illustrative.
- Have counsel review `/privacy` and `/terms`; they ship as templates.
- Card entry at guest checkout is a placeholder — wire a real payment element in
  before taking cards.
