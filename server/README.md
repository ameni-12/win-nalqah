# Win Nal9ah API

Express 5 + TypeScript + MongoDB (Mongoose). It's a modular monolith, as described in [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md). Node 24 runs the TypeScript sources directly, so development needs no build step.

## Quick start

```bash
cd server
npm install
npm run dev          # http://localhost:5000/api/v1
```

Without `MONGODB_URI`, the API starts an **in-memory MongoDB** and loads the [seed data set](seed/README.md) on every start. Nothing needs to be installed, and every demo account uses the password `demo1234`.

To run the frontend against the API, start Vite from the repository root with `VITE_USE_MOCKS=false`. The Vite dev server proxies `/api` to port 5000. Only the public catalogue is served so far; accounts, orders and bookings still need the mocks.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Starts with watch mode; loads `server/.env` if present |
| `npm test` | API tests (Vitest + Supertest, each file on its own in-memory MongoDB) |
| `npm run typecheck` | `tsc --noEmit` over sources and tests |
| `npm run build` / `npm start` | Compiles to `dist/` / runs the compiled build |
| `npm run seed:load` | Replaces every collection in `MONGODB_URI` with the seed data set (refuses in production without `--force`) |

The seed data itself is generated and checked from the repository root (`npm run seed:generate`, `npm run seed:check`).

On Windows, run Vitest from a terminal opened at `D:\…` (uppercase drive letter). With a lowercase `d:` path, Vitest loads its runner twice and every suite fails.

## Configuration

Copy [`.env.example`](.env.example) to `server/.env`. The environment is validated at startup, and the process exits with a clear message if a value is invalid.

| Variable | Default | Notes |
|---|---|---|
| `NODE_ENV` | `development` | `production` requires `MONGODB_URI` |
| `PORT` | `5000` | |
| `MONGODB_URI` | *(empty → in-memory)* | Local MongoDB or Atlas (`mongodb+srv://…`) |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated |
| `LOG_LEVEL` | `debug` / `silent` / `info` by env | Pino levels |
| `DEMO_PASSWORD` | `demo1234` | Given to every seeded account |

## Endpoints (`/api/v1`)

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | `{ status, database, uptime }`; returns 503 when the database is down |
| GET | `/categories` | Ordered list |
| GET | `/categories/overview` | Each category with public shop, product and service counts |
| GET | `/shops` | `search`, `category` (slug), `city`, `featured`, `sort` (`featured` \| `newest` \| `name`), `page`, `pageSize` |
| GET | `/shops/cities` | Cities that have a public shop |
| GET | `/shops/:id` | Public profile; opening hours grouped for display |
| GET | `/products` | `search`, `category`, `shopId`, `minPrice` (inclusive), `maxPrice` (exclusive), `inStock`, `sort` (`popular` \| `newest` \| `price_asc` \| `price_desc`), paging |
| GET | `/products/:id` | |
| GET | `/services` | `search`, `category`, `shopId`, `sort` (also `duration`); price-on-request services sort last |
| GET | `/services/:id` | |
| GET | `/services/:id/occupancy` | Seats taken per upcoming slot start, for the slot picker |
| GET | `/search` | `q`, `limit` (1–50); returns shops, products and services groups, each `{ items, total }` |

**Response shapes:**
- Lists: `{ items, total, page, pageSize }`. The default `pageSize` is 50 and the maximum is 100.
- Bodies match the frontend types in `src/types/marketplace.ts`.

**Errors:**
- Always `{ message, details? }`.
- Invalid query parameters return 400 with `details: [{ path, message }]`.
- Unknown routes and unknown or malformed ids return 404.

**Visibility:** suspended or deleted shops, plus their products and services, never appear in public responses.

**Search:** searches are accent- and case-insensitive (`epices` finds "Épices du Sahara"). They match against a normalised `searchText` field that the seed loader builds. Product and service search also matches the shop name.

## Layout

```
src/
  app.ts            createApp(): middleware, /api/v1 routes, 404 + error handler
  server.ts         connect (or start in-memory DB + seed), listen, graceful shutdown
  config/env.ts     zod-validated environment
  lib/              db, logger (pino), errors, http helpers (input parsing, ids, paging), text, time
  middleware/       error handler
  modules/<domain>/ <domain>.model.ts, <domain>s.service.ts (+ routes and DTOs where exposed)
  seed/             loader (validates through the models, shifts dates by whole weeks) + CLI
test/               API and loader tests
```

### Seed loading

The loader shifts every date by a whole number of weeks, so the data set's reference date lands close to today. Weekdays stay the same, which keeps bookings aligned with service availability, and the demo always has recent orders and upcoming bookings. Documents are validated and cast through the Mongoose models, then bulk-inserted so the seeded timestamps are kept. All indexes are created first: unique emails, URLs (slugs), SKUs and order numbers, one review per user per item, and a 2dsphere index on shop locations.

## Next steps

- **Auth:** register, login, `/auth/me`, logout, with an httpOnly refresh cookie. The models and demo passwords are ready.
- **Seller endpoints:** the `/seller/*` contract the frontend already uses.
- **Customer actions:** orders and reservations, with the status machines enforced in the services.
