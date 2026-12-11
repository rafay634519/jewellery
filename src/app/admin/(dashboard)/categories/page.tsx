import { prisma } from "@/lib/prisma";
import { CategoriesClient } from "@/components/admin/CategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Categories &amp; Size Rules</h1>
        <p className="text-sm text-[#6e655a]">
          Configure which categories require dynamic sizing (Rings, Bangles, etc.).
        </p>
      </div>
      <CategoriesClient initialCategories={categories} />
    </div>
  );
}
