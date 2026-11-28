# Seed data set

Fictional marketplace data for developing and demoing the Win Nal9ah backend. There is one JSON array per MongoDB collection in [`data/`](data/), following the model in [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md).

All names, phone numbers, emails, registration numbers and reviews are invented. Emails use the reserved `example` domain, and phone numbers follow the pattern `2X 000 NNN`.

| Collection | Count | Notes |
|---|---|---|
| `categories` | 6 | Same slugs as the frontend (`fashion`, `food-grocery`, …) |
| `users` | 127 | 1 admin, 80 customers, 46 sellers (one per shop) |
| `shops` | 46 | All 24 governorates; GeoJSON `Point`, weekly hours, verification state |
| `products` | 236 | Embedded variants with SKU, price and stock; some made to order |
| `services` | 27 | Duration, capacity, weekly availability rules |
| `orders` | 220 | Item snapshots, delivery/pickup, full status history |
| `reservations` | 180 | Past and upcoming (up to 14 days ahead), seat capacity respected |
| `reviews` | 209 | Verified reviews from completed orders and bookings, some with seller replies |
| `favorites` | 238 | Products, shops and services |

## Commands

```bash
npm run seed:generate   # rewrite data/*.json (deterministic: same output every run)
npm run seed:check      # verify consistency; exits 1 on any problem
```

Edit [`content.mjs`](content.mjs) to change the shops, product and service templates or the review phrases. Edit [`generate.mjs`](generate.mjs) to change volumes and distributions. After any change, run both commands and commit the regenerated `data/`.

## Demo accounts

| Role | Email | Notes |
|---|---|---|
| Admin | `admin@demo.example` | |
| Customer | `amira@demo.example` | About 10 orders and 10 bookings |
| Seller | `lella@demo.example` | Owns Couture Lella (Sousse), service-only |

Passwords are **not** in the data set. The loader must hash one shared demo password with bcrypt for every user.

## Conventions

- **Ids**: stable 24-hex ObjectId strings. The loader converts `_id` and every `*Id` field to `ObjectId`. Embedded variants also have `_id`s, which order items reference as `variantId`.
- **Time**: every date is relative to a fixed reference instant (`manifest.json → anchor`, 2026-11-28 10:00 UTC). Instants are ISO 8601 UTC. Booking slots are local Tunisian time (`Africa/Tunis`, UTC+1 all year) written `YYYY-MM-DDTHH:mm`, as in the frontend. To keep the demo current, a loader can shift every date by `now − anchor`.
- **Money**: TND as numbers. The delivery fee is 7 TND below 150 TND and free above, or for pickup (same rule as `src/config/commerce.ts`).
- **Snapshots**: orders and reservations copy names and prices at the time of purchase, so they survive later catalogue edits.
- **Ratings**: `rating: { average, count }` on shops, products and services is computed from published reviews of that target.
- **Images**: paths to the frontend placeholders in `public/images/mock/`. They will be replaced by Cloudinary uploads.

## Status values (backend contract)

The data follows the status machines in `docs/ARCHITECTURE.md`. The checker enforces every transition.

- **Order**: `pending → confirmed → preparing → ready_for_pickup | out_for_delivery → completed`. Also `pending → rejected`, and `cancelled` from any state before `completed`.
- **Reservation**: `requested → confirmed | rejected | alternative_proposed | cancelled`, `alternative_proposed → confirmed | cancelled`, and `confirmed → completed | cancelled | no_show`.
- **Shop verification**: `unverified | pending | verified | rejected | suspended`. The suspended shop's services are `hidden`.

The frontend mocks still use older names (orders: `ready`, `shipped`, `delivered`; reservations: `pending`, `proposed`, `declined`). Align them, or map them in the API layer, during integration (phase 7).

## What the checker verifies

- Unique ids, emails, slugs, SKUs and reference numbers.
- Every reference resolves.
- Each seller owns exactly one shop.
- Prices, subtotals, fees and totals add up.
- Stock is non-negative.
- Status histories follow the state machines in time order.
- Booking slots match the service's availability, and no slot is over capacity.
- Past bookings are closed and future ones are not completed.
- Verified reviews come from the reviewer's own completed purchase.
- Rating summaries match the reviews.
- Nothing is dated after the anchor.
