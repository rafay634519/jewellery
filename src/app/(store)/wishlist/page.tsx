import { cookies } from "next/headers";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await auth();
  const cookieStore = await cookies();
  const guestToken = cookieStore.get("aaj_guest_token")?.value;

  const items =
    session?.user?.id || guestToken
      ? await prisma.wishlistItem.findMany({
          where: session?.user?.id
            ? { userId: session.user.id }
            : { guestToken },
          include: {
            product: {
              include: {
                category: { select: { name: true, requiresSizes: true } },
                images: { orderBy: { sortOrder: "asc" }, take: 2 },
                sizes: { orderBy: { sortOrder: "asc" }, select: { sizeValue: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        })
      : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#e5dac4] pb-5 mb-8">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
          Saved Treasures
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl mt-1">Your Wishlist</h1>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#e5dac4] rounded-sm p-14 text-center space-y-4">
          <p className="font-serif text-2xl">No saved pieces yet</p>
          <p className="text-sm text-[#6e655a]">
            Tap the heart icon on any ring or earring to curate your personal wishlist.
          </p>
          <Link href="/shop">
            <Button variant="gold">Browse Jewellery</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {items.map((w) => (
            <ProductCard key={w.id} product={w.product} />
          ))}
        </div>
      )}
    </div>
  );
}
