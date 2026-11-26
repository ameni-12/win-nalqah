# Win Nal9ah

A hybrid local marketplace for Tunisia: customers discover shops, order products, book services and talk to sellers. Sellers and admins get their own workspaces (in progress).

> **Status:** frontend only. Everything runs on mock data behind API-shaped services, so the UI is fully usable before the backend exists. See [`PROJECT_STATUS.md`](PROJECT_STATUS.md) for the roadmap.

## Quick start

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check and production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

### Environment

Copy `.env.example` to `.env` if you need to change defaults.

| Variable | Default | Purpose |
|---|---|---|
| `VITE_USE_MOCKS` | `true` | `false` calls the real API instead of mock data |
| `VITE_API_URL` | `/api` | Backend base URL (used when mocks are off) |

## Demo accounts

Password for both: `demo1234` (also one click away on the login page).

| Role | Email |
|---|---|
| Customer (has a past order) | `amira@demo.example` |
| Seller | `lella@demo.example` |

You can also register new accounts. Mock data is stored in your browser's `localStorage`; clear site data to reset it.

## What you can do

**Discover**
- Browse shops, products and services with URL-synced filters, sorting and "load more".
- Product pages with variants and live stock status; service pages with a 7-day time-slot picker.
- Categories overview with counts per category.
- Global search at `/search`, or press **Ctrl K** / **⌘K** / **/** anywhere for the quick-search palette.

**Customer account**
- Register (customer or seller), log in, edit your profile.
- Save products, shops and services to **favorites** (heart icon).
- **Cart** grouped by shop, with a free-delivery progress bar (free from 150 DT).
- **Checkout** per shop: home delivery with cash on delivery, or pickup in store.
- **Order tracking** with a live status timeline. New orders move from confirmed to shipped over about 5 minutes (simulated seller), and can be cancelled while pending or confirmed.

**Coming next:** service bookings and reservations, the seller dashboard, then admin, backend and AI features.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router 7 (lazy routes) · TanStack Query · React Hook Form + Zod · Axios · lucide-react.

## Project structure

```
src/
  app/            App providers and router (every page except home is code-split)
  config/         routes, env, commerce rules (delivery fee, governorates)
  features/       feature modules: api/ (services), hooks/, lib/, components/, pages/
    account/      account layout and overview
    auth/         login, register, session, RequireAuth
    cart/         cart store and drawer
    catalog/      products, services, categories
    favorites/    favorites API, heart button, page
    orders/       checkout, orders list, order details
    search/       global search page and command palette
  components/     shared UI (ui/), layout (Navbar, Footer, AccountMenu), marketplace cards
  pages/          home, shops and shop details (moving into features/ when next touched)
  mocks/          TEMPORARY data and the localStorage "database" (db.ts)
  lib/ hooks/ types/
```

### How data flows

Pages never touch mock data directly. Each feature calls a **service** (`features/*/api/*.service.ts`) that either reads mocks or calls the API, depending on `VITE_USE_MOCKS`:

```ts
export async function getServices(query) {
  if (env.useMocks) return mockResponse(applyServiceQuery(mockServices, query))
  const { data } = await apiClient.get('/services', { params: query })
  return data
}
```

Services define the contract the backend must implement. Connecting the backend means implementing the same endpoints and setting `VITE_USE_MOCKS=false`, with no page changes. Server state goes through TanStack Query hooks (`use*.ts`, with query-key factories). The cart is client state (`cart-store.ts`, persisted per device). Toasts use a small store (`lib/toast-store.ts`).

### Conventions

- Mock data lives only in `src/mocks/` and is marked temporary. Never use real contact details (use `.example` domains).
- Forms use React Hook Form + Zod schemas; validation messages are user-facing sentences.
- Prices are in TND; format with `formatPrice` / `formatServicePrice` from `lib/format.ts`.
- Accessibility: labelled controls, keyboard support for menus, dialogs and radio groups, and reduced-motion respected for animations.
- Work happens on `feat/*` branches; `PROJECT_STATUS.md` is updated at the end of each milestone.

## Docs

- [`PROJECT_STATUS.md`](PROJECT_STATUS.md): current state, roadmap, next milestone
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): system, frontend and backend architecture
- [`docs/FEATURE_MATRIX.md`](docs/FEATURE_MATRIX.md): features by role, phase and status
