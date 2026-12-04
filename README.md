This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Start the API first (see [back-end/README.md](back-end/README.md)):

```bash
cd back-end
npm install
npm start            # API on http://localhost:7600 (use `npm run dev` to auto-restart)
```

The API stores data in PostgreSQL when `DATABASE_URL` is set (see `back-end/.env.example`;
`docker compose up -d` in `back-end` starts one). Without it, a JSON file is used.

The admin dashboard is at [http://localhost:3000/admin](http://localhost:3000/admin). Create the
admin account by setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` before the first API start.

Then, in a second terminal at the project root, run the website:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# Enjoy_Mart
