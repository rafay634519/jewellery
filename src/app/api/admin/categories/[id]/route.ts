import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { categorySchema } from "@/lib/validations/catalog";
import { slugify } from "@/lib/utils";
import { recordAuditLog } from "@/lib/logger";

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
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category payload" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = slugify(data.slug || data.name);

  const duplicate = await prisma.category.findFirst({
    where: { slug, NOT: { id } },
  });
  if (duplicate) {
    return NextResponse.json(
      { error: `Another category already uses slug "${slug}".` },
      { status: 409 }
    );
  }

  const category = await prisma.category.update({
    where: { id },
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
    action: "CATEGORY_UPDATE",
    entityType: "Category",
    entityId: category.id,
    details: { name: category.name, requiresSizes: category.requiresSizes },
  });

  return NextResponse.json({ category });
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
  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete category with ${productCount} assigned product(s). Reassign them first.`,
      },
      { status: 400 }
    );
  }

  await prisma.category.delete({ where: { id } });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "CATEGORY_DELETE",
    entityType: "Category",
    entityId: id,
  });

  return NextResponse.json({ deleted: true });
}
