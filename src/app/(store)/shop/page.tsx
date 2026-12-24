import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogView } from "@/components/store/CatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Fine Jewellery",
  description:
    "Browse handcrafted 22K gold rings, bridal polki solitaires, kundan earrings, and bangles from Al Aisha Jewellers Pakistan.",
};

const MOCK_SHOP_PRODUCTS: ComponentProps<typeof CatalogView>["products"] = [];
const MOCK_SHOP_CATEGORIES = [
  { id: "mock-cat-1", name: "Rings", slug: "rings" },
  { id: "mock-cat-2", name: "Earrings", slug: "earrings" },
  { id: "mock-cat-3", name: "Bridal", slug: "bridal" },
];

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; newArrival?: string; bestSeller?: string }>;
}) {
  const sp = await searchParams;
  let products = MOCK_SHOP_PRODUCTS;
  let categories = MOCK_SHOP_CATEGORIES;

  try {
    const [dbProducts, dbCategories] = await Promise.all([
      prisma.product.findMany({
        where: { isAvailable: true },
        include: {
          category: { select: { name: true, requiresSizes: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 2 },
          sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      }),
    ]);

    products = dbProducts.length > 0 ? dbProducts : MOCK_SHOP_PRODUCTS;
    categories = dbCategories.length > 0 ? dbCategories : MOCK_SHOP_CATEGORIES;
  } catch {
    // Database unavailable — use mock data
  }

  return (
    <CatalogView
      title="Fine Jewellery Collection"
      subtitle="Every piece is hallmarked for gold purity and delivered nationwide in insured, tamper-evident luxury packaging."
      products={products}
      categories={categories}
      initialCategory={sp.category || ""}
      initialNewArrival={sp.newArrival === "true"}
      initialBestSeller={sp.bestSeller === "true"}
    />
  );
}
