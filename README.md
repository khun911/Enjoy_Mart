# Enjoy-Mart

Online store with an admin dashboard, built in three clear parts.

```
Enjoy_Mart/
├── frontend/                 Next.js website
│   └── src/
│       ├── app/              Pages: / (shop) and /admin (dashboard)
│       ├── features/
│       │   ├── storefront/   Homepage and shop: components, product data
│       │   └── admin/        Admin dashboard: screens, sign-in, API session
│       └── shared/           Code used by both: API client, hooks, context, types
├── backend/                  Express API: routes, services, security, tests
├── database/                 PostgreSQL: schema, starter data, Docker, import script
└── package.json              Shortcuts to run everything from this folder
```

Each folder has its own README or `package.json`: [backend](backend/README.md), [database](database/README.md).

## Run it (first time)

You need Node.js 20+ and Docker (for PostgreSQL).

1. `npm run install:all`
2. `npm run db:up` &nbsp;(starts PostgreSQL)
3. `cp backend/.env.example backend/.env` and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters)
4. `npm --prefix backend run start:env` &nbsp;(API on http://localhost:7600)
5. In a second terminal: `npm run dev` &nbsp;(website on http://localhost:3000)

The admin dashboard is at http://localhost:3000/admin. Sign in with the email and password from step 3.

No Docker? Leave `DATABASE_URL` empty in `backend/.env` and the API stores data in a JSON file instead (demo only).

## Commands (run from this folder)

| Command | What it does |
|---|---|
| `npm run dev` | Website in development mode |
| `npm run api` / `npm run api:dev` | API (`api:dev` restarts on changes) |
| `npm run db:up` / `db:down` | Start / stop local PostgreSQL |
| `npm run build` | Production build of the website |
| `npm run lint` | Check the website code |
| `npm test` | API tests (set `TEST_DATABASE_URL` to test on PostgreSQL) |

## What is real and what is sample

The shop, orders, stock, customers, messages, reviews, sign-in and the dashboard overview all use the real API and database.
The Warehouses, Suppliers, Purchase Orders, Shipments, Tracking, Reports, Cash Flow, Roles and Settings pages in the dashboard
are demo screens with sample data and are labelled that way. No payment provider is connected yet.
