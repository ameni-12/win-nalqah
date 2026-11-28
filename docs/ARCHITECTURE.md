# Win Nal9ah — Architecture

Hybrid local-commerce platform: **product orders**, **service reservations** and **direct communication** between Tunisian customers and shops. Four areas: Customer app, Seller workspace, Admin workspace, AI services.

## 1. System architecture

Modular monolith. One deployable API with strict domain modules; one SPA with role-based areas.

```
┌──────────────────────────── React SPA (Vite) ────────────────────────────┐
│ Public marketplace │ Customer account │ Seller workspace │ Admin workspace │
│        TanStack Query · Axios · React Hook Form + Zod · React Router       │
└───────────────┬──────────────────────────────────────┬────────────────────┘
                │ REST /api/v1 (JSON, JWT)             │ Socket.IO (phase 7+)
┌───────────────▼──────────────────────────────────────▼────────────────────┐
│ Express API (TypeScript) — modular monolith                               │
│  middleware: auth · requireRole · ownership · validate(zod) · rateLimit   │
│  modules: auth users shops catalog inventory services carts orders        │
│           reservations reviews social messaging notifications promotions  │
│           moderation analytics audit ai                                    │
│  internal domain events (in-process emitter) → notifications, analytics,  │
│           audit, ai indexing                                               │
└───────┬───────────────┬───────────────┬───────────────┬───────────────────┘
        │               │               │               │
   MongoDB Atlas   Cloudinary      Maps provider    AI providers
   (+ Atlas Vector (media)         (geocoding,      (LLM, embeddings)
    Search)                         distance)
```

Decisions
- **Vector search:** MongoDB Atlas Vector Search for RAG and image similarity — no extra database.
- **Transactions:** stock decrement + order confirmation run in a Mongo transaction (Atlas replica set).
- **Redis:** not planned. Introduce only for Socket.IO horizontal scaling or a job queue (AI indexing) if needed.
- **Payments:** `cash_on_delivery`, `pay_in_store`, `pay_on_pickup`. Online payment later behind a `payments` module interface.
- **Auth:** short-lived JWT access token (memory) + rotating refresh token (httpOnly, Secure, SameSite cookie). bcrypt password hashes.
- **AI isolation:** `ai` module consumes domain events and read models; core flows never depend on it. Every AI endpoint degrades gracefully.

## 2. Frontend folder architecture

Target: **feature-based**. Migrate existing code progressively when a feature is next touched — no big-bang rewrite.

```
src/
  app/                 App, providers, router (route tree per area)
  layouts/             PublicLayout, AccountLayout, SellerLayout, AdminLayout, AuthLayout
  routes/              route guards: RequireAuth, RequireRole, GuestOnly
  features/
    auth/              api · hooks · schemas(zod) · components · pages
    catalog/           shops, products, services, categories, search (public)
    cart/              shop-scoped carts, checkout
    orders/            customer + seller order views
    reservations/      booking flow, slots, seller agenda
    reviews/  favorites/  messaging/  notifications/
    seller/            dashboard, shop settings, verification, inventory, analytics
    admin/             users, verification queue, moderation, categories, logs
    ai/                chatbot, assistant, image search, recommendations (later)
  shared/
    components/ui/     Button, SelectField, SearchField, FilterChip, Breadcrumbs, …
    components/layout/ Navbar, Footer
    lib/               api-client, query-client, format, cn
    hooks/             useDocumentTitle, useActiveSection, useDebounce …
    types/             cross-domain types (PaginatedResponse, ids, enums)
  mocks/               temporary data behind services (removed in integration phase)
```

Each feature: `api/*.service.ts` (Axios or mock), `hooks/use*.ts` (TanStack Query, query-key factory), `schemas/*.ts` (Zod, shared with forms), `components/`, `pages/`.

Current state (2026-11-26): `features/` holds `auth`, `account`, `cart`, `catalog`, `favorites`, `orders` and `search`. Routes are lazy-loaded (`app/router.tsx`). `RequireAuth` lives in `features/auth/components` and wraps `/account/*` and `/checkout/:shopId`. Mock persistence for users, session, favorites and orders is `mocks/db.ts` (localStorage). Mock services throw `ApiError` (`lib/api-error.ts`) with the same status codes the API will return. Client-only state (cart, toasts) uses small `useSyncExternalStore` stores, not a global state library.

Update (2026-11-27): all pages now live under `features/` (`home`, `catalog`, `reservations` added). Mocks are reachable only through `lib/mock-loader.ts` (dynamic import) and mock passwords are stored as salted digests. Business rules are pure functions in `features/*/lib/` (slots, booking validation, cart quote, order steps) with Vitest unit tests (`npm test`). Checkout re-prices the cart through `POST /orders/quote`; order placement rejects stale carts with 409. Reservation contract: `POST /reservations`, `GET /me/reservations[/:id]`, `POST /me/reservations/:id/cancel`, `POST /me/reservations/:id/{accept,decline}-proposal`, `GET /services/:id/occupancy`.

Update (2026-11-28): `features/seller/` holds the seller workspace (`SellerLayout`, onboarding wizard, verification, dashboard). `RequireRole` (`features/auth/components`) wraps `/seller/*`; sellers without a shop are redirected to `/seller/onboarding`. Seller contract: `GET /seller/shop` (404 before onboarding), `POST /seller/shop` (403 non-seller, 409 second shop or duplicate name, 422 unknown category), `POST /seller/shop/verification` (409 unless `unverified`/`rejected`), `GET /seller/dashboard`. Dashboard rules live in `features/seller/lib/dashboard.ts`: orders count on the day placed (cancelled excluded from revenue), bookings on their slot day (confirmed/completed with a price earn revenue). Mock: `db.sellerShops` holds owned shops; `catalogShops()` merges them into every public shop read.

Current → target mapping: `pages/home|shops|shop-details` → `features/catalog/pages`; `components/marketplace` → `features/catalog/components`; `services`, `hooks`, `types/marketplace.ts` → split per feature; `components/ui`, `lib` → `shared/`.

Route areas: public `/`, `/shops`, `/shops/:id`, `/products/:id`, `/services/:id`, `/categories`, `/search` · auth `/login`, `/register`, `/register/seller` · customer `/account/*` (cart, orders, reservations, favorites, messages) · seller `/seller/*` · admin `/admin/*`.

## 3. Backend module architecture

Current state (2026-11-28): `server/` runs on Node 24 directly from TypeScript (`node --watch src/server.ts`; `tsc` only type-checks and builds `dist/`). All nine collections have Mongoose models; the public catalogue is served under `/api/v1` with the frontend's existing contract. Without `MONGODB_URI` the server starts an in-memory MongoDB and loads `server/seed/data`. Read-only modules keep HTTP mapping in `*.routes.ts` and logic in `*.service.ts`; separate controllers and policies arrive with write endpoints. See `server/README.md`.

```
server/src/
  app.ts  server.ts  config/ (env via zod)  lib/ (db, logger, events, errors)
  middleware/  authenticate · requireRole · validate · errorHandler · rateLimit
  modules/<domain>/
    <domain>.model.ts       Mongoose schema + indexes
    <domain>.schemas.ts     Zod request/response validation
    <domain>.service.ts     business rules, status transitions, ownership checks
    <domain>.controller.ts  HTTP mapping only
    <domain>.routes.ts      routes + middleware
    <domain>.policy.ts      can(user, action, resource)
```

| Module | Responsibility |
|---|---|
| auth | register/login, refresh rotation, password reset, email verification |
| users | profiles, roles (`customer`, `seller`, `admin`), account status |
| sellerVerification | document submission, review, verified badge |
| shops | shop profile, hours, contact/WhatsApp, location (GeoJSON), ownership |
| catalog | categories, products, variants, search/filter, slugs |
| inventory | stock per variant, atomic reserve/release, low-stock events |
| services | service offerings, availability rules, exceptions, slot generation |
| carts | one cart per (customer, shop); price re-validation |
| orders | checkout, status machine, payment method, history snapshot |
| reservations | booking requests, status machine, alternatives, cancellation |
| reviews | ratings for shops/products/services, verified-purchase flag |
| social | favorites, followed shops |
| messaging | conversations, messages (REST now, Socket.IO later) |
| notifications | in-app notifications from domain events; email later |
| promotions | discounts/coupons per shop, validity windows |
| moderation | reports, moderation actions |
| analytics | interaction events, seller KPIs, admin metrics |
| audit | admin/seller activity log (append-only) |
| ai | RAG chat, business assistant, image search, recommendations |

### Status machines (enforced in services)

Order: `pending → confirmed → preparing → ready_for_pickup | out_for_delivery → completed`; `pending → rejected` (seller); `pending | confirmed → cancelled` (customer before `preparing`, seller any time before completion with reason). Stock decremented on `confirmed`, restored on `cancelled`.

Reservation: `requested → confirmed | rejected | alternative_proposed`; `alternative_proposed → confirmed (customer accepts) | cancelled (customer declines)`; `confirmed → completed | cancelled | no_show`. Slot capacity checked atomically on confirm.

Seller verification: `unverified → pending → verified | rejected`; `verified → suspended` (admin).

## 4. Core entity relationships

```mermaid
erDiagram
  USER ||--o| SELLER_VERIFICATION : submits
  USER ||--o{ SHOP : owns
  CATEGORY ||--o{ SHOP : classifies
  CATEGORY ||--o{ PRODUCT : classifies
  SHOP ||--o{ PRODUCT : sells
  PRODUCT ||--|{ VARIANT : "has (embedded, holds stock)"
  SHOP ||--o{ SERVICE : offers
  SERVICE ||--o{ AVAILABILITY_RULE : "weekly rules + exceptions"
  USER ||--o{ CART : has
  SHOP ||--o{ CART : "scopes (1 cart per user+shop)"
  USER ||--o{ ORDER : places
  SHOP ||--o{ ORDER : receives
  ORDER ||--|{ ORDER_ITEM : "embedded price/name snapshot"
  USER ||--o{ RESERVATION : books
  SERVICE ||--o{ RESERVATION : "is booked by"
  USER ||--o{ REVIEW : writes
  REVIEW }o--|| SHOP : "targets shop | product | service"
  USER ||--o{ FAVORITE : saves
  USER ||--o{ FOLLOW : follows
  CONVERSATION ||--|{ MESSAGE : contains
  USER ||--o{ CONVERSATION : "participates (customer + shop)"
  USER ||--o{ NOTIFICATION : receives
  SHOP ||--o{ PROMOTION : runs
  USER ||--o{ REPORT : files
  USER ||--o{ ACTIVITY_LOG : "acts (admin/seller)"
  USER ||--o{ INTERACTION_EVENT : generates
  PRODUCT ||--o| EMBEDDING : "image/text vectors"
```

Modelling rules
- Reference across aggregates (`shopId`, `userId`); embed what is owned and read together (variants, order items, opening hours, availability rules).
- Order items and reservation details store **snapshots** (name, price, duration) so history survives catalogue edits.
- `Shop.location` is GeoJSON `Point` with `2dsphere` index; `Shop.ratingAvg/ratingCount` denormalised, updated by review events.
- Unique indexes: `user.email`, `shop.slug`, `cart (userId, shopId)`, `review (userId, targetType, targetId)`.
- Soft delete (`deletedAt`) for shops, products, services; hard delete never for orders/reservations.
