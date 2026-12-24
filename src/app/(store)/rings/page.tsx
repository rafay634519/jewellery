import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogView } from "@/components/store/CatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gold & Solitaire Rings",
  description:
    "Shop 22K gold rings, polki solitaires, and heirloom bands in precision ring sizes at Al Aisha Jewellers Pakistan.",
};

const MOCK_RINGS_PRODUCTS: ComponentProps<typeof CatalogView>["products"] = [];
const MOCK_RINGS_CATEGORIES = [
  { id: "mock-cat-1", name: "Rings", slug: "rings" },
  { id: "mock-cat-2", name: "Earrings", slug: "earrings" },
  { id: "mock-cat-3", name: "Bridal", slug: "bridal" },
];

export default async function RingsPage() {
  let products = MOCK_RINGS_PRODUCTS;
  let categories = MOCK_RINGS_CATEGORIES;

  try {
    const [dbProducts, dbCategories] = await Promise.all([
      prisma.product.findMany({
        where: { isAvailable: true, category: { slug: "rings" } },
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

    products = dbProducts.length > 0 ? dbProducts : MOCK_RINGS_PRODUCTS;
    categories = dbCategories.length > 0 ? dbCategories : MOCK_RINGS_CATEGORIES;
  } catch {
    // Database unavailable — use mock data
  }

  return (
    <CatalogView
      title="Gold & Solitaire Rings"
      subtitle="Handcrafted engagement solitaires, Mughal-inspired emerald halos, and 22K classic bands sized to perfection."
      products={products}
      categories={categories}
      initialCategory="rings"
      hideCategorySelect
    />
  );
}
