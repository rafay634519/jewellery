import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/logger";

const bulkSchema = z.object({
  ids: z.array(z.string()).min(1),
  action: z.enum([
    "activate",
    "deactivate",
    "mark_new",
    "unmark_new",
    "mark_bestseller",
    "unmark_bestseller",
    "delete",
  ]),
});

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bulk payload" }, { status: 400 });
  }

  const { ids, action } = parsed.data;
  let affected = 0;

  switch (action) {
    case "activate":
      affected = (await prisma.product.updateMany({ where: { id: { in: ids } }, data: { isAvailable: true } })).count;
      break;
    case "deactivate":
      affected = (await prisma.product.updateMany({ where: { id: { in: ids } }, data: { isAvailable: false } })).count;
      break;
    case "mark_new":
      affected = (await prisma.product.updateMany({ where: { id: { in: ids } }, data: { isNewArrival: true } })).count;
      break;
    case "unmark_new":
      affected = (await prisma.product.updateMany({ where: { id: { in: ids } }, data: { isNewArrival: false } })).count;
      break;
    case "mark_bestseller":
      affected = (await prisma.product.updateMany({ where: { id: { in: ids } }, data: { isBestSeller: true } })).count;
      break;
    case "unmark_bestseller":
      affected = (await prisma.product.updateMany({ where: { id: { in: ids } }, data: { isBestSeller: false } })).count;
      break;
    case "delete":
      affected = (await prisma.product.deleteMany({ where: { id: { in: ids } } })).count;
      break;
  }

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: `PRODUCT_BULK_${action.toUpperCase()}`,
    entityType: "Product",
    details: { idsCount: ids.length, affected },
  });

  return NextResponse.json({ affected });
}
