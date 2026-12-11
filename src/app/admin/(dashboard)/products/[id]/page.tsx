import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        sizes: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        requiresSizes: true,
        sizeLabel: true,
        sizeOptionsHint: true,
      },
    }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-xs text-[#6e655a] hover:text-[#141210] mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Products
        </Link>
        <h1 className="font-serif text-3xl text-[#141210]">Edit: {product.name}</h1>
      </div>

      <ProductForm
        categories={categories}
        initialData={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          salePrice: product.salePrice ?? "",
          sku: product.sku,
          weightGrams: product.weightGrams ?? "",
          weightTola: product.weightTola ?? "",
          purity: product.purity ?? "",
          stockQuantity: product.stockQuantity,
          lowStockThreshold: product.lowStockThreshold,
          isAvailable: product.isAvailable,
          isNewArrival: product.isNewArrival,
          isBestSeller: product.isBestSeller,
          isFeatured: product.isFeatured,
          tags: product.tags,
          categoryId: product.categoryId,
          seoTitle: product.seoTitle ?? "",
          seoDescription: product.seoDescription ?? "",
          images: product.images.map((img) => ({
            url: img.url,
            altText: img.altText || product.name,
          })),
          sizes: product.sizes.map((s) => ({
            sizeValue: s.sizeValue,
            stockQuantity: s.stockQuantity,
          })),
        }}
      />
    </div>
  );
}
