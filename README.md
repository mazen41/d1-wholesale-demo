# D1 — Wholesale B2B Reorder & Quote Portal (demo)

Functional fictional demo for Mazen's review. **«النور لتوزيع الجملة» / Al-Noor Wholesale is invented; all products, prices, retailers, orders and quotes are fictional demo data.** No prospect branding, nobody contacted.

Live: https://d1-wholesale-demo.vercel.app

## Demo accounts (cheat-sheet for Mazen only — never leave with a prospect)

All passwords: `demo1234`

| Role | Email |
|---|---|
| Owner | owner@demo.local |
| Sales | sales@demo.local |
| Warehouse (no prices/credit) | warehouse@demo.local |
| Retailer Tier B (محل السلام, Mansoura) | retailer-b@demo.local |
| Retailer Tier A | retailer-a@demo.local |
| Retailer Tier C | retailer-c@demo.local |

Newly approved applications log in with the email they applied with + `demo1234`. Reset seed: Owner → Admin → Activity log → Reset demo seed.

## What works

- Public landing with **no prices**, apply-for-account, login wall.
- Retailer tiers A (−12%) / B (−8%) / C (list), qty breaks 10+ cartons −3%, 25+ −5%, credit limit/used with soft warning.
- Catalogue: 40 fictional products, 80 variants, 4 categories (beauty, food, hardware, phone accessories), search name/SKU, category/stock filters, sort, carton contents, MOQ, per-warehouse stock state.
- Cart in cartons + units, MOQ enforcement, live tier recalculation, zone minimum-order shortfall in EGP, delivery zones/fees, save/load templates.
- One-tap reorder with price-changed / low-stock / out-of-stock flags.
- BOQ/quote: file upload (demo stores file name only, 10MB/type validation) or manual/free-text lines → admin prices lines, marks unavailable + alternative → quote sent with 7-day validity → retailer accepts → order created without retyping. Expired quote state included.
- Orders: submit → pending → admin confirm (stock decrements across Cairo/Giza) → preparing/shipped/delivered; cancel restores stock; payment status; printable order/quote (Print / PDF).
- Admin: KPIs (pending, expiring quotes, low stock, applications, confirmed value), application approval with tier+credit, retailers/tiers (owner-only, audit-logged), product list-price editing (owner), per-warehouse stock editing reflected in retailer view, order queue, quote pricing, delivery zones, reports (sales by category, quote conversion), roles owner/sales/warehouse, activity + notification logs (demo log, nothing actually sent).
- AR RTL default + EN toggle, phone-first.

## Stack honesty

One Next.js app on Vercel. State persists in browser `localStorage` — admin changes reflect in the retailer view **in the same browser**; this is not multi-user and not a server database. **Laravel/MySQL is not running in this demo.**

## Client-ready mapping (Laravel + Next.js + MySQL)

Per Phase 3 spec §D1-E/F: Laravel API-first (`/api/v1`, Sanctum cookie auth, policies with `tenant_id` row scoping on every business table), MySQL 8, Redis queue/cache, Next.js frontend, S3-compatible storage for BOQ/images, queued notifications (WhatsApp Business API / SMS as paid integrations), idempotency key on order/quote submit, signed URLs for BOQ/PDF, daily backups.

Core tables: `tenants`, `users`, `roles/permissions`, `retailers` (tier, credit limit/used, status), `retailer_addresses`, `categories`, `products` (SKU unique per tenant, units_per_carton, moq, list/cost price), `product_variants`, `price_tiers`, `tier_prices`/`qty_breaks`, `warehouses`, `stock` (on_hand, reserved, low_threshold), `stock_movements`, `carts/cart_items`, `order_templates`, `orders` + `order_items` (price/name snapshots, qty requested vs confirmed), `quotes` + `quote_versions` + `quote_items` (free-text + alternative) + `quote_files`, `delivery_zones`, `notifications_log`, `audit_logs`.

Business rules carried from spec: tier change applies to new orders only; quote price honoured until expiry; `available = on_hand − reserved`; oversell blocked at confirmation; credit soft-warn in demo (tenant chooses hard/soft); carton price authoritative, unit price derived.
