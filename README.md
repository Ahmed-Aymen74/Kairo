# KAIRO — Egyptian Editorial Luxury Streetwear E-Commerce

A production-ready, bilingual (English LTR / Arabic RTL), mobile-first e-commerce platform built with **Next.js 15, TypeScript, Tailwind CSS, Framer Motion, Prisma ORM, and PostgreSQL**.

## Highlights

- **Editorial luxury design**: Off-black (`#0E0E0E`), warm ivory (`#F4F1EA`), stone (`#A8A29A`), and burnt orange (`#E4571E`) accent, Anton / Inter / IBM Plex Sans Arabic typography, sharp edges, full dark mode toggle.
- **Bilingual EN/AR**: Instant LTR/RTL switching across navigation, products, cart, checkout, accounts, and footer.
- **EGP integer-piaster pricing**: All monetary values are stored as integers in piasters to prevent floating-point drift.
- **Full storefront**: Home (hero, live drop countdown, asymmetric categories, best sellers, horizontal lookbook with shoppable hotspots, brand story, social gallery, newsletter), Shop (filters, sorting, search, quick add, pagination), Product (zoomable gallery, color/size selectors, live stock, size guide & fit calculator, reviews, back-in-stock alerts, related looks, sticky mobile ATC), Slide-out Cart Drawer (free-shipping bar, promo codes, saved cart), One-page Checkout (guest or signed in, Egyptian governorate shipping fees, COD / Paymob Card / Mobile Wallet / InstaPay).
- **Auth & Accounts**: Sign up/in, HTTP-only session cookies, strong `scrypt` hashing (`timingSafeEqual`), guest-to-user cart merge on login, logout all devices, profile, orders, addresses, wishlist, loyalty points, notification preferences, account deletion.
- **Admin Dashboard (`/admin`)**: Overview KPIs & low-stock alerts, Products (create/archive), Orders (status workflow & courier tracking numbers), Marketing (discount codes, marquee banners, newsletter list), Management (customers, review moderation, shipping zones, audit activity log).
- **PostgreSQL + Prisma**: Full normalized schema in [`prisma/schema.prisma`](prisma/schema.prisma) covering all 25 tables (`users`, `auth_accounts`, `sessions`, `verification_tokens`, `addresses`, `categories`, `products`, `product_variants`, `product_images`, `carts`, `cart_items`, `wishlist_items`, `orders`, `order_items`, `payments`, `shipments`, `returns`, `coupons`, `shipping_zones`, `reviews`, `newsletter_subscribers`, `stock_alerts`, `audit_logs`, `drops`, `banners`).

## Quick Start (Local Preview Mode)

Works out of the box without installing PostgreSQL (uses persistent `.data/kairo-db.json` with atomic writes and stock-safe checkout):

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Demo Accounts
- **Admin**: `admin@kairo.eg` / `Admin@1234`
- **Customer**: `omar@kairo.eg` / `Customer@1234`

### Sample Promo Codes
- `KAIRO10` — 10% off orders over EGP 1,000
- `DROP04` — EGP 250 off orders over EGP 2,500

## Production Setup (PostgreSQL + Vercel)

1. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` and `DIRECT_URL` (Neon / Supabase / RDS PostgreSQL)
   - `USE_POSTGRES="true"`
   - `SESSION_SECRET` (64-char random hex)
   - `PAYMOB_*`, `CLOUDINARY_*`, `RESEND_API_KEY`
2. Run Prisma generate, migrate, and seed:
   ```bash
   npm run db:generate
   npm run db:deploy
   npm run db:seed
   ```
3. Configure Paymob webhook URL to `https://your-domain.com/api/webhooks/paymob` (HMAC-SHA512 signature verified).
4. Deploy to **Vercel**: connect your repository, set environment variables, and run `npm run build`.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run db:generate` — Generate Prisma Client
- `npm run db:migrate` — Create/apply dev migration
- `npm run db:deploy` — Apply migrations in production
- `npm run db:seed` — Seed PostgreSQL with sample catalog, zones, coupons & accounts
