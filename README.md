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
| `npm test` | Unit tests (Vitest); `npm run test:watch` while developing |
| `npm run seed:generate` / `seed:check` | Regenerate / verify the backend seed data set |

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
| Customer (has a past order and booking) | `amira@demo.example` |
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
- If a price or stock level changes after you add an item, **checkout explains the change** and asks you to accept it before ordering.

**Service bookings**
- Pick a day and time over the next two weeks. Slots show live seats left, full slots are disabled, and group workshops let you choose how many people.
- Send a booking request (no payment; you pay at the shop). The simulated shop answers after about 20 seconds: it confirms, or, for private appointments from 16:00, suggests an earlier time you can accept or decline.
- **My reservations** shows upcoming, past and cancelled bookings, with cancel and **Add to calendar** (.ics).

**Help**
- **Contact** (`/contact`): a validated form (name, email, subject, message). Messages are saved in the browser's mock database in mock mode; signed-in visitors get name and email prefilled.

**Coming next:** seller onboarding and the seller dashboard, then admin, backend and AI features.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router 7 (lazy routes) · TanStack Query · React Hook Form + Zod · Axios · lucide-react · Vitest.

## Project structure

```
src/
  app/            App providers and router (every page except home is code-split)
  config/         routes, env, commerce rules (delivery fee, governorates)
  features/       feature modules: api/ (services), hooks/, lib/, components/, pages/
    account/      account layout and overview
    auth/         login, register, session, RequireAuth
    cart/         cart store and drawer
    catalog/      shops, products, services, categories
    contact/      contact form, schema and service
    favorites/    favorites API, heart button, page
    home/         landing page sections
    orders/       checkout (with re-pricing), orders list, order details
    reservations/ booking rules, booking dialog, reservations pages, calendar export
    search/       global search page and command palette
  components/     shared UI (ui/), layout (Navbar, Footer, AccountMenu), marketplace cards
  pages/          app-level pages (error, not found)
  mocks/          TEMPORARY mock backend: data, localStorage "database" (db.ts), simulations
  test/           shared test fixtures
  lib/ hooks/ types/
```

### How data flows

Pages never touch mock data directly. Each feature calls a **service** (`features/*/api/*.service.ts`) that either reads mocks or calls the API, depending on `VITE_USE_MOCKS`:

```ts
export async function getServices(query) {
  if (env.useMocks) {
    const { mockResponse, mockServices, paginate } = await loadMocks()
    return mockResponse(paginate(applyServiceQuery(mockServices, query), query.page, query.pageSize))
  }
  const { data } = await apiClient.get('/services', { params: query })
  return data
}
```

Mocks are only reachable through `loadMocks()` (a dynamic import), so a build with `VITE_USE_MOCKS=false` never downloads them. Business rules (slot generation, booking validation, cart re-pricing, order status steps) are pure functions in `features/*/lib/`, shared by the UI and the mock backend and covered by unit tests.

Services define the contract the backend must implement. Connecting the backend means implementing the same endpoints and setting `VITE_USE_MOCKS=false`, with no page changes. Server state goes through TanStack Query hooks (`use*.ts`, with query-key factories). The cart is client state (`cart-store.ts`, persisted per device). Toasts use a small store (`lib/toast-store.ts`).

### Conventions

- Mock data lives only in `src/mocks/` and is imported only through `loadMocks()`. Never use real contact details (use `.example` domains).
- New business rules get a unit test next to them (`*.test.ts`).
- Forms use React Hook Form + Zod schemas; validation messages are user-facing sentences.
- Prices are in TND; format with `formatPrice` / `formatServicePrice` from `lib/format.ts`.
- Accessibility: labelled controls, keyboard support for menus, dialogs and radio groups, and reduced-motion respected for animations.
- Work happens on `feat/*` branches; `PROJECT_STATUS.md` is updated at the end of each milestone.

## Accessibility and performance

**Accessibility**
- One `h1` per page, labelled form controls with linked error messages, `aria-label` on icon-only buttons, descriptive `alt` text, and a "Skip to content" link.
- Dialogs (cart, search, booking) use the native `<dialog>`: focus is trapped, Escape closes, and focus returns to the trigger.
- Colour pairs were checked against WCAG AA (4.5:1 for normal text); the `turquoise-700` token and placeholder colour were adjusted where they failed.
- Animations are light, CSS-only, and switched off for visitors who set `prefers-reduced-motion: reduce`.
- `<html lang="en">` matches the UI language.

**Performance**
- Every page except the home page is code-split (lazy routes); mock data is a separate chunk loaded only in mock mode.
- Images are WebP, lazy-loaded below the fold, and the hero image is loaded with high priority.
- Google Fonts load without blocking the first render; the page entrance animation only runs after the first in-app navigation, so it never delays the largest contentful paint.

**Lighthouse** (mobile profile, production build served by `npm run preview`, headless Chrome, 2026-12-12; scores vary a little between runs):

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home `/` | 99 | 100 | 100 | 100 |
| Shops `/shops` | 98 | 100 | 100 | 100 |
| Contact `/contact` | 100 | 100 | 100 | 100 |

To reproduce: `npm run build && npm run preview`, then `npx lighthouse http://localhost:4173 --only-categories=performance,accessibility,best-practices,seo`.

## Deployment

The app is a static single-page app: build with `npm run build` and publish `dist/`. `public/_redirects` (`/* /index.html 200`) makes deep links such as `/products/...` work on Netlify; other hosts need an equivalent fallback to `index.html`.

## Team roles

Fill in before submission.

| Name | Role | Contributions |
|---|---|---|
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## Docs

- [`PROJECT_STATUS.md`](PROJECT_STATUS.md): current state, roadmap, next milestone
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): system, frontend and backend architecture
- [`docs/FEATURE_MATRIX.md`](docs/FEATURE_MATRIX.md): features by role, phase and status
