import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ProductCard } from "@/components/store/ProductCard";
import { getEffectivePrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.description.slice(0, 155),
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.description.slice(0, 155),
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [product, setting] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        sizes: { orderBy: { sortOrder: "asc" } },
        reviews: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.storeSetting.findUnique({ where: { id: "default" } }),
  ]);

  if (!product) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      isAvailable: true,
      categoryId: product.categoryId,
      NOT: { id: product.id },
    },
    include: {
      category: { select: { name: true, requiresSizes: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 2 },
      sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
    },
    take: 4,
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alaishajewellers.pk";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((i) => i.url),
    description: product.description,
    sku: product.sku,
    brand: {
      "@type": "Brand",
      name: "Al Aisha Jewellers",
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${product.slug}`,
      priceCurrency: "PKR",
      price: getEffectivePrice(product.price, product.salePrice),
      availability:
        product.stockQuantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailClient
        product={{
          ...product,
          reviews: product.reviews.map((r) => ({
            ...r,
            createdAt: r.createdAt.toISOString(),
          })),
        }}
        whatsappNumber={setting?.whatsappNumber || "923001234567"}
      />

      {related.length > 0 && (
        <section className="border-t border-[#e5dac4] pt-12">
          <h2 className="font-serif text-2xl sm:text-3xl mb-6">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
