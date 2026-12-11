import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { productSchema } from "@/lib/validations/catalog";
import { slugify, gramsToTola } from "@/lib/utils";
import { recordAuditLog } from "@/lib/logger";

export async function GET(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim();
  const categoryId = searchParams.get("categoryId");
  const stockFilter = searchParams.get("stock");

  const products = await prisma.product.findMany({
    where: {
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { sku: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(stockFilter === "out" ? { stockQuantity: { lte: 0 } } : {}),
    },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      sizes: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const filtered =
    stockFilter === "low"
      ? products.filter((p) => p.stockQuantity <= p.lowStockThreshold)
      : products;

  return NextResponse.json({ products: filtered });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
    return NextResponse.json({ error: "Selected category not found" }, { status: 400 });
  }

  if (category.requiresSizes && data.sizes.length === 0) {
    return NextResponse.json(
      { error: `Category "${category.name}" requires at least one ${category.sizeLabel}.` },
      { status: 400 }
    );
  }

  const existingSlug = await prisma.product.findUnique({ where: { slug } });
  if (existingSlug) {
    return NextResponse.json(
      { error: `Product with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  const existingSku = await prisma.product.findUnique({ where: { sku: data.sku } });
  if (existingSku) {
    return NextResponse.json(
      { error: `Product with SKU "${data.sku}" already exists.` },
      { status: 409 }
    );
  }

  const weightGrams = data.weightGrams ?? null;
  const weightTola =
    data.weightTola ?? (weightGrams ? gramsToTola(weightGrams) : null);

  // If category requires sizes and per-size stock was provided, compute total if overall stock is 0
  const cleanSizes = category.requiresSizes ? data.sizes : [];
  const totalFromSizes = cleanSizes.reduce(
    (sum, s) => sum + (s.stockQuantity ?? 0),
    0
  );
  const effectiveStock =
    data.stockQuantity > 0 ? data.stockQuantity : totalFromSizes;

  const product = await prisma.product.create({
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
      stockQuantity: effectiveStock,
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

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "PRODUCT_CREATE",
    entityType: "Product",
    entityId: product.id,
    details: { name: product.name, sku: product.sku, price: product.price },
  });

  return NextResponse.json({ product }, { status: 201 });
}
