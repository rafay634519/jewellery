import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/utils";

const validateSchema = z.object({
  code: z.string().min(1),
  subtotal: z.number().int().min(0),
});

export function computeCouponDiscount(
  coupon: {
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    maxDiscountAmount: number | null;
  },
  subtotal: number
): number {
  let discount =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscountAmount && coupon.maxDiscountAmount > 0) {
    discount = Math.min(discount, coupon.maxDiscountAmount);
  }
  return Math.min(discount, subtotal);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon request" }, { status: 400 });
  }

  const code = parsed.data.code.trim().toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code } });

  if (!coupon || !coupon.isActive) {
    return NextResponse.json({ error: "Coupon code is invalid or inactive." }, { status: 404 });
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return NextResponse.json({ error: "Coupon usage limit has been reached." }, { status: 400 });
  }

  if (parsed.data.subtotal < coupon.minOrderAmount) {
    return NextResponse.json(
      {
        error: `Minimum order of ${formatPKR(coupon.minOrderAmount)} required for ${coupon.code}.`,
      },
      { status: 400 }
    );
  }

  const discountAmount = computeCouponDiscount(coupon, parsed.data.subtotal);
  return NextResponse.json({
    valid: true,
    code: coupon.code,
    discountAmount,
    description: coupon.description,
  });
}
