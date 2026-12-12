# Win Nal9ah — Project Status

**Model:** hybrid local marketplace — product orders, service reservations, direct communication.
**Scope:** customer, seller, admin and AI features. Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · Features: [`docs/FEATURE_MATRIX.md`](docs/FEATURE_MATRIX.md).

_Last updated: 2026-12-12_

Backend groundwork: an Express + TypeScript + MongoDB API in `server/` serving the public catalogue (`/api/v1`: categories, shops, products, services, occupancy, search) with the same contract as the frontend mocks; in-memory MongoDB auto-seeded in development; 24 API tests. Seed data set (`server/seed/`): 46 shops across all 24 governorates, 236 products, 27 services, 220 orders, 180 reservations, 209 reviews. Deterministic generator + consistency checker (`npm run seed:generate`, `npm run seed:check`).

## Current state

Frontend only, running on centralized mock data behind API-ready services (`VITE_USE_MOCKS`).

Done
- Foundation: Vite + React 19 + TS, Tailwind v4 tokens, React Router, TanStack Query, Axios client, shared layout and UI primitives.
- Homepage, shop catalogue (`/shops`, URL-synced filters, pagination), shop profile (`/shops/:id`).
- Phase 1.3: catalogue model aligned with the hybrid model (product variants + stock, derived availability, `Service` type, WhatsApp contact, rating fields); paginated product service; `/products` catalogue (search, category, price, availability, sort, load more); `/products/:id` details (gallery, variant selector, stock status, sold-by, similar products). First feature module: `src/features/catalog/`.
- Phase 1.4: services (mocks, API, `/services` catalogue, `/services/:id` with a 7-day slot picker derived from weekly availability, shop Services tab; service-only shops hide the empty Products tab); `/categories` bento page with per-category counts; global search (`/search` with All/Shops/Products/Services tabs, `features/search/`); ⌘K / Ctrl+K / "/" command palette (native `<dialog>`, keyboard navigation, match highlighting, recent searches); route-level code splitting with a navigation progress bar.

- Phase 2.1 + 3.1 (customer core): mock persistence layer (`src/mocks/db.ts`, localStorage) behind API-shaped services; auth (login/register with role choice, demo accounts, session query, `RequireAuth`, account menu); favorites for products/shops/services with optimistic hearts; shop-scoped cart (persisted store, drawer, free-delivery progress); checkout (delivery + COD or pickup, Zod-validated, server-side price/stock re-check in the mock); orders list + details with live status timeline (mock seller simulation), cancel while pending/confirmed; account overview with profile editing; toast notifications.
- Phase 3.2 (service bookings + hardening): two-week slot picker with live seat counts and party size; booking requests with server-side capacity/slot/double-booking checks; simulated shop answers (confirm or propose an earlier time); My reservations with accept/decline proposal, cancel and .ics export. Hardening: all pages moved into `features/`; mocks lazy-loaded via `loadMocks()` and hashed mock passwords; checkout re-pricing with a change notice and 409 on stale carts; Vitest with 47 unit tests over business rules.

- Phase 2.2 + 4.1 (seller onboarding + workspace shell): `/seller/*` behind a seller-role guard (`RequireRole`); four-step onboarding wizard (shop details, location & contact, weekly opening hours, review) creating the shop through `POST /seller/shop`; new shops appear immediately in the public catalogue, search and category counts; verification request (`unverified → pending`) with document type and registration number; seller dashboard with today's orders/bookings/revenue, awaiting-reply counts, 7-day revenue chart, upcoming bookings and recent orders. The demo seller owns Couture Lella with a week of seeded bookings. 63 unit tests.

- Objective 4 (frontend finalization and optimization): contact page (`/contact`, validated form, mock persistence, unit-tested schema); CSS-only entrance animations and hover/press effects with a global `prefers-reduced-motion` rule; accessibility pass (`lang="en"`, WCAG AA contrast fixes, one `h1` per page, heading order); performance pass (non-blocking fonts, `robots.txt`, Open Graph tags). Lighthouse (mobile, production build, 2026-12-12): home 99 / 100 / 100 / 100, shops 98 / 100 / 100 / 100, contact 100 / 100 / 100 / 100 (performance / accessibility / best practices / SEO). `public/_redirects` for Netlify. 68 unit tests.

Remaining for Objective 4 (by hand)
- Test on Chrome, Firefox and a real phone; fill in the team roles table in the README; deploy (Netlify or Vercel).
- Pages in the Objective 2 sitemap that don't exist yet: Promotions, Map, Admin space (not started; the map needs a new dependency).
- Possible further optimization: hero images are served larger (640 px) than displayed (about 150 px on mobile); resizing them would save about 75 KB.

Remaining gaps
- Ratings are typed but not displayed (reviews arrive in phase 3).
- Shared UI still lives in layer folders (`components/`, `hooks/`, `lib/`); move to `shared/` when next touched.
- Verification requests stay `pending` until the admin queue exists (phase 5); document upload waits for media storage (Cloudinary, phase 6).

## Roadmap

| # | Phase | Key deliverables | Status |
|---|---|---|---|
| 1 | Public marketplace | product + service catalogues and details, categories page, global search, shop services tab, model alignment (services, variants, stock) | ✅ |
| 2 | Auth & onboarding | login/register (customer, seller), session handling, route guards, seller shop creation + verification request | ✅ (password reset with backend) |
| 3 | Customer features | shop-scoped carts, checkout, order tracking, service booking, reservations, reviews, favorites/follows, notifications, messaging UI | 🟡 cart, checkout, orders, favorites, bookings done; reviews, messaging, notifications pending |
| 4 | Seller workspace | dashboard, shop settings, product/variant/stock CRUD, service availability, order & reservation management, promotions, analytics | 🟡 workspace shell + dashboard done |
| 5 | Admin workspace | stats, users, verification queue, shops, categories, reports/moderation, activity logs | ⬜ |
| 6 | Backend | Express modular monolith, MongoDB models, auth, policies, status machines, Cloudinary uploads | 🟡 foundation, models, seed loader and public catalogue API done; auth next |
| 7 | Integration | replace mocks, real-time messaging/notifications (Socket.IO), maps | ⬜ |
| 8 | AI | RAG chatbot, business assistant, image search, recommendations (Atlas Vector Search) | ⬜ |
| 9 | Hardening | security review, tests, performance, deployment | ⬜ |

Phases 2–5 are built against mock services with the same contracts the backend will implement, so Phase 7 swaps transport only.

## Recommended next milestone — Phase 4.2: answer orders and bookings

1. Incoming orders: confirm/reject and status updates from the seller workspace (replaces the mock order simulation for seller-owned shops).
2. Booking agenda: confirm/decline or propose another time (replaces the mock reservation simulation for seller-owned shops).
3. Shop settings: edit profile, contact and weekly hours (reuses the onboarding schema and `WeeklyHoursField`).
4. Public demo deployment (Netlify or Vercel) now that the seller side is visible.
