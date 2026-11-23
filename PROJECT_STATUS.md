# Win Nal9ah — Project Status

**Model:** hybrid local marketplace — product orders, service reservations, direct communication.
**Scope:** customer, seller, admin and AI features. Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · Features: [`docs/FEATURE_MATRIX.md`](docs/FEATURE_MATRIX.md).

_Last updated: 2026-11-23_

## Current state

Frontend only, running on centralized mock data behind API-ready services (`VITE_USE_MOCKS`).

Done
- Foundation: Vite + React 19 + TS, Tailwind v4 tokens, React Router, TanStack Query, Axios client, shared layout and UI primitives.
- Homepage, shop catalogue (`/shops`, URL-synced filters, pagination), shop profile (`/shops/:id`).
- Phase 1.3: catalogue model aligned with the hybrid model (product variants + stock, derived availability, `Service` type, WhatsApp contact, rating fields); paginated product service; `/products` catalogue (search, category, price, availability, sort, load more); `/products/:id` details (gallery, variant selector, stock status, sold-by, similar products). First feature module: `src/features/catalog/`.

Remaining gaps in Phase 1
- No service mocks, service pages or shop services tab yet (type exists).
- Ratings are typed but not displayed (reviews arrive in phase 3).
- Shops, home and shared UI still live in layer folders (`pages/`, `services/`, `hooks/`, `components/`); migrate to `features/` when next touched.
- "Add to cart" is intentionally disabled until phase 3.

## Roadmap

| # | Phase | Key deliverables | Status |
|---|---|---|---|
| 1 | Public marketplace | product + service catalogues and details, categories page, global search, shop services tab, model alignment (services, variants, stock) | 🟡 ~70% |
| 2 | Auth & onboarding | login/register (customer, seller), session handling, route guards, seller shop creation + verification request | ⬜ |
| 3 | Customer features | shop-scoped carts, checkout, order tracking, service booking, reservations, reviews, favorites/follows, notifications, messaging UI | ⬜ |
| 4 | Seller workspace | dashboard, shop settings, product/variant/stock CRUD, service availability, order & reservation management, promotions, analytics | ⬜ |
| 5 | Admin workspace | stats, users, verification queue, shops, categories, reports/moderation, activity logs | ⬜ |
| 6 | Backend | Express modular monolith, MongoDB models, auth, policies, status machines, Cloudinary uploads | ⬜ |
| 7 | Integration | replace mocks, real-time messaging/notifications (Socket.IO), maps | ⬜ |
| 8 | AI | RAG chatbot, business assistant, image search, recommendations (Atlas Vector Search) | ⬜ |
| 9 | Hardening | security review, tests, performance, deployment | ⬜ |

Phases 2–5 are built against mock services with the same contracts the backend will implement, so Phase 7 swaps transport only.

## Recommended next milestone — Phase 1.4: services + categories + search

1. Service mocks (durations, prices, weekly availability) for service-type shops; `features/catalog` service API + hooks.
2. `/services` catalogue and `/services/:id` details with an availability preview (next open slots, read-only until phase 3 booking).
3. Shop profile "Services" tab alongside Products.
4. `/categories` page and a global `/search` page across shops, products and services (navbar search icon target).
5. Close Phase 1: remove remaining placeholder routes except auth.
