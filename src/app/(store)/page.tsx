import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Truck, RefreshCw, Lock, Star, Share2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { HeroSlider, type HeroSlide } from "@/components/store/HeroSlider";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const INSTAGRAM_SHOWCASE = [
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
];

const FALLBACK_TESTIMONIALS = [
  {
    id: "t1",
    authorName: "Maham Farooq · Islamabad",
    comment:
      "Ordered the Shahi Polki Solitaire Ring in size 7 for my engagement. The hallmarking certificate and insured TCS packaging exceeded every expectation.",
    rating: 5,
  },
  {
    id: "t2",
    authorName: "Sanaullah Sheikh · Karachi",
    comment:
      "Bought the Noor Kundan Jhumkas for my wife. Weight matched the invoice to the milligram and WhatsApp concierge was super responsive.",
    rating: 5,
  },
  {
    id: "t3",
    authorName: "Hira Mansoor · Lahore",
    comment:
      "The 22K finish is luminous and the ring sizing guide was spot-on. Truly luxury Pakistani craftsmanship.",
    rating: 5,
  },
];

const MOCK_BANNERS = [
  { id: "mock-banner-1", title: "Bridal Gold Collection", subtitle: "Handcrafted 22K heirloom pieces", imageUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80", ctaLink: "/shop", ctaText: "Shop Bridal" },
  { id: "mock-banner-2", title: "Elegant Earrings", subtitle: "Kundan & polki designs", imageUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=80", ctaLink: "/earrings", ctaText: "Shop Earrings" },
];

const MOCK_CATEGORIES = [
  { id: "mock-cat-1", name: "Rings", slug: "rings", imageUrl: null as string | null, description: null as string | null, requiresSizes: false },
  { id: "mock-cat-2", name: "Earrings", slug: "earrings", imageUrl: null as string | null, description: null as string | null, requiresSizes: false },
  { id: "mock-cat-3", name: "Bridal", slug: "bridal", imageUrl: null as string | null, description: null as string | null, requiresSizes: false },
];

const MOCK_PRODUCTS = [
  { id: "mock-prod-1", name: "Shahi Polki Solitaire Ring", slug: "shahi-polki-solitaire-ring", description: "Handcrafted 22K gold ring", price: 85000, salePrice: null as number | null, purity: null as string | null, weightGrams: null as number | null, sku: "RING-001", stockQuantity: 10, isAvailable: true, isNewArrival: true, isBestSeller: true, isFeatured: true, category: { name: "Rings", requiresSizes: false }, images: [{ altText: null as string | null, url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80" }], sizes: [] as { sizeValue: string }[] },
  { id: "mock-prod-2", name: "Noor Kundan Jhumkas", slug: "noor-kundan-jhumkas", description: "Traditional kundan earrings", price: 45000, salePrice: null as number | null, purity: null as string | null, weightGrams: null as number | null, sku: "EAR-001", stockQuantity: 5, isAvailable: true, isNewArrival: false, isBestSeller: false, isFeatured: true, category: { name: "Earrings", requiresSizes: false }, images: [{ altText: null as string | null, url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80" }], sizes: [] as { sizeValue: string }[] },
  { id: "mock-prod-3", name: "Classic 22K Band", slug: "classic-22k-band", description: "Timeless gold band", price: 65000, salePrice: null as number | null, purity: null as string | null, weightGrams: null as number | null, sku: "RING-002", stockQuantity: 8, isAvailable: true, isNewArrival: false, isBestSeller: true, isFeatured: false, category: { name: "Rings", requiresSizes: false }, images: [{ altText: null as string | null, url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80" }], sizes: [] as { sizeValue: string }[] },
  { id: "mock-prod-4", name: "Heritage Polki Set", slug: "heritage-polki-set", description: "Bridal polki jewellery set", price: 150000, salePrice: null as number | null, purity: null as string | null, weightGrams: null as number | null, sku: "SET-001", stockQuantity: 2, isAvailable: true, isNewArrival: true, isBestSeller: false, isFeatured: true, category: { name: "Bridal", requiresSizes: false }, images: [{ altText: null as string | null, url: "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80" }], sizes: [] as { sizeValue: string }[] },
];

const MOCK_SETTING = { id: "default", storeName: "Al Aisha Jewellers", instagramHandle: "@alaishajewellers", instagramUrl: "https://instagram.com/alaishajewellers" };

export default async function HomePage() {
  let banners: HeroSlide[] = MOCK_BANNERS;
  let categories: typeof MOCK_CATEGORIES = MOCK_CATEGORIES;
  let newArrivals = MOCK_PRODUCTS.slice(0, 4);
  let bestSellers = MOCK_PRODUCTS.slice(0, 4);
  let featured = MOCK_PRODUCTS.slice(0, 4);
  let approvedReviews = FALLBACK_TESTIMONIALS;
  let setting = MOCK_SETTING;

  try {
    const [dbBanners, dbCategories, dbNewArrivals, dbBestSellers, dbFeatured, dbReviews, dbSetting] =
      await Promise.all([
      prisma.banner.findMany({
        where: { isActive: true, placement: "HERO" },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        take: 3,
      }),
      prisma.product.findMany({
        where: { isAvailable: true, isNewArrival: true },
        include: {
          category: { select: { name: true, requiresSizes: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 2 },
          sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.product.findMany({
        where: { isAvailable: true, isBestSeller: true },
        include: {
          category: { select: { name: true, requiresSizes: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 2 },
          sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.product.findMany({
        where: { isAvailable: true, isFeatured: true },
        include: {
          category: { select: { name: true, requiresSizes: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 2 },
          sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
        },
        take: 4,
      }),
      prisma.review.findMany({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.storeSetting.findUnique({ where: { id: "default" } }),
    ]);

    banners = dbBanners.length > 0 ? dbBanners : MOCK_BANNERS;
    categories = dbCategories.length > 0 ? dbCategories : MOCK_CATEGORIES;
    newArrivals = dbNewArrivals.length > 0 ? dbNewArrivals : MOCK_PRODUCTS.slice(0, 4);
    bestSellers = dbBestSellers.length > 0 ? dbBestSellers : MOCK_PRODUCTS.slice(0, 4);
    featured = dbFeatured.length > 0 ? dbFeatured : MOCK_PRODUCTS.slice(0, 4);
    approvedReviews = dbReviews.length > 0 ? dbReviews : FALLBACK_TESTIMONIALS;
    setting = dbSetting ?? MOCK_SETTING;
  } catch {
    // Database unavailable — use mock data so the site runs locally
  }

  const testimonials =
    approvedReviews.length > 0 ? approvedReviews : FALLBACK_TESTIMONIALS;

  return (
    <div>
      {/* Hero Banner Slider */}
      <HeroSlider slides={banners} />

      {/* Trust Badges */}
      <section className="bg-[#0d0c0b] text-[#e8d9be] border-y border-[#c6a15b]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#c6a15b] shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Certified Purity
              </p>
              <p className="text-[11px] text-[#a89c8b]">
                Hallmarked 18K, 21K &amp; 22K gold
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="w-6 h-6 text-[#c6a15b] shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Insured Delivery
              </p>
              <p className="text-[11px] text-[#a89c8b]">
                Free nationwide above PKR 25,000
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#c6a15b] shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Flexible Payments
              </p>
              <p className="text-[11px] text-[#a89c8b]">
                COD, Bank, Easypaisa &amp; JazzCash
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#c6a15b] shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                7-Day Exchange
              </p>
              <p className="text-[11px] text-[#a89c8b]">
                Complimentary ring size adjustment
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
            Curated Signatures
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl mt-2">
            Explore By Category
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.slug === "rings" || cat.slug === "earrings" ? `/${cat.slug}` : `/shop?category=${cat.slug}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-sm bg-[#0d0c0b]"
            >
              {cat.imageUrl && (
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0b]/90 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#faf7f2]">
                <h3 className="font-serif text-3xl">{cat.name}</h3>
                <p className="text-xs text-[#d8cbb2] mt-1 line-clamp-2">
                  {cat.description}
                </p>
                <span className="inline-block mt-3 text-[11px] uppercase tracking-[0.2em] text-[#c6a15b] border-b border-[#c6a15b]/60 pb-0.5">
                  Discover {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="bg-[#f3ece0] py-16 border-y border-[#e5dac4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
                Fresh From Our Atelier
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl mt-1">New Arrivals</h2>
            </div>
            <Link
              href="/shop?newArrival=true"
              className="text-xs uppercase tracking-widest text-[#141210] border-b border-[#141210] pb-1 w-fit hover:text-[#9e7b38] hover:border-[#9e7b38]"
            >
              View All New Arrivals
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
              Most Cherished
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-1">Best Sellers</h2>
          </div>
          <Link
            href="/shop?bestSeller=true"
            className="text-xs uppercase tracking-widest text-[#141210] border-b border-[#141210] pb-1 w-fit hover:text-[#9e7b38] hover:border-[#9e7b38]"
          >
            Shop Best Sellers
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Featured Editorial Band */}
      <section className="bg-[#0d0c0b] text-[#faf7f2] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#c6a15b]">
                Bridal &amp; Heirloom Icons
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl mt-1">
                Featured Collection
              </h2>
            </div>
            <Link href="/shop">
              <Button variant="gold">Browse Full Catalogue</Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-[#141210]">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
            Patron Stories
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl mt-2">
            Trusted Across Pakistan
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#e5dac4] rounded-sm p-6 space-y-3"
            >
              <div className="flex gap-1 text-[#c6a15b]">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-[#3c362f] leading-relaxed italic">
                &ldquo;{t.comment}&rdquo;
              </p>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#866424]">
                — {t.authorName}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Instagram Showcase */}
      <section className="bg-[#f3ece0] py-14 border-t border-[#e5dac4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
                Instagram Atelier
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl mt-1">
                {setting?.instagramHandle || "@alaishajewellers"}
              </h2>
            </div>
            <a
              href={setting?.instagramUrl || "https://instagram.com/alaishajewellers"}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-[#141210] hover:text-[#9e7b38]"
            >
              <Share2 className="w-4 h-4 text-[#c6a15b]" />
              Follow Us
            </a>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 sm:gap-3">
            {INSTAGRAM_SHOWCASE.map((src, idx) => (
              <a
                key={idx}
                href={setting?.instagramUrl || "https://instagram.com/alaishajewellers"}
                target="_blank"
                rel="noreferrer"
                className="relative aspect-square overflow-hidden rounded-sm group bg-white"
              >
                <Image
                  src={src}
                  alt={`Al Aisha Jewellers lookbook ${idx + 1}`}
                  fill
                  sizes="(max-width: 768px) 33vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
