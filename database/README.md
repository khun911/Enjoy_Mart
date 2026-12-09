# Database

PostgreSQL 16. Everything the database needs lives in this folder.

| File | What it is |
|---|---|
| `schema.sql` | All tables, constraints and indexes. Safe to run many times; the API applies it on every start. |
| `seed.json` | Starter data (categories, 25 products, deals, sample reviews). Loaded once, on the first start of an empty database. |
| `docker-compose.yml` | Local PostgreSQL for development. |
| `scripts/import-json.js` | Copies an old JSON-file database into an empty PostgreSQL database. |

## Start a local database

```bash
npm run db:up        # from the project root; stops with: npm run db:down
```

It listens on `127.0.0.1:5432` with user, password and database all set to `enjoymart`.
Use this in `backend/.env`:

```
DATABASE_URL=postgres://enjoymart:enjoymart@localhost:5432/enjoymart
```

## Tables

```
categories   products   deals                    shop catalogue
users        sessions                            accounts and sign-ins (hashed tokens only)
orders  ──<  order_items                         a copy of each product as it was sold
messages     reviews     subscribers             contact form, product reviews, newsletter
audit_log                                        who did what in the admin area
```

Main rules enforced by the database: no negative stock or prices, order and review statuses
must be known values, one review per user per product, emails are unique.

## Everyday tasks

- Import an old JSON database: `DATABASE_URL=... npm run db:import -- path/to/db.json` (root folder)
- Back up: `pg_dump "$DATABASE_URL" > backup.sql`
- Reset in development: `npm run db:down`, then `docker volume rm database_enjoymart-data`, then `npm run db:up`
- Without `DATABASE_URL` the API falls back to a JSON file in `database/storage/` (demo use only).
