import { prisma } from "@/lib/prisma";

const MAX_QTY = 50;

/**
 * Moves a guest (cookie-based) cart into the signed-in user's cart.
 * Safe to call repeatedly or concurrently: the guest cart is "claimed" by
 * deleting it first, so only one caller ever merges it.
 */
export async function mergeGuestCartIntoUser(userId: string, guestToken: string) {
  await prisma.$transaction(async (tx) => {
    const guestCart = await tx.cart.findUnique({
      where: { guestToken },
      include: { items: true },
    });
    if (!guestCart) return;

    const claimed = await tx.cart.deleteMany({ where: { id: guestCart.id } });
    if (claimed.count === 0 || guestCart.items.length === 0) return;

    const userCart = await tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });

    for (const item of guestCart.items) {
      const key = {
        cartId_productId_sizeValue: {
          cartId: userCart.id,
          productId: item.productId,
          sizeValue: item.sizeValue,
        },
      };
      const existing = await tx.cartItem.findUnique({ where: key });
      if (existing) {
        await tx.cartItem.update({
          where: key,
          data: { quantity: Math.min(MAX_QTY, existing.quantity + item.quantity) },
        });
      } else {
        await tx.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: item.productId,
            sizeValue: item.sizeValue,
            quantity: Math.min(MAX_QTY, item.quantity),
          },
        });
      }
    }
  });
}

/** Moves guest wishlist items to the user's wishlist, skipping duplicates. */
export async function mergeGuestWishlistIntoUser(userId: string, guestToken: string) {
  const guestItems = await prisma.wishlistItem.findMany({ where: { guestToken } });
  if (guestItems.length === 0) return;

  const claimed = await prisma.wishlistItem.deleteMany({ where: { guestToken } });
  if (claimed.count === 0) return;

  await prisma.wishlistItem.createMany({
    data: guestItems.map((i) => ({ userId, productId: i.productId })),
    skipDuplicates: true,
  });
}
