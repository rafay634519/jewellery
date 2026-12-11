import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { couponSchema } from "@/lib/validations/catalog";
import { recordAuditLog } from "@/lib/logger";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid coupon" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const code = data.code.trim().toUpperCase();

  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) {
    return NextResponse.json({ error: `Coupon ${code} already exists` }, { status: 409 });
  }

  const coupon = await prisma.coupon.create({
    data: {
      code,
      description: data.description || null,
      discountType: data.discountType,
      discountValue: data.discountValue,
      minOrderAmount: data.minOrderAmount,
      maxDiscountAmount: data.maxDiscountAmount || null,
      usageLimit: data.usageLimit || null,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      isActive: data.isActive,
    },
  });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "COUPON_CREATE",
    entityType: "Coupon",
    entityId: coupon.id,
    details: { code: coupon.code },
  });

  return NextResponse.json({ coupon }, { status: 201 });
}
