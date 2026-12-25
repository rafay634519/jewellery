import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { mergeGuestWishlistIntoUser } from "@/lib/guest-merge";

const GUEST_COOKIE = "aaj_guest_token";

export async function GET() {
  const session = await auth();
  const cookieStore = await cookies();
  const guestToken = cookieStore.get(GUEST_COOKIE)?.value;

  if (!session?.user?.id && !guestToken) {
    return NextResponse.json({ items: [] });
  }

  if (session?.user?.id && guestToken) {
    await mergeGuestWishlistIntoUser(session.user.id, guestToken).catch(() => {});
  }

  const items = await prisma.wishlistItem.findMany({
    where: session?.user?.id
      ? { userId: session.user.id }
      : { guestToken },
    include: {
      product: {
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const productId = String(body?.productId || "");
  if (!productId) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }

  const session = await auth();
  const cookieStore = await cookies();
  let guestToken = cookieStore.get(GUEST_COOKIE)?.value;
  const isNewCookie = !session?.user?.id && !guestToken;

  if (!session?.user?.id && !guestToken) {
    guestToken = crypto.randomUUID();
  }

  let added = false;

  if (session?.user?.id) {
    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: session.user.id, productId } },
    });
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
    } else {
      await prisma.wishlistItem.create({
        data: { userId: session.user.id, productId },
      });
      added = true;
    }
  } else if (guestToken) {
    const existing = await prisma.wishlistItem.findUnique({
      where: { guestToken_productId: { guestToken, productId } },
    });
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
    } else {
      await prisma.wishlistItem.create({
        data: { guestToken, productId },
      });
      added = true;
    }
  }

  const res = NextResponse.json({ added });
  if (isNewCookie && guestToken) {
    res.cookies.set(GUEST_COOKIE, guestToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  }
  return res;
}
