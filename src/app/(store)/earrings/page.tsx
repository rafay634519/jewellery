import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogView } from "@/components/store/CatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Luxury Gold Earrings & Jhumkas",
  description:
    "Discover bridal kundan jhumkas, pearl chandbalis, and 22K gold studs handcrafted in Lahore by Al Aisha Jewellers.",
};

const MOCK_EARRINGS_PRODUCTS: ComponentProps<typeof CatalogView>["products"] = [];
const MOCK_EARRINGS_CATEGORIES = [
  { id: "mock-cat-1", name: "Rings", slug: "rings" },
  { id: "mock-cat-2", name: "Earrings", slug: "earrings" },
  { id: "mock-cat-3", name: "Bridal", slug: "bridal" },
];

export default async function EarringsPage() {
  let products = MOCK_EARRINGS_PRODUCTS;
  let categories = MOCK_EARRINGS_CATEGORIES;

  try {
    const [dbProducts, dbCategories] = await Promise.all([
      prisma.product.findMany({
        where: { isAvailable: true, category: { slug: "earrings" } },
        include: {
          category: { select: { name: true, requiresSizes: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 2 },
          sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        select: { id: true, name: true, slug: true },
      }),
    ]);

    products = dbProducts.length > 0 ? dbProducts : MOCK_EARRINGS_PRODUCTS;
    categories = dbCategories.length > 0 ? dbCategories : MOCK_EARRINGS_CATEGORIES;
  } catch {
    // Database unavailable — use mock data
  }

  return (
    <CatalogView
      title="Artisanal Earrings & Jhumkas"
      subtitle="Regal kundan jhumkas, crescent chandbalis, and luminous gold studs balanced for effortless celebration."
      products={products}
      categories={categories}
      initialCategory="earrings"
      hideCategorySelect
    />
  );
}
