# Win Nal9ah — Project Status

**Model:** hybrid local marketplace — product orders, service reservations, direct communication.
**Scope:** customer, seller, admin and AI features. Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · Features: [`docs/FEATURE_MATRIX.md`](docs/FEATURE_MATRIX.md).

_Last updated: 2026-11-27_

## Current state

Frontend only, running on centralized mock data behind API-ready services (`VITE_USE_MOCKS`).

Done
- Foundation: Vite + React 19 + TS, Tailwind v4 tokens, React Router, TanStack Query, Axios client, shared layout and UI primitives.
- Homepage, shop catalogue (`/shops`, URL-synced filters, pagination), shop profile (`/shops/:id`).
- Phase 1.3: catalogue model aligned with the hybrid model (product variants + stock, derived availability, `Service` type, WhatsApp contact, rating fields); paginated product service; `/products` catalogue (search, category, price, availability, sort, load more); `/products/:id` details (gallery, variant selector, stock status, sold-by, similar products). First feature module: `src/features/catalog/`.
- Phase 1.4: services (mocks, API, `/services` catalogue, `/services/:id` with a 7-day slot picker derived from weekly availability, shop Services tab; service-only shops hide the empty Products tab); `/categories` bento page with per-category counts; global search (`/search` with All/Shops/Products/Services tabs, `features/search/`); ⌘K / Ctrl+K / "/" command palette (native `<dialog>`, keyboard navigation, match highlighting, recent searches); route-level code splitting with a navigation progress bar.

- Phase 2.1 + 3.1 (customer core): mock persistence layer (`src/mocks/db.ts`, localStorage) behind API-shaped services; auth (login/register with role choice, demo accounts, session query, `RequireAuth`, account menu); favorites for products/shops/services with optimistic hearts; shop-scoped cart (persisted store, drawer, free-delivery progress); checkout (delivery + COD or pickup, Zod-validated, server-side price/stock re-check in the mock); orders list + details with live status timeline (mock seller simulation), cancel while pending/confirmed; account overview with profile editing; toast notifications.
- Phase 3.2 (service bookings + hardening): two-week slot picker with live seat counts and party size; booking requests with server-side capacity/slot/double-booking checks; simulated shop answers (confirm or propose an earlier time); My reservations with accept/decline proposal, cancel and .ics export. Hardening: all pages moved into `features/`; mocks lazy-loaded via `loadMocks()` and hashed mock passwords; checkout re-pricing with a change notice and 409 on stale carts; Vitest with 47 unit tests over business rules.

Remaining gaps in Phase 1
- Ratings are typed but not displayed (reviews arrive in phase 3).
- Shops, home and shared UI still live in layer folders (`pages/`, `services/`, `hooks/`, `components/`); migrate to `features/` when next touched.
- "Add to cart" is intentionally disabled until phase 3.

## Roadmap

| # | Phase | Key deliverables | Status |
|---|---|---|---|
| 1 | Public marketplace | product + service catalogues and details, categories page, global search, shop services tab, model alignment (services, variants, stock) | ✅ |
| 2 | Auth & onboarding | login/register (customer, seller), session handling, route guards, seller shop creation + verification request | 🟡 auth done; seller onboarding pending |
| 3 | Customer features | shop-scoped carts, checkout, order tracking, service booking, reservations, reviews, favorites/follows, notifications, messaging UI | 🟡 cart, checkout, orders, favorites, bookings done; reviews, messaging, notifications pending |
| 4 | Seller workspace | dashboard, shop settings, product/variant/stock CRUD, service availability, order & reservation management, promotions, analytics | ⬜ |
| 5 | Admin workspace | stats, users, verification queue, shops, categories, reports/moderation, activity logs | ⬜ |
| 6 | Backend | Express modular monolith, MongoDB models, auth, policies, status machines, Cloudinary uploads | ⬜ |
| 7 | Integration | replace mocks, real-time messaging/notifications (Socket.IO), maps | ⬜ |
| 8 | AI | RAG chatbot, business assistant, image search, recommendations (Atlas Vector Search) | ⬜ |
| 9 | Hardening | security review, tests, performance, deployment | ⬜ |

Phases 2–5 are built against mock services with the same contracts the backend will implement, so Phase 7 swaps transport only.

## Recommended next milestone — Phase 2.2 + 4.1: seller onboarding and seller dashboard

1. Seller onboarding wizard: shop details, category, location, opening hours, contact; verification request.
2. Seller workspace shell (`/seller/*`) with role guard and dashboard KPIs (today's orders and bookings, revenue chart).
3. Incoming orders: confirm/reject and status updates (replaces the mock order simulation for that shop).
4. Booking agenda: confirm/decline or propose another time (replaces the mock reservation simulation).
5. Public demo deployment (Netlify or Vercel) once the seller side is visible.
