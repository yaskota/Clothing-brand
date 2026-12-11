# just a — custom tee store

E-commerce site for the **just a** clothing brand: premium 250 GSM tees for men, crop and baby tees for women, and a **Design Studio** where customers put designs (uploaded by the admin) and their own text on the front and back, check a preview, and pay online.

**Stack:** Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · Node.js API routes · PostgreSQL with Drizzle ORM · Razorpay payments.

## Features

**Store**
- Home page laid out like Snitch: scrolling announcement bar, centered-logo header with a side menu, full-width banner slideshow (hanging 3D-style tees), shop-by-category grid, New Arrivals and Bestsellers (Men / Women) product rows, and an auto-playing "how the Studio works" demo
- Shop with filters (Men / Women, fit, price sort)
- Design Studio on every customizable product: colour, size, front/back designs, suggested print spots (★ best), custom text, live preview, and a **"Check your design"** step before it goes in the bag
- Bag and wishlist (saved in the browser), mobile tab bar inspired by shopping apps
- Checkout with address + **Razorpay** (UPI, cards, net banking, wallets) or cash on delivery (ready-made items only)
- Accounts with order history and order status

**Admin** (`/admin`)
- Dashboard with orders to make, paid revenue, product and design counts
- Products: add/edit name, section, fit, fabric, price, colours, sizes, photos, customizable / featured / visible
- Designs: upload artwork, choose suggested print spots and the best one, set the extra price
- Orders: see each custom print (front + back preview), shipping address, and update status (paid → printing → shipped → delivered)

**Safety built in**
- Prices are recalculated on the server — the browser can't change what a customer pays
- Razorpay payments are verified with signatures (plus an optional webhook)
- Passwords hashed with bcrypt; login sessions in signed, http-only cookies
- Admin pages and APIs are blocked for everyone but admins
- Uploads limited to PNG / JPG / WEBP up to 5 MB

## Run it locally

You need **Node.js 20.6+** and **PostgreSQL**.

```bash
npm install
cp .env.example .env          # then fill in the values (see below)
createdb just_a               # or create the database any way you like
npm run db:migrate            # creates the tables
npm run db:seed               # adds the admin account, 5 tees and 6 starter designs
npm run dev                   # http://localhost:3000
```

Log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env` to open `/admin`.

### Environment variables

| Name | What it's for |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Long random string for login sessions (`openssl rand -base64 32`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account, created by `npm run db:seed` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | From the Razorpay dashboard (use **test** keys first) |
| `RAZORPAY_WEBHOOK_SECRET` | Optional: marks orders paid even if the customer closes the tab |
| `PAYMENTS_TEST_MODE` | `true` only for a demo without Razorpay keys — shows a pretend payment step |
| `CLOUDINARY_*` | Optional image hosting (recommended on Vercel). Empty = files saved in `./uploads` |
| `NEXT_PUBLIC_FREE_SHIPPING_OVER`, `NEXT_PUBLIC_SHIPPING_FEE` | Shipping rules in rupees (default free over ₹999, else ₹79) |

Without Razorpay keys, development mode uses a **test payment** pop-up so you can try the whole flow.

### Razorpay setup
1. Create an account at razorpay.com and copy the test **Key ID** and **Key Secret** into `.env`.
2. Optional webhook: in the dashboard add `https://YOUR-DOMAIN/api/webhooks/razorpay` with the events `payment.captured` and `order.paid`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. Switch to live keys when you go live.

## Deploy

- **Vercel + Neon/Supabase Postgres:** import the repo, add the env variables, and set the Cloudinary variables so admin uploads are stored permanently. Run `npm run db:migrate && npm run db:seed` once against the production database.
- **VPS / Railway / Render:** `npm run build && npm start`. Uploaded images go to `./uploads` — keep that folder on a persistent disk.

## Project layout

```
src/
  app/                 pages and API routes (api/ = Node.js backend)
    admin/             admin panel
    api/checkout/      create order + Razorpay verify
    api/webhooks/      Razorpay webhook
  components/          UI (Garment previews, Studio, home animations, admin forms)
  db/                  Drizzle schema, connection and seed script
  lib/                 auth, pricing, Razorpay, uploads, validation
  store/cart.ts        bag + wishlist (saved in the browser)
public/designs/        starter design artwork (replace with your own from /admin/designs)
drizzle/               SQL migrations
```

## Things to replace before launch
- Prices in the seed data (₹799 classic, ₹999 oversized, ₹699 crop, ₹649 baby; designs ₹49–₹199; custom text ₹99) — edit them in `/admin`
- The placeholder logo in `src/components/Logo.tsx` and `src/app/icon.svg`
- Product photos (until you add them, the shop shows drawn tees in each colour)
- Return policy, size guide and contact pages
