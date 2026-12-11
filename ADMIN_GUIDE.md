# Al Aisha Jewellers — Admin User Guide

Welcome to the **Al Aisha Atelier Admin Portal** (`/admin`). This guide walks store owners and staff through daily operations.

---

## 1. Signing In
- Navigate to `/admin/login`.
- Only accounts with role `SUPER_ADMIN` or `STAFF` can sign in.
- Failed attempts are rate-limited (8 attempts per 15 minutes) and logged in the Audit Log.

---

## 2. Managing Categories & Dynamic Ring Sizes
Go to **Admin → Categories**.
- Every category has a **"Requires Size Selection"** toggle:
  - **Rings** (`requiresSizes = true`, Label: `Ring Size`): Any product assigned to Rings will automatically display the dynamic Ring Sizes box in the Product Editor and require customers to select a ring size before Add to Cart / Buy Now.
  - **Earrings** (`requiresSizes = false`): Size fields remain hidden in both Admin and Storefront.
  - **Future Categories (e.g. Bangles, Necklaces, Bracelets):** Create a new category, check **"Requires Size Selection"**, set the label (e.g. `Bangle Size` or `Chain Length`), and the dynamic size UI works automatically without code changes.

---

## 3. Adding a Product (Including Dynamic Ring Sizes)
Go to **Admin → Products → Add Product**:
1. Enter **Name**, **SKU** (must be unique, e.g. `AAJ-RNG-105`), and **Description**.
2. **Select Category:**
   - When you choose **Rings**, the **Ring Sizes** box appears **instantly** in gold highlight.
   - Type digits separated by commas (e.g. `6, 7, 8, 9`) and press **Enter** or click **Add** (or click the **+ Add 6,7,8,9** preset button).
   - Each size appears as an editable chip where you can optionally enter **per-size stock quantity** or remove a size with `×`.
   - Switching the category back to **Earrings** immediately hides the size box.
3. **Pricing & Weight:**
   - Enter Regular Price in **PKR** and optional Sale Price.
   - Enter weight in **Grams** (Tola auto-calculates using `1 Tola = 11.6638g`), or enter **Tola** to auto-calculate Grams.
4. **Images:**
   - Upload photos directly to cloud storage or paste image URLs.
   - Drag and drop cards (or use left/right arrow buttons) to reorder images. Image #1 becomes the primary catalog thumbnail.
5. **Inventory & Flags:**
   - Set Total Stock Quantity, Low Stock Threshold, and toggle **New Arrival**, **Best Seller**, or **Featured**.
6. Click **Publish Product**.

### Bulk Operations & CSV Import/Export
- Use checkboxes in **Admin → Products** to bulk activate/deactivate, mark New Arrival / Best Seller, or delete.
- Click **Export CSV** to download your entire catalog, or **Import CSV** to bulk-add/update products (separate multiple ring sizes with `|`, e.g. `6|7|8|9`).

---

## 4. Managing Orders & Verifying Payments
Go to **Admin → Orders**:
1. Filter orders by status (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`).
2. Click **Open Order** to view items, customer address, and payment details:
   - **Bank Transfer / Easypaisa / JazzCash:** Inspect the uploaded payment screenshot and TID, then click **Approve Payment & Confirm Order**.
   - **Courier Dispatch:** Choose courier (`TCS`, `Leopards`, `Trax`, `M&P`, `Rider`, `Self-Delivery`), enter the **Tracking / Consignment Number**, set status to `SHIPPED`, and click **Save & Notify Customer**. The customer receives an email with their tracking link.
   - **Cancellations:** Changing status to `CANCELLED` automatically restores product and per-size stock quantities.
   - **PDF Invoice:** Click **Download Invoice PDF** at any time for a branded printable A4 invoice.

---

## 5. Coupons, CMS, Reviews & Settings
- **Coupons (`/admin/coupons`):** Create percentage or fixed-PKR promo codes with minimum order amounts, maximum discount caps, usage limits, and expiry dates.
- **Reviews (`/admin/reviews`):** Approve or reject submitted product reviews before they appear publicly.
- **CMS (`/admin/cms`):** Add/remove Homepage Hero Banners, edit About Us & Policy pages (Markdown), update FAQs, and mark Contact Inquiries as replied.
- **Settings (`/admin/settings`):** Edit announcement bar text, shipping thresholds, enable/disable payment methods, update Meezan Bank / Easypaisa / JazzCash details, and enter Google Analytics (`GA4`) & Search Console codes.
- **Sales Reports (`/admin/reports`):** Filter orders by date range and export CSV or print/save PDF financial summaries.
