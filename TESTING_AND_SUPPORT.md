# Testing Checklist & Support Notes

---

## 1. Automated Tests
Run the built-in Vitest test suite covering PKR pricing, tola/gram conversions, delivery thresholds, coupon caps, dynamic ring-size validation, atomic stock deduction, cancellation stock restoration, rate limiting, and serverless PDF invoice generation:
```bash
npm test
```

---

## 2. Pre-Launch Manual QA Checklist

### Authentication & Security
- [ ] Verify `/admin` redirects unauthenticated users to `/admin/login`.
- [ ] Verify customer accounts cannot log in to `/admin/login` (`portal: "admin"` enforcement).
- [ ] Verify 8+ wrong login attempts trigger rate limit protection.
- [ ] Verify `/api/health` returns HTTP 200 with `"database": "connected"`.

### Dynamic Ring Sizes Flow
- [ ] In `/admin/products/new`, select **Earrings** → verify Ring Sizes box is hidden.
- [ ] Switch category to **Rings** → verify Ring Sizes box appears immediately.
- [ ] Type `6, 7, 8, 9` and verify chips render; save product.
- [ ] Visit `/product/<ring-slug>` → click **Add to Bag** without selecting a size → verify inline validation error prevents adding.
- [ ] Select size `7` → click **Add to Bag** → verify bag drawer opens showing `Size 7`.

### Checkout, Payments & Orders
- [ ] Apply coupon `AISHA10` on order >= PKR 15,000 → verify 10% discount applies.
- [ ] Verify free insured delivery applies above PKR 25,000 and province rate applies below.
- [ ] Test **Bank Transfer** checkout with receipt screenshot upload → verify order starts as `PENDING_VERIFICATION`.
- [ ] In `/admin/orders/[id]`, approve payment → verify status moves to `CONFIRMED`, payment to `PAID`, and customer receives email notification.
- [ ] Download PDF invoice from Order Confirmation, Track Order, and Admin Order pages.
- [ ] Cancel an order in Admin → verify product stock (and size stock) restores automatically.

### SEO & Performance
- [ ] Verify `/sitemap.xml` lists homepage, collections, and active products.
- [ ] Verify `/robots.txt` blocks `/admin` and `/api/`.
- [ ] Check product detail page source contains `<script type="application/ld+json">` Product schema.

---

## 3. Known Support & Troubleshooting Notes

1. **`prisma validate` or `prisma db push` complains about missing `DIRECT_URL`:**
   - Ensure `.env` (not only `.env.local`) exists locally when running Prisma CLI commands, or pass env vars via Vercel / shell.
2. **Image upload returns "BLOB_READ_WRITE_TOKEN is not configured":**
   - Either connect Vercel Blob in Vercel Dashboard or switch `STORAGE_PROVIDER="cloudinary"` with Cloudinary credentials. Admins can also paste direct HTTPS image URLs at any time.
3. **Emails not arriving via MUKHost SMTP:**
   - Verify port `465` with `SMTP_SECURE="true"` (or `587` with `SMTP_SECURE="false"`), and confirm `EMAIL_FROM` matches your authenticated MUKHost mailbox (`info@yourdomain.pk`) to avoid SPF rejections.
4. **Prisma Client out of sync after schema edits:**
   - Run `npx prisma generate` and restart `npm run dev`.
