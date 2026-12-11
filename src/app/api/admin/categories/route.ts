import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { categorySchema } from "@/lib/validations/catalog";
import { slugify } from "@/lib/utils";
import { recordAuditLog } from "@/lib/logger";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: true } },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category payload" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = slugify(data.slug || data.name);

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json(
      { error: `Category with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  const category = await prisma.category.create({
    data: {
      name: data.name,
      slug,
      description: data.description || null,
      imageUrl: data.imageUrl || null,
      requiresSizes: data.requiresSizes,
      sizeLabel: data.sizeLabel || "Size",
      sizeOptionsHint: data.sizeOptionsHint || null,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
      seoTitle: data.seoTitle || null,
      seoDescription: data.seoDescription || null,
    },
  });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "CATEGORY_CREATE",
    entityType: "Category",
    entityId: category.id,
    details: { name: category.name, requiresSizes: category.requiresSizes },
  });

  return NextResponse.json({ category }, { status: 201 });
}
