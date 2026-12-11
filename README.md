# Al Aisha Jewellers — Luxury Fine Jewellery E-Commerce Platform

A complete, production-ready, Vercel-friendly full-stack e-commerce platform built for **Al Aisha Jewellers (Pakistan)** using Next.js App Router, TypeScript, Tailwind CSS, Prisma ORM (PostgreSQL), Auth.js v5, and modular payment, email, courier, and cloud storage adapters.

---

## Key Features

- **Luxury Storefront:** Gold/champagne & obsidian/ivory design with Cormorant Garamond serif headings, hero banner slider, live search suggestions, interactive image zoom, PKR currency formatting, Urdu/RTL preview toggle, and WhatsApp concierge.
- **Dynamic Ring Sizing System:** Categories flagged `requiresSizes: true` (e.g. **Rings**, **Bangles**) automatically reveal a live editable size-chip box in the Admin Product Editor (with optional per-size stock) and enforce size selection on the customer product page. Non-sized categories (e.g. **Earrings**) keep size inputs hidden.
- **Modular Pakistani Payment Adapters:**
  - Cash on Delivery (COD)
  - Bank Transfer (Meezan Bank / IBFT / Raast with receipt screenshot upload & admin verification)
  - Easypaisa & JazzCash (mobile account flow with screenshot upload & TID)
  - Debit/Credit Card adapter ready for **PayFast Pakistan** or **Stripe**
- **Order Lifecycle & Branded PDF Invoices:** Atomic sequential Order IDs (`AAJ-100001`), stock deduction & cancellation stock restoration, public Order Tracking (`/track-order`), courier tracking links (TCS, Leopards, Trax, M&P), and serverless A4 PDF invoices (`pdf-lib`).
- **Secure Admin Atelier (`/admin`):** Role-based access (`SUPER_ADMIN`, `STAFF`), login rate limiting, CSRF origin checks, revenue dashboard, bulk product actions, CSV import/export, CMS banners/policies/FAQs, coupons, reviews moderation, and sales reports.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 + shadcn-style UI primitives
- **Database:** PostgreSQL (Neon or Supabase) + Prisma ORM
- **Auth:** Auth.js v5 (NextAuth) + bcryptjs + httpOnly cookies + rate limiting
- **Storage:** Dual adapter — Vercel Blob (primary) + Cloudinary (optional via `STORAGE_PROVIDER`)
- **Email:** Dual adapter — Nodemailer SMTP (MUKHost cPanel Email compatible) + Resend
- **PDF Invoices:** `pdf-lib` (100% serverless compatible)

---

## Local Development Setup

### 1. Prerequisites
- Node.js 20+ (LTS)
- A PostgreSQL database (free tier on [Neon](https://neon.tech) or [Supabase](https://supabase.com))

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` (and `.env` for Prisma CLI):
```bash
cp .env.example .env.local
```
Fill in at minimum:
- `DATABASE_URL` and `DIRECT_URL` (from Neon or Supabase)
- `AUTH_SECRET` (generate with `openssl rand -base64 32`)
- `BLOB_READ_WRITE_TOKEN` (from Vercel Blob) or `CLOUDINARY_*` credentials
- `SMTP_*` (from MUKHost cPanel Email) or `RESEND_API_KEY`

### 4. Push Schema & Seed Initial Data
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

The seed script creates:
- Super Admin (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, default `admin@alaishajewellers.pk` / `ChangeMe123!Strong`)
- Sample Staff & Customer accounts
- Categories (`Rings` with `requiresSizes: true`, `Earrings` with `requiresSizes: false`, `Bangles`)
- 8 sample Pakistani gold & bridal jewellery products
- Store settings, banners, coupon `AISHA10`, FAQs, and Pakistan policy pages

> **Important Security Step:** Change the seeded Admin password immediately after your first login.

### 5. Run Development Server
```bash
npm run dev
```
- Storefront: `http://localhost:3000`
- Admin Portal: `http://localhost:3000/admin/login`
- Health Check: `http://localhost:3000/api/health`

---

## Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma Client and build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |
| `npm run db:push` | Push Prisma schema to PostgreSQL |
| `npm run db:migrate` | Deploy production migrations (`prisma migrate deploy`) |
| `npm run db:seed` | Run idempotent database seed (`prisma/seed.ts`) |
| `npm test` | Run automated Vitest test suite |

---

## Related Guides
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel, GoDaddy DNS, MUKHost Email, Backup & Migration Guide
- [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) — Staff & Owner Operations Manual
- [TESTING_AND_SUPPORT.md](./TESTING_AND_SUPPORT.md) — QA Checklist & Support Notes
