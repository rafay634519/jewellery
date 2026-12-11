import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const reviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().min(2).max(80),
  authorEmail: z.string().email(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  comment: z.string().min(5).max(1200),
});

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`review:${ip}`, 8, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 }
    );
  }

  const session = await auth();

  // Check if author has a delivered/confirmed order containing this product
  const verifiedOrder = await prisma.order.findFirst({
    where: {
      customerEmail: parsed.data.authorEmail.toLowerCase().trim(),
      status: { not: "CANCELLED" },
      items: { some: { productId: parsed.data.productId } },
    },
    select: { id: true },
  });

  const review = await prisma.review.create({
    data: {
      productId: parsed.data.productId,
      userId: session?.user?.id ?? null,
      authorName: parsed.data.authorName,
      authorEmail: parsed.data.authorEmail.toLowerCase().trim(),
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      comment: parsed.data.comment,
      status: "PENDING",
      isVerifiedPurchase: Boolean(verifiedOrder),
    },
  });

  return NextResponse.json({ review, message: "Submitted for moderation" }, { status: 201 });
}
