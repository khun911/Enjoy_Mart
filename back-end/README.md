# Enjoy-Mart API

REST API built with Express 5 (the only dependency). Node 20+.

## Run

1. `cd back-end`
2. `npm install`
3. `npm run dev`  (API on http://localhost:7600)
4. `npm test`

To create an admin account: copy `.env.example` to `.env`, fill in
`ADMIN_EMAIL` and `ADMIN_PASSWORD`, then run `node --env-file=.env src/index.js`.

## Endpoints (prefix `/api/v1`)

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | /health | public | Status |
| GET | /products | public | `q, category, brand, collection, minPrice, maxPrice, sort, page, limit` |
| GET | /products/:id | public | One product |
| GET | /categories, /deals, /reviews | public | Storefront data |
| POST | /newsletter | public | `email` |
| POST | /contact | public | `name, email, subject, message` |
| POST | /auth/register | public | `name, email, password` |
| POST | /auth/login | public | `email, password` returns a token |
| GET | /auth/me | user | Current user |
| POST | /reviews | user | `productId, rating, comment` (pending until approved) |
| POST | /orders/quote | public | `items:[{id,quantity}], promoCode` |
| POST | /orders | public | quote fields + `email, shippingAddress, paymentMethod` |
| GET | /orders/mine | user | Own orders |
| GET | /orders/:id | owner, admin, or `X-Order-Token` | One order |
| GET | /admin/stats, /admin/orders, /admin/messages, /admin/reviews | admin | Dashboard data |
| POST, PATCH, DELETE | /admin/products[/:id] | admin | Manage products |
| PATCH | /admin/orders/:id | admin | `status, paymentStatus` |
| PATCH | /admin/reviews/:id | admin | `status` |

Send user tokens as `Authorization: Bearer <token>`.

## Structure

- `src/routes` HTTP handlers
- `src/services` business rules (catalogue, pricing, orders)
- `src/middleware` auth, CORS, rate limit, errors
- `src/lib` storage, validation, passwords and tokens
- `data/seed.json` starting data. Saved data is in `storage/db.json`; delete it to reset.

## Before real customers

- Replace the JSON file store with a database (for one server process only today).
- Connect a real payment provider. Orders stay `paymentStatus: "pending"`.
- Serve over HTTPS; set `NODE_ENV=production`, `TOKEN_SECRET` and `CORS_ORIGINS`.
