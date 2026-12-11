import { PrismaClient, UserRole, DiscountType, BannerPlacement } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Al Aisha Jewellers database...");

  // 1. Order Counter
  await prisma.orderCounter.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, lastNumber: 100000 },
  });

  // 2. Users (Super Admin, Staff, Sample Customer)
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@alaishajewellers.pk").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!Strong";
  const adminName = process.env.SEED_ADMIN_NAME || "Al Aisha Super Admin";

  const adminHash = await bcrypt.hash(adminPassword, 12);
  const staffHash = await bcrypt.hash("StaffPass123!", 12);
  const customerHash = await bcrypt.hash("CustomerPass123!", 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: adminName,
      email: adminEmail,
      phone: "+92 300 1234567",
      passwordHash: adminHash,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@alaishajewellers.pk" },
    update: {},
    create: {
      name: "Ayesha Khan (Showroom Staff)",
      email: "staff@alaishajewellers.pk",
      phone: "+92 301 7654321",
      passwordHash: staffHash,
      role: UserRole.STAFF,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "zainab@example.pk" },
    update: {},
    create: {
      name: "Zainab Tariq",
      email: "zainab@example.pk",
      phone: "+92 321 9876543",
      passwordHash: customerHash,
      role: UserRole.CUSTOMER,
      isActive: true,
    },
  });

  // 3. Store Settings
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "Al Aisha Jewellers",
      tagline: "Timeless Pakistani Craftsmanship in Gold & Fine Jewellery",
      announcementText:
        "Complimentary Insured Delivery Across Pakistan on Orders Above PKR 25,000 · Hallmarked Purity Guaranteed",
      announcementEnabled: true,
      contactEmail: "info@alaishajewellers.pk",
      contactPhone: "+92 300 1234567",
      whatsappNumber: "923001234567",
      address: "Liberty Market, Gulberg III, Lahore, Pakistan",
      instagramUrl: "https://instagram.com/alaishajewellers",
      facebookUrl: "https://facebook.com/alaishajewellers",
      instagramHandle: "@alaishajewellers",
      freeShippingThreshold: 25000,
      defaultShippingFee: 350,
      provinceShippingRates: {
        Punjab: 300,
        "Islamabad Capital Territory": 300,
        Sindh: 400,
        "Khyber Pakhtunkhwa": 400,
        Balochistan: 550,
        "Gilgit-Baltistan": 600,
        "Azad Jammu & Kashmir": 450,
      },
      codEnabled: true,
      codInstructions:
        "Pay cash in PKR upon insured courier delivery. Available across major Pakistani cities.",
      bankTransferEnabled: true,
      bankName: "Meezan Bank Limited",
      bankAccountTitle: "Al Aisha Jewellers",
      bankAccountNumber: "0101-0102345678",
      bankIban: "PK00MEZN0001010102345678",
      bankInstructions:
        "Transfer the invoice total via IBFT/Raast and upload your transaction screenshot below for verification.",
      easypaisaEnabled: true,
      easypaisaNumber: "0345-1234567",
      easypaisaTitle: "Al Aisha Jewellers",
      easypaisaInstructions:
        "Send payment via Easypaisa App and upload your receipt screenshot or Transaction ID (TID).",
      jazzcashEnabled: true,
      jazzcashNumber: "0300-1234567",
      jazzcashTitle: "Al Aisha Jewellers",
      jazzcashInstructions:
        "Send payment via JazzCash App and upload your receipt screenshot or Transaction ID (TID).",
      cardGatewayEnabled: true,
      cardGatewayProvider: "payfast",
      cardGatewayInstructions:
        "Pay online with Visa, Mastercard, or UnionPay via PayFast Pakistan.",
      defaultSeoTitle: "Al Aisha Jewellers | Fine Gold Rings & Luxury Earrings in Pakistan",
      defaultSeoDescription:
        "Handcrafted 22K gold rings, bridal kundan earrings, and timeless Pakistani fine jewellery with insured nationwide delivery.",
    },
  });

  // 4. Categories
  const ringsCat = await prisma.category.upsert({
    where: { slug: "rings" },
    update: {},
    create: {
      name: "Rings",
      slug: "rings",
      description:
        "Handcrafted 22K gold, solitaire, polki, and heirloom signet rings tailored to your exact ring size.",
      imageUrl:
        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=80",
      requiresSizes: true,
      sizeLabel: "Ring Size",
      sizeOptionsHint: "e.g. 6, 7, 8, 9, 10",
      sortOrder: 1,
      isActive: true,
      seoTitle: "Gold & Solitaire Rings | Al Aisha Jewellers Pakistan",
      seoDescription: "Shop hallmarked 22K gold rings, bridal solitaires, and polki rings in Pakistan.",
    },
  });

  const earringsCat = await prisma.category.upsert({
    where: { slug: "earrings" },
    update: {},
    create: {
      name: "Earrings",
      slug: "earrings",
      description:
        "Regal jhumkas, chandbalis, and luminous gold studs crafted by master artisans in Lahore.",
      imageUrl:
        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80",
      requiresSizes: false,
      sizeLabel: "Size",
      sortOrder: 2,
      isActive: true,
      seoTitle: "Gold Earrings, Jhumkas & Chandbalis | Al Aisha Jewellers",
      seoDescription: "Explore luxury 22K gold earrings, kundan jhumkas, and everyday studs in Pakistan.",
    },
  });

  const banglesCat = await prisma.category.upsert({
    where: { slug: "bangles" },
    update: {},
    create: {
      name: "Bangles",
      slug: "bangles",
      description: "Traditional karas and modern 22K gold bangles for bridal trousseaus.",
      imageUrl:
        "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80",
      requiresSizes: true,
      sizeLabel: "Bangle Size",
      sizeOptionsHint: "e.g. 2.2, 2.4, 2.6, 2.8",
      sortOrder: 3,
      isActive: true,
    },
  });

  // 5. Products (Rings with dynamic sizes + Earrings without sizes + Bangle)
  const products = [
    {
      name: "Shahi Polki Solitaire Ring",
      slug: "shahi-polki-solitaire-ring",
      description:
        "A regal centerpiece handcrafted in 22K hallmarked yellow gold, featuring an uncut polki solitaire framed by delicate micro-granulation. Ideal for engagements, nikah ceremonies, and timeless heirloom gifting.",
      price: 145000,
      salePrice: 132000,
      sku: "AAJ-RNG-101",
      weightGrams: 5.83,
      weightTola: 0.5,
      purity: "22K Gold",
      stockQuantity: 12,
      lowStockThreshold: 3,
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      tags: ["bridal", "polki", "22k gold", "engagement"],
      categoryId: ringsCat.id,
      images: [
        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [
        { sizeValue: "6", stockQuantity: 3 },
        { sizeValue: "7", stockQuantity: 4 },
        { sizeValue: "8", stockQuantity: 3 },
        { sizeValue: "9", stockQuantity: 2 },
      ],
    },
    {
      name: "Mehrunissa Emerald Halo Ring",
      slug: "mehrunissa-emerald-halo-ring",
      description:
        "Inspired by Mughal royal courts, this 21K gold ring pairs a vivid deep-green stone with an intricate halo of hand-set cubic zirconia and fine filigree gallery work.",
      price: 98000,
      salePrice: null,
      sku: "AAJ-RNG-102",
      weightGrams: 4.5,
      weightTola: 0.386,
      purity: "21K Gold",
      stockQuantity: 9,
      lowStockThreshold: 2,
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: true,
      tags: ["emerald", "mughal", "21k gold"],
      categoryId: ringsCat.id,
      images: [
        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [
        { sizeValue: "6", stockQuantity: 2 },
        { sizeValue: "7", stockQuantity: 3 },
        { sizeValue: "8", stockQuantity: 2 },
        { sizeValue: "9", stockQuantity: 2 },
      ],
    },
    {
      name: "Zardozi 22K Classic Gold Band",
      slug: "zardozi-22k-classic-gold-band",
      description:
        "A refined everyday luxury band finished in satin-brushed and mirror-beveled 22K pure gold. Comfortable comfort-fit inner profile for daily wear.",
      price: 76000,
      salePrice: 71500,
      sku: "AAJ-RNG-103",
      weightGrams: 3.5,
      weightTola: 0.3,
      purity: "22K Gold",
      stockQuantity: 16,
      lowStockThreshold: 4,
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: false,
      tags: ["band", "daily wear", "22k gold"],
      categoryId: ringsCat.id,
      images: [
        "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [
        { sizeValue: "6", stockQuantity: 3 },
        { sizeValue: "7", stockQuantity: 5 },
        { sizeValue: "8", stockQuantity: 4 },
        { sizeValue: "9", stockQuantity: 2 },
        { sizeValue: "10", stockQuantity: 2 },
      ],
    },
    {
      name: "Aisha Rose-Cut Halo Ring",
      slug: "aisha-rose-cut-halo-ring",
      description:
        "Signature 18K rose gold silhouette crowned with a luminous rose-cut centerpiece and pavé shoulders, crafted for modern Pakistani elegance.",
      price: 118000,
      salePrice: null,
      sku: "AAJ-RNG-104",
      weightGrams: 4.1,
      weightTola: 0.351,
      purity: "18K Rose Gold",
      stockQuantity: 6,
      lowStockThreshold: 2,
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      tags: ["18k rose gold", "signature", "halo"],
      categoryId: ringsCat.id,
      images: [
        "https://images.unsplash.com/photo-1589674781759-c21c37956a44?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [
        { sizeValue: "6", stockQuantity: 2 },
        { sizeValue: "7", stockQuantity: 2 },
        { sizeValue: "8", stockQuantity: 2 },
      ],
    },
    {
      name: "Noor Kundan Jhumka Earrings",
      slug: "noor-kundan-jhumka-earrings",
      description:
        "Heirloom 22K gold-plated and solid gold-accented kundan jhumkas adorned with hand-strung freshwater pearl drops. Balanced weight for effortless festive wear.",
      price: 89000,
      salePrice: 82000,
      sku: "AAJ-EAR-201",
      weightGrams: 9.2,
      weightTola: 0.789,
      purity: "22K Gold",
      stockQuantity: 10,
      lowStockThreshold: 3,
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      tags: ["jhumka", "kundan", "bridal", "pearls"],
      categoryId: earringsCat.id,
      images: [
        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [],
    },
    {
      name: "Sultana Pearl Chandbali Drops",
      slug: "sultana-pearl-chandbali-drops",
      description:
        "Crescent-shaped 21K gold chandbalis featuring meenakari detailing on the reverse and cascading natural pearl fringes.",
      price: 124000,
      salePrice: null,
      sku: "AAJ-EAR-202",
      weightGrams: 11.66,
      weightTola: 1.0,
      purity: "21K Gold",
      stockQuantity: 7,
      lowStockThreshold: 2,
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: true,
      tags: ["chandbali", "1 tola", "21k gold"],
      categoryId: earringsCat.id,
      images: [
        "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [],
    },
    {
      name: "Sitara Filigree 22K Gold Studs",
      slug: "sitara-filigree-22k-gold-studs",
      description:
        "Delicate star-inspired 22K gold filigree studs with secure screw-back posts, designed for understated everyday sophistication.",
      price: 48500,
      salePrice: 44900,
      sku: "AAJ-EAR-203",
      weightGrams: 2.8,
      weightTola: 0.24,
      purity: "22K Gold",
      stockQuantity: 18,
      lowStockThreshold: 4,
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: false,
      tags: ["studs", "minimal", "22k gold"],
      categoryId: earringsCat.id,
      images: [
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [],
    },
    {
      name: "Gulshan 22K Carved Gold Kara",
      slug: "gulshan-22k-carved-gold-kara",
      description:
        "Traditional floral-engraved 22K gold kara crafted with concealed hinge clasp for effortless wear.",
      price: 265000,
      salePrice: null,
      sku: "AAJ-BNG-301",
      weightGrams: 17.5,
      weightTola: 1.5,
      purity: "22K Gold",
      stockQuantity: 5,
      lowStockThreshold: 2,
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: true,
      tags: ["kara", "bangle", "bridal", "22k gold"],
      categoryId: banglesCat.id,
      images: [
        "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=80",
      ],
      sizes: [
        { sizeValue: "2.4", stockQuantity: 2 },
        { sizeValue: "2.6", stockQuantity: 2 },
        { sizeValue: "2.8", stockQuantity: 1 },
      ],
    },
  ];

  for (const item of products) {
    const existing = await prisma.product.findUnique({ where: { slug: item.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          name: item.name,
          slug: item.slug,
          description: item.description,
          price: item.price,
          salePrice: item.salePrice,
          sku: item.sku,
          weightGrams: item.weightGrams,
          weightTola: item.weightTola,
          purity: item.purity,
          stockQuantity: item.stockQuantity,
          lowStockThreshold: item.lowStockThreshold,
          isAvailable: true,
          isNewArrival: item.isNewArrival,
          isBestSeller: item.isBestSeller,
          isFeatured: item.isFeatured,
          tags: item.tags,
          categoryId: item.categoryId,
          seoTitle: `${item.name} | Al Aisha Jewellers`,
          seoDescription: item.description.slice(0, 155),
          images: {
            create: item.images.map((url, idx) => ({
              url,
              altText: item.name,
              sortOrder: idx,
            })),
          },
          sizes: {
            create: item.sizes.map((s, idx) => ({
              sizeValue: s.sizeValue,
              stockQuantity: s.stockQuantity,
              sortOrder: idx,
            })),
          },
        },
      });
    }
  }

  // 6. Banners
  const existingBanners = await prisma.banner.count();
  if (existingBanners === 0) {
    await prisma.banner.createMany({
      data: [
        {
          title: "The Royal Heritage Collection",
          subtitle:
            "Handcrafted 22K Hallmarked Gold Rings & Bridal Polki Jewellery from Lahore.",
          ctaText: "Explore Rings",
          ctaLink: "/rings",
          imageUrl:
            "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1600&q=85",
          placement: BannerPlacement.HERO,
          sortOrder: 1,
          isActive: true,
        },
        {
          title: "Luminous Bridal Earrings",
          subtitle:
            "Kundan jhumkas, chandbalis, and timeless filigree studs insured nationwide.",
          ctaText: "Shop Earrings",
          ctaLink: "/earrings",
          imageUrl:
            "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1600&q=85",
          placement: BannerPlacement.HERO,
          sortOrder: 2,
          isActive: true,
        },
        {
          title: "Bespoke Engagement Solitaires",
          subtitle:
            "Precision-sized rings crafted to celebrate life's most cherished promises.",
          ctaText: "View All Creations",
          ctaLink: "/shop",
          imageUrl:
            "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1600&q=85",
          placement: BannerPlacement.HERO,
          sortOrder: 3,
          isActive: true,
        },
      ],
    });
  }

  // 7. Coupon
  await prisma.coupon.upsert({
    where: { code: "AISHA10" },
    update: {},
    create: {
      code: "AISHA10",
      description: "10% welcome privilege on orders above PKR 15,000",
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10,
      minOrderAmount: 15000,
      maxDiscountAmount: 15000,
      usageLimit: 500,
      isActive: true,
    },
  });

  // 8. Policy Pages (Pakistan Jewellery Defaults)
  const policies = [
    {
      slug: "about-us",
      title: "About Al Aisha Jewellers",
      content: `## Heritage of Craftsmanship in Pakistan

Founded with a deep reverence for Mughal-inspired artistry and modern minimalism, **Al Aisha Jewellers** brings hallmarked gold rings, bridal kundan earrings, and timeless heirloom pieces directly from our Lahore atelier to discerning patrons across Pakistan.

### Our Craft & Hallmarking Promise
Every piece undergoes strict purity verification (18K, 21K, and 22K) and weight calibration in both **grams and traditional Pakistani tola**. From precision-fitted solitaire rings to hand-strung pearl chandbalis, each creation is finished by master karigars and accompanied by an authenticity certificate.

### Nationwide Insured Trust
Whether you visit our Gulberg showroom in Lahore or order online from Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, or Peshawar, your parcel travels in tamper-evident, fully insured luxury packaging.`,
    },
    {
      slug: "privacy-policy",
      title: "Privacy Policy",
      content: `## Privacy Policy — Al Aisha Jewellers

Al Aisha Jewellers respects your privacy and protects personal information shared on our platform in accordance with applicable Pakistani electronic commerce standards.

### Information We Collect
- **Order & Delivery Details:** Full name, phone number, email address, city, province, and delivery address solely to process, insure, and deliver your jewellery orders.
- **Payment Verification:** Transaction reference IDs and payment receipt screenshots uploaded for Bank Transfer, Easypaisa, or JazzCash verification. We never store raw debit/credit card numbers on our servers.
- **Account Information:** Encrypted credentials (hashed using bcrypt) if you choose to create a customer account.

### How We Use Your Data
We use your information strictly to fulfill orders, dispatch insured courier shipments, send order status notifications, and assist with customer support. We never sell or rent customer data to third parties.`,
    },
    {
      slug: "terms-and-conditions",
      title: "Terms & Conditions",
      content: `## Terms & Conditions

By placing an order with **Al Aisha Jewellers**, you agree to the following terms governing purchases across Pakistan:

### Pricing & Purity
- All prices are listed in **Pakistani Rupees (PKR)** and reflect current craftsmanship, gemstone setting, and metal weight specifications.
- Gold weight is stated in both grams and approximate tola values. Minor handcrafted variations (±0.05g) are natural to artisanal fine jewellery.

### Order Confirmation & Verification
- Orders paid via Bank Transfer, Easypaisa, or JazzCash enter **Pending Verification** until our finance team confirms receipt.
- Al Aisha Jewellers reserves the right to confirm high-value Cash on Delivery (COD) orders via phone or WhatsApp prior to insured dispatch.

### Intellectual Property
All designs, product photography, trademarks, and brand assets remain the exclusive property of Al Aisha Jewellers.`,
    },
    {
      slug: "shipping-policy",
      title: "Shipping & Insured Delivery Policy",
      content: `## Nationwide Insured Delivery Across Pakistan

Every parcel from Al Aisha Jewellers is dispatched via trusted Pakistani courier partners (**TCS, Leopards, Trax, M&P**) in discreet, tamper-evident, insured security packaging.

### Dispatch & Delivery Timelines
- **In-Stock Jewellery:** Dispatched within 24–48 business hours after order/payment confirmation.
- **Lahore, Islamabad & Rawalpindi:** 1–3 business days.
- **Karachi, Multan, Faisalabad, Peshawar & Major Cities:** 2–4 business days.
- **Remote Regions:** 4–6 business days.

### Delivery Charges
- **Complimentary Insured Delivery** on orders above **PKR 25,000**.
- Standard flat insured shipping applies to orders below the threshold based on province.

### Inspection Upon Delivery
For your security, please verify that the outer tamper-evident seal is intact before signing for delivery.`,
    },
    {
      slug: "return-exchange-policy",
      title: "Return, Exchange & Buyback Policy",
      content: `## Return & Exchange Policy

Your satisfaction and long-term trust are our highest priorities at Al Aisha Jewellers.

### 7-Day Exchange Guarantee
- Unworn jewellery in original condition with intact security tags, box, and authenticity invoice may be exchanged within **7 days of delivery**.
- **Ring Resizing:** If a ring size needs adjustment within 7 days, complimentary resizing (up to ±1 size on eligible designs) is provided.

### Non-Returnable Items
- Custom-engraved or bespoke made-to-order bridal sets are ineligible for cash refunds unless an authentic manufacturing defect is present upon arrival (reported within 24 hours with unboxing video).

### How to Initiate an Exchange
Contact us at **info@alaishajewellers.pk** or via WhatsApp with your Order ID (e.g. AAJ-100001) and clear photographs.`,
    },
  ];

  for (const policy of policies) {
    await prisma.policyPage.upsert({
      where: { slug: policy.slug },
      update: {},
      create: {
        slug: policy.slug,
        title: policy.title,
        content: policy.content,
        seoTitle: `${policy.title} | Al Aisha Jewellers`,
      },
    });
  }

  // 9. FAQs
  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "Are your gold rings and earrings hallmarked and certified?",
          answer:
            "Yes. Every gold creation from Al Aisha Jewellers comes with an official purity & weight invoice specifying exact karat (18K, 21K, or 22K) and weight in grams and tola.",
          category: "Authenticity",
          sortOrder: 1,
          isActive: true,
        },
        {
          question: "How do I choose the right ring size?",
          answer:
            "On every Ring product page, select your exact ring size (6, 7, 8, 9, etc.) before adding to cart. If you are unsure, measure the inside diameter of an existing ring in millimeters or message us on WhatsApp for our sizing chart.",
          category: "Sizing",
          sortOrder: 2,
          isActive: true,
        },
        {
          question: "Which payment methods do you accept in Pakistan?",
          answer:
            "We accept Cash on Delivery (COD), Bank Transfer (Meezan Bank / IBFT / Raast with screenshot upload), Easypaisa, JazzCash, and Debit/Credit Cards.",
          category: "Payments",
          sortOrder: 3,
          isActive: true,
        },
        {
          question: "Is shipping insured across Pakistan?",
          answer:
            "Yes. All orders are shipped in discreet, tamper-evident packaging via TCS, Leopards, or Trax with transit insurance included. Orders over PKR 25,000 qualify for complimentary delivery.",
          category: "Shipping",
          sortOrder: 4,
          isActive: true,
        },
        {
          question: "How do I track my order?",
          answer:
            "Visit the 'Track Your Order' page and enter your Order ID (such as AAJ-100001) along with your phone number or email address to see live status and courier tracking details.",
          category: "Orders",
          sortOrder: 5,
          isActive: true,
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
