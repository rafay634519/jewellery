# Deployment, DNS, Email, Backup & Migration Guide

This guide covers production deployment for **Al Aisha Jewellers** using **Vercel** (primary hosting), **Neon/Supabase** (PostgreSQL), **GoDaddy** (Domain DNS), and **MUKHost** (business email + alternative hosting notes).

---

## Part 1: Primary Deployment on Vercel (Recommended)

### Step 1: Provision PostgreSQL Database (Neon or Supabase)
1. Create a free/pro PostgreSQL project at [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com).
2. Copy **two** connection strings:
   - `DATABASE_URL`: Pooled connection string (with `?sslmode=require&pgbouncer=true` if applicable).
   - `DIRECT_URL`: Direct non-pooled connection string (required for Prisma migrations).

### Step 2: Provision Cloud Image Storage
- **Option A — Vercel Blob (Recommended):**
  1. In your Vercel project dashboard, go to **Storage → Create Database → Blob**.
  2. Vercel automatically injects `BLOB_READ_WRITE_TOKEN` into your environment.
  3. Set `STORAGE_PROVIDER="vercel_blob"`.
- **Option B — Cloudinary:**
  1. Set `STORAGE_PROVIDER="cloudinary"`.
  2. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.

### Step 3: Push Code to GitHub & Import into Vercel
1. Push this repository to a private GitHub repository.
2. Log in to [vercel.com](https://vercel.com), click **Add New → Project**, and select your GitHub repo.
3. Under **Environment Variables**, add all variables from `.env.example`:
   - `NEXT_PUBLIC_SITE_URL` = `https://alaishajewellers.pk` (your live domain)
   - `DATABASE_URL` & `DIRECT_URL`
   - `AUTH_SECRET` (run `openssl rand -base64 32`)
   - `AUTH_TRUST_HOST` = `true`
   - `AUTH_URL` = `https://alaishajewellers.pk`
   - `STORAGE_PROVIDER` & storage keys
   - `EMAIL_PROVIDER` (`smtp` for MUKHost or `resend`) & mail credentials
   - `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD` (strong password!)
4. Click **Deploy**.

### Step 4: Run Database Schema Push & Seed First Admin
From your local machine (with `.env` pointing to production `DATABASE_URL` & `DIRECT_URL`):
```bash
npx prisma db push
npm run db:seed
```
Or, if using versioned migrations:
```bash
npx prisma migrate deploy
npm run db:seed
```
Verify deployment health at `https://yourdomain.pk/api/health` — it should return `{"status":"ok","database":"connected"}`.

---

## Part 2: GoDaddy DNS Configuration for Vercel

1. In **Vercel Dashboard → Project → Settings → Domains**:
   - Add `yourdomain.pk` (apex domain) and `www.yourdomain.pk`.
   - Vercel recommends redirecting `www` → apex (or apex → `www`). Pick one primary canonical domain matching `NEXT_PUBLIC_SITE_URL`.
2. Log in to **GoDaddy → My Products → DNS → Manage Zones** for your domain.
3. Update/Create the following DNS records:

| Type | Name | Value | TTL |
| :--- | :--- | :--- | :--- |
| **A** | `@` | `76.76.21.21` | 600s |
| **CNAME** | `www` | `cname.vercel-dns.com` | 600s |

4. **Important:** Remove any conflicting old `A` records pointing to `@` (such as GoDaddy parking IPs or MUKHost web server IPs) — **do NOT delete `MX`, `TXT` (SPF/DKIM), or `mail` A/CNAME records** if you use MUKHost for email!
5. Wait 5–30 minutes for DNS propagation. Vercel automatically provisions and renews **SSL/TLS certificates (HTTPS)**.

---

## Part 3: How to Use MUKHost Effectively

### Best Practice: Use MUKHost for Business Email & Offsite Backups
Because Next.js App Router with Server Actions, Prisma, and dynamic APIs runs best on Vercel's serverless edge/Node runtime, **keep your website on Vercel and use MUKHost cPanel for professional business email** (`info@alaishajewellers.pk`, `orders@alaishajewellers.pk`).

#### Step 1: Create Email Account in MUKHost cPanel
1. Log in to MUKHost **cPanel → Email Accounts → Create**.
2. Create `info@yourdomain.pk` with a strong password.

#### Step 2: Keep Email DNS Records Pointing to MUKHost (in GoDaddy)
In GoDaddy DNS, ensure these records point to your MUKHost server IP (found in MUKHost cPanel → Zone Editor):
- `A` record: `mail` → `<YOUR_MUKHOST_SERVER_IP>`
- `MX` record: `@` → `mail.yourdomain.pk` (Priority `0`)
- `TXT` (SPF) record: `@` → `v=spf1 +a +mx ip4:<YOUR_MUKHOST_SERVER_IP> ~all`

#### Step 3: Connect MUKHost Email to Your Storefront (.env / Vercel)
In Vercel Environment Variables:
```env
EMAIL_PROVIDER="smtp"
EMAIL_FROM="Al Aisha Jewellers <info@yourdomain.pk>"
SMTP_HOST="mail.yourdomain.pk"
SMTP_PORT="465"
SMTP_SECURE="true"
SMTP_USER="info@yourdomain.pk"
SMTP_PASS="your-cpanel-email-password"
```

### Alternative: Hosting the App Directly on MUKHost (If Needed)
If you ever prefer hosting the Node.js application directly on MUKHost instead of Vercel:
1. **Requirement:** Your MUKHost plan must include **cPanel → Setup Node.js App** (Node 20+).
2. Build the app (`npm run build`), upload the repository (excluding `node_modules` and `.next/cache`), run `npm ci --omit=dev` + `npx prisma generate` + `npm run build` via cPanel Terminal or Setup Node.js App, and point `server.js` / `next start` as the startup file.
3. **Honest Limitations on Shared cPanel Hosting:**
   - Shared cPanel Node.js selectors often enforce strict RAM/process limits (`512MB–1GB`), which can cause `next build` or PDF generation spikes to fail unless built locally/CI and uploaded.
   - No global edge CDN or instant atomic rollbacks compared to Vercel.
   - `next/image` optimization consumes Node server CPU on shared hosting.
   - **Static Export (`output: "export"`) Warning:** This e-commerce store uses live PostgreSQL queries, Auth.js sessions, checkout stock transactions, and server-side PDF generation, so it **cannot** run as a purely static HTML export without stripping backend features. Use **Vercel + Neon/Supabase** for full functionality.

---

## Part 4: Database Backup & Website Migration Guide

### Automated & Manual Database Backups
1. **Neon / Supabase Built-in Backups:** Both Neon (Point-in-Time Restore / Branching) and Supabase (Daily Backups) provide automatic snapshots.
2. **Portable `pg_dump` Backup Scripts (included in `scripts/`):**
   - Linux/macOS:
     ```bash
     DIRECT_URL="postgresql://..." ./scripts/backup-db.sh
     ```
   - Windows PowerShell:
     ```powershell
     $env:DIRECT_URL="postgresql://..."
     .\scripts\backup-db.ps1
     ```
   - Store backups safely in MUKHost FTP/File Manager or encrypted cloud storage.

### Restoring a Backup
```bash
psql "$DIRECT_URL" < backups/al_aisha_backup_YYYY-MM-DD.sql
```

### Migrating to Another Database or Host (Zero Vendor Lock-in)
1. **Move Database (e.g. Neon → Supabase or AWS RDS):**
   - Run `pg_dump` from the old `DIRECT_URL`.
   - Restore to the new PostgreSQL database via `psql`.
   - Update `DATABASE_URL` and `DIRECT_URL` in environment variables and redeploy.
2. **Move Host (e.g. Vercel → Railway / Render / VPS with Docker/PM2):**
   - All business logic, APIs, and UI live in this standard Next.js repo.
   - If moving off Vercel Blob storage, switch `STORAGE_PROVIDER="cloudinary"` (or implement a 30-line S3 adapter in `src/lib/storage/index.ts`).
   - Run `npm run build && npm run start` behind Nginx/Caddy with SSL.
