import { prisma } from "@/lib/prisma";
import { ProductsTableClient } from "@/components/admin/ProductsTableClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: {
      category: { select: { name: true, requiresSizes: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Products Catalogue</h1>
        <p className="text-sm text-[#6e655a]">
          Manage luxury rings, earrings, dynamic sizes, stock, and bulk CSV operations.
        </p>
      </div>

      <ProductsTableClient initialProducts={products} />
    </div>
  );
}
