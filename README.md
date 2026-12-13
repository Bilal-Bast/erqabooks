# ErqaBooks

An online bookstore for Lebanon and Syria, in English and Arabic, with prices in USD.

- **Storefront** (`/en/...` and `/ar/...`): the language is detected from the browser and can be switched with the toggle in the header. Arabic is shown fully right-to-left.
- **Features:** homepage hero slider, category tiles, book carousels, featured authors, shop with search and filters, book pages with reviews, author pages, wishlist, cart, guest or account checkout, coupons, delivery fees per city, and payment by cash on delivery or Whish Money / OMT transfer.
- **Admin panel** (`/admin`): dashboard, orders, books (with cover upload), categories, authors, banners, coupons, delivery zones, review moderation, contact messages, and store settings (WhatsApp number, social links, transfer instructions).

## Tech

Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, PostgreSQL with Prisma 7, Docker.

## Run locally

Requirements: Node 20+, and Docker Desktop for the database.

```bash
npm install
cp .env.example .env            # adjust if needed
npm run db:up                   # start PostgreSQL on port 5433
npx prisma migrate dev          # create tables
npm run db:seed                 # sample books, zones, coupon WELCOME10, admin user
npm run dev                     # http://localhost:3000
```

The admin panel is at http://localhost:3000/admin. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.

## Project map

| Path | What |
| --- | --- |
| `src/app/[lang]/` | Storefront pages (`lang` = `en` or `ar`) |
| `src/app/admin/` | Admin panel |
| `src/i18n/dictionaries/{en,ar}.json` | All interface text: edit these to change wording |
| `src/lib/catalog.ts` | Cached catalog queries (refreshed automatically when admin edits data) |
| `src/lib/orders/` | Order creation and the delivery-provider interface |
| `src/lib/actions/` | Server Actions for the storefront and the admin panel |
| `src/app/globals.css` | Brand colors and fonts (burgundy / gold / cream) |
| `prisma/schema.prisma` | Database schema · `prisma/seed.ts` sample data |

## Connecting a delivery company later

Orders already go through `getDeliveryProvider()` in `src/lib/orders/delivery.ts`. To connect a courier:

1. Implement the `DeliveryProvider` interface (`createShipment`, `getStatus`, `cancel`) using the company's API.
2. Return it from `getDeliveryProvider()`, for example when `DELIVERY_PROVIDER=acme`.
3. If the company sends status updates, add `src/app/api/delivery/webhook/route.ts`.

Orders store `deliveryProvider`, `externalDeliveryId` and `deliveryStatus` for this.

## Deploying

See [DEPLOY.md](DEPLOY.md) for setting up an Ubuntu VPS with Docker, Nginx and SSL.
