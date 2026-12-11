import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { productSchema } from "@/lib/validations/catalog";
import { slugify, gramsToTola } from "@/lib/utils";
import { recordAuditLog } from "@/lib/logger";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      sizes: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = slugify(data.slug || data.name);

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
  });
  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 400 });
  }

  if (category.requiresSizes && data.sizes.length === 0) {
    return NextResponse.json(
      { error: `Category "${category.name}" requires at least one ${category.sizeLabel}.` },
      { status: 400 }
    );
  }

  const conflict = await prisma.product.findFirst({
    where: {
      NOT: { id },
      OR: [{ slug }, { sku: data.sku.trim().toUpperCase() }],
    },
  });
  if (conflict) {
    return NextResponse.json(
      { error: "Another product already uses that slug or SKU." },
      { status: 409 }
    );
  }

  const cleanSizes = category.requiresSizes ? data.sizes : [];
  const weightGrams = data.weightGrams ?? null;
  const weightTola =
    data.weightTola ?? (weightGrams ? gramsToTola(weightGrams) : null);

  const product = await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: id } });
    await tx.productSize.deleteMany({ where: { productId: id } });

    return tx.product.update({
      where: { id },
      data: {
        name: data.name,
        slug,
        description: data.description,
        price: data.price,
        salePrice: data.salePrice && data.salePrice > 0 ? data.salePrice : null,
        sku: data.sku.trim().toUpperCase(),
        weightGrams,
        weightTola,
        purity: data.purity || null,
        stockQuantity: data.stockQuantity,
        lowStockThreshold: data.lowStockThreshold,
        isAvailable: data.isAvailable,
        isNewArrival: data.isNewArrival,
        isBestSeller: data.isBestSeller,
        isFeatured: data.isFeatured,
        tags: data.tags,
        categoryId: data.categoryId,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        images: {
          create: data.images.map((img, idx) => ({
            url: img.url,
            altText: img.altText || data.name,
            sortOrder: idx,
          })),
        },
        sizes: {
          create: cleanSizes.map((s, idx) => ({
            sizeValue: s.sizeValue.trim(),
            stockQuantity: s.stockQuantity ?? null,
            sortOrder: idx,
          })),
        },
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        sizes: { orderBy: { sortOrder: "asc" } },
      },
    });
  });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "PRODUCT_UPDATE",
    entityType: "Product",
    entityId: product.id,
    details: { name: product.name, sku: product.sku },
  });

  return NextResponse.json({ product });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {};
  if (typeof body.stockQuantity === "number" && body.stockQuantity >= 0) {
    updateData.stockQuantity = Math.floor(body.stockQuantity);
  }
  if (typeof body.isAvailable === "boolean") {
    updateData.isAvailable = body.isAvailable;
  }

  const product = await prisma.product.update({
    where: { id },
    data: updateData,
  });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "PRODUCT_QUICK_PATCH",
    entityType: "Product",
    entityId: id,
    details: updateData as Record<string, string | number | boolean>,
  });

  return NextResponse.json({ product });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await prisma.product.delete({ where: { id } });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "PRODUCT_DELETE",
    entityType: "Product",
    entityId: id,
  });

  return NextResponse.json({ deleted: true });
}
