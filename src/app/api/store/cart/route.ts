import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { mergeGuestCartIntoUser } from "@/lib/guest-merge";

const GUEST_COOKIE = "aaj_guest_token";

async function getOrCreateCartContext(createIfMissing = false) {
  const session = await auth();
  const cookieStore = await cookies();
  let guestToken = cookieStore.get(GUEST_COOKIE)?.value;

  if (!guestToken && !session?.user?.id && createIfMissing) {
    guestToken = crypto.randomUUID();
  }

  let cart = null;
  if (session?.user?.id) {
    // Signed in: fold any guest cart from this browser into the account cart
    if (guestToken) {
      await mergeGuestCartIntoUser(session.user.id, guestToken).catch(() => {});
    }
    cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: { select: { name: true, requiresSizes: true, sizeLabel: true } },
                images: { orderBy: { sortOrder: "asc" }, take: 1 },
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!cart && createIfMissing) {
      cart = await prisma.cart.create({
        data: { userId: session.user.id },
        include: { items: true },
      });
    }
  } else if (guestToken) {
    cart = await prisma.cart.findUnique({
      where: { guestToken },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: { select: { name: true, requiresSizes: true, sizeLabel: true } },
                images: { orderBy: { sortOrder: "asc" }, take: 1 },
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!cart && createIfMissing) {
      cart = await prisma.cart.create({
        data: { guestToken },
        include: { items: true },
      });
    }
  }

  return { cart, guestToken, isNewGuestCookie: !cookieStore.get(GUEST_COOKIE)?.value && Boolean(guestToken) };
}

export async function GET() {
  const { cart } = await getOrCreateCartContext(false);
  return NextResponse.json({ items: cart?.items ?? [] });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const productId = String(body?.productId || "");
  const sizeValue = String(body?.sizeValue || "").trim();
  const quantity = Math.max(1, Math.min(50, Number(body?.quantity || 1)));

  if (!productId) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { category: true, sizes: true },
  });

  if (!product || !product.isAvailable) {
    return NextResponse.json({ error: "Product is unavailable" }, { status: 404 });
  }

  if (product.category.requiresSizes && product.sizes.length > 0 && !sizeValue) {
    return NextResponse.json(
      { error: `Please select a ${product.category.sizeLabel} first.` },
      { status: 400 }
    );
  }

  const { cart, guestToken, isNewGuestCookie } = await getOrCreateCartContext(true);
  if (!cart) {
    return NextResponse.json({ error: "Could not initialize cart" }, { status: 500 });
  }

  await prisma.cartItem.upsert({
    where: {
      cartId_productId_sizeValue: {
        cartId: cart.id,
        productId,
        sizeValue,
      },
    },
    update: { quantity: { increment: quantity } },
    create: {
      cartId: cart.id,
      productId,
      sizeValue,
      quantity,
    },
  });

  const updated = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              category: { select: { name: true, requiresSizes: true, sizeLabel: true } },
              images: { orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  const res = NextResponse.json({ items: updated?.items ?? [] });
  if (isNewGuestCookie && guestToken) {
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

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null);
  const itemId = String(body?.itemId || "");
  const quantity = Number(body?.quantity ?? 1);

  const { cart } = await getOrCreateCartContext(false);
  if (!cart || !itemId) {
    return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
  }

  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  } else {
    await prisma.cartItem.updateMany({
      where: { id: itemId, cartId: cart.id },
      data: { quantity: Math.min(50, Math.floor(quantity)) },
    });
  }

  const updated = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              category: { select: { name: true, requiresSizes: true, sizeLabel: true } },
              images: { orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return NextResponse.json({ items: updated?.items ?? [] });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId");
  const { cart } = await getOrCreateCartContext(false);

  if (!cart) {
    return NextResponse.json({ items: [] });
  }

  if (itemId) {
    await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  } else {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }

  return NextResponse.json({ items: [] });
}
