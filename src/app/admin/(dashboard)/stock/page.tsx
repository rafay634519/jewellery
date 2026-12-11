import { prisma } from "@/lib/prisma";
import { StockClient } from "@/components/admin/StockClient";

export const dynamic = "force-dynamic";

export default async function AdminStockPage() {
  const products = await prisma.product.findMany({
    include: {
      category: { select: { name: true } },
      sizes: {
        orderBy: { sortOrder: "asc" },
        select: { sizeValue: true, stockQuantity: true },
      },
    },
    orderBy: { stockQuantity: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Stock &amp; Low-Inventory Alerts</h1>
        <p className="text-sm text-[#6e655a]">
          Stock automatically deducts on order placement and restores if an order is cancelled.
        </p>
      </div>
      <StockClient initialProducts={products} />
    </div>
  );
}
