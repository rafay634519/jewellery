import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/logger";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json().catch(() => null);

  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      ...(typeof body?.isActive === "boolean" ? { isActive: body.isActive } : {}),
    },
  });

  return NextResponse.json({ coupon });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await prisma.coupon.delete({ where: { id } });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "COUPON_DELETE",
    entityType: "Coupon",
    entityId: id,
  });

  return NextResponse.json({ deleted: true });
}
