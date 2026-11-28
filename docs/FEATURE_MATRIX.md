# Win Nal9ah — Feature Matrix

Roles: **G** guest · **C** customer · **S** seller · **A** admin. Phase refers to the roadmap in `PROJECT_STATUS.md`. Status: ✅ done (mock data) · 🟡 partial · ⬜ planned.

## Discovery (public)

| Feature | G | C | S | A | Phase | Status |
|---|---|---|---|---|---|---|
| Homepage (categories, featured shops, popular products) | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Shop catalogue: search, category/city filter, sort, load more | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Shop profile: products, about, hours, contact, similar shops | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Shop profile: WhatsApp link | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Shop profile: services tab | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Shop/product ratings display | ✓ | ✓ | ✓ | ✓ | 3 | ⬜ |
| Product catalogue + product details (variants, stock) | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Service catalogue + service details (duration, price, availability preview) | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Categories page | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Global search (shops, products, services) + ⌘K command palette | ✓ | ✓ | ✓ | ✓ | 1 | ✅ |
| Map / nearby shops | ✓ | ✓ | ✓ | ✓ | 3 | ⬜ |
| QR code per shop page | ✓ | ✓ | ✓ | ✓ | 4 | ⬜ |

## Account & onboarding

| Feature | G | C | S | A | Phase | Status |
|---|---|---|---|---|---|---|
| Register (customer) / register as seller | ✓ | | | | 2 | ✅ |
| Login, logout, route guards, account menu | ✓ | ✓ | ✓ | ✓ | 2 | ✅ |
| Refresh session, password reset | ✓ | ✓ | ✓ | ✓ | 2 / 6 | ⬜ |
| Profile (name, phone, city) | | ✓ | ✓ | ✓ | 2 | ✅ |
| Saved addresses | | ✓ | ✓ | ✓ | 2 | ⬜ |
| Seller onboarding: create shop, submit verification | | | ✓ | | 2 | ✅ review queue in phase 5 |
| Upgrade customer → seller | | ✓ | | | 2 | ⬜ |

## Customer commerce

| Feature | C | S | A | Phase | Status |
|---|---|---|---|---|---|
| Shop-scoped cart: add, quantity, stock check, remove | ✓ | | | 3 | ✅ |
| Checkout: pickup/delivery, payment method (COD, on pickup), re-pricing on change | ✓ | | | 3 | ✅ |
| Order tracking + history, cancel while allowed | ✓ | view own shop | view all | 3 | ✅ customer side |
| Service booking: pick date/slot, request reservation | ✓ | | | 3 | ✅ live seats, capacity checks |
| Reservation tracking: accept/decline alternative, cancel, add to calendar | ✓ | | view all | 3 | ✅ |
| Reviews & ratings (verified purchase/booking) | ✓ | reply | moderate | 3 | ⬜ |
| Favorites (products, services, shops) | ✓ | | | 3 | ✅ |
| Messaging with shop | ✓ | ✓ | read on report | 3 (UI) / 7 (real-time) | ⬜ |
| Notifications (order/reservation/message updates) | ✓ | ✓ | ✓ | 3 | 🟡 in-app toasts only |
| Report shop/product/review | ✓ | ✓ | | 3 | ⬜ |

## Seller workspace

| Feature | S | A | Phase |
|---|---|---|---|
| Dashboard: today's orders/reservations, KPIs, 7-day revenue ✅ | ✓ | | 4 |
| Shop settings: profile, cover/logo, hours, contact, WhatsApp, location | ✓ | edit/suspend | 4 |
| Product CRUD with variants, images, stock | ✓ | moderate | 4 |
| Inventory: stock adjustments, low-stock alerts | ✓ | | 4 |
| Service CRUD + availability rules/exceptions | ✓ | moderate | 4 |
| Order management: confirm/reject, status updates, mark paid | ✓ | | 4 |
| Reservation agenda: confirm/reject/propose alternative, complete/no-show | ✓ | | 4 |
| Promotions | ✓ | moderate | 4 |
| Review replies | ✓ | | 4 |
| Analytics (sales, views, conversion) | ✓ | | 4 |
| AI business assistant | ✓ | | 8 |

## Admin workspace

| Feature | A | Phase |
|---|---|---|
| Platform statistics | ✓ | 5 |
| User management (roles, suspend) | ✓ | 5 |
| Seller verification queue | ✓ | 5 |
| Shop management (feature, suspend) | ✓ | 5 |
| Category management | ✓ | 5 |
| Reports & moderation actions | ✓ | 5 |
| Activity logs | ✓ | 5 |

## AI services (phase 8, modular, optional at runtime)

| Feature | G | C | S | A |
|---|---|---|---|---|
| RAG chatbot over marketplace data | ✓ | ✓ | | |
| Business assistant on seller data | | | ✓ | |
| Image-based product search (embeddings + vector similarity) | ✓ | ✓ | | |
| Personalized recommendations | | ✓ | | |
| AI usage monitoring | | | | ✓ |
