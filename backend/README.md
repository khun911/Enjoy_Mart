# Enjoy-Mart API

REST API built with **Express 5**, with data in **PostgreSQL** (driver: `pg`). Node 20+.

## Run it

```bash
cd backend
npm install
cp .env.example .env        # then edit .env (see below)
npm run --prefix .. db:up   # starts PostgreSQL with Docker (or use your own, and set DATABASE_URL)
npm run start:env           # API on http://localhost:7600
```

Other commands: `npm start` (no .env file), `npm run dev` (restarts on changes), `npm test`.
From the project root you can also run `npm run api` or `npm run api:dev`.

No PostgreSQL yet? Leave `DATABASE_URL` empty and the API saves to a JSON file instead (good for a quick demo only).

### Create the admin account

Put `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters) in `.env` and start the API once.
Then open http://localhost:3000/admin and sign in. Remove the password from `.env` afterwards.

## Database

- Tables are created automatically on start from [`database/schema.sql`](../database/schema.sql). The first start also loads the 25 starter products.
- Tables: `products`, `categories`, `deals`, `users`, `orders`, `order_items`, `sessions`, `audit_log`, `messages`, `reviews`, `subscribers`.
- Prices are `numeric(12,2)`; the database refuses negative stock or unknown order statuses.
- Only password hashes and token hashes are stored, never the real password or token.
- **Move old JSON data into PostgreSQL** (into an empty database):
  `DATABASE_URL=... npm run db:import -- path/to/db.json`
- Hosted database (Neon, Supabase, Render)? Use its connection string and set `DATABASE_SSL=true`.
- Changes are kept in memory and written to PostgreSQL within milliseconds; the server also saves on shutdown. Run **one** API process (see "Before real customers").
- Backup: `pg_dump "$DATABASE_URL" > backup.sql`

## Endpoints (prefix `/api/v1`)

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | /health | public | Status and database check |
| GET | /products | public | `q, category, brand, collection, minPrice, maxPrice, sort, page, limit` |
| GET | /products/:id | public | One product |
| GET | /categories, /deals, /reviews | public | Storefront data |
| POST | /newsletter | public | `email` |
| POST | /contact | public | `name, email, subject, message` |
| POST | /auth/register, /auth/login | public | Returns a session token and sets a cookie |
| POST | /auth/logout | user | Ends the session |
| GET | /auth/me | user | Current user |
| POST | /reviews | user | `productId, rating, comment` (pending until approved) |
| POST | /orders/quote | public | `items:[{id,quantity}], promoCode` |
| POST | /orders | public | quote fields + `email, shippingAddress, paymentMethod`; checks and reduces stock |
| GET | /orders/mine | user | Own orders |
| GET | /orders/:id | owner, admin, or `X-Order-Token` | One order |

### Admin (role `admin`)

| Method | Path | Purpose |
|---|---|---|
| POST, GET, DELETE | /admin/session | Sign in, who am I, sign out |
| GET | /admin/overview | Sales, stock alerts, inbox counts, top products |
| GET | /admin/orders, /admin/orders/:id | `status, q, page, limit` |
| PATCH | /admin/orders/:id | `status, paymentStatus` (only allowed steps; cancel returns stock) |
| GET | /admin/products | `q, category, stock=in\|low\|out, page, limit` |
| POST, PATCH, DELETE | /admin/products[/:id] | Manage products and stock |
| GET | /admin/customers | `q, page` |
| GET, PATCH | /admin/messages[/:id] | Contact inbox: `status=new\|read\|archived` |
| GET, PATCH | /admin/reviews[/:id] | Moderate: `status=Published\|Pending\|Flagged` |
| GET | /admin/audit | Who did what (last 2,000 events) |

User tokens: `Authorization: Bearer <token>`. The website uses an HttpOnly cookie instead.

## Security

- Passwords: scrypt with a random salt. Sign-in takes the same time for unknown emails.
- Sessions live on the server, so sign-out and expiry really end them. Admin sessions last 8 hours.
- Cookie `em_session`: HttpOnly, SameSite, Secure in production.
- CSRF: cookie requests that change data must come from a website in `CORS_ORIGINS`.
- Lockout after 5 wrong passwords per email and address; rate limits on sign-in and writes.
- Input is validated; prices and totals are always calculated on the server.
- Security headers, no `x-powered-by`, 32 KB body limit, and errors never show internals.
- Order lookup tokens are stored hashed. Admin actions are written to the audit log.

## Structure

- `src/routes` HTTP handlers
- `src/services` business rules (catalogue, pricing, orders, sessions)
- `src/middleware` auth, CORS, rate limit, errors
- `src/lib` storage (PostgreSQL / JSON), validation, passwords
- `../database` tables (`schema.sql`), starter data (`seed.json`), Docker and import script

## Tests

`npm test` runs against a temporary JSON file. To run the same tests on PostgreSQL:

```bash
TEST_DATABASE_URL=postgres://user:pass@localhost:5432/enjoymart_test npm test
```

## Before real customers

- Connect a real payment provider. Orders stay `paymentStatus: "pending"`.
- Serve over HTTPS and set `NODE_ENV=production`, `CORS_ORIGINS`, `TRUST_PROXY`.
- Run a single API process. Running several would need the in-memory copy replaced by direct queries.
- Set up PostgreSQL backups.
