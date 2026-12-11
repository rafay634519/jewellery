import { prisma } from "@/lib/prisma";
import { CouponsClient } from "@/components/admin/CouponsClient";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Coupons &amp; Discounts</h1>
        <p className="text-sm text-[#6e655a]">
          Manage percentage or fixed PKR discount codes, minimum spends, and expiry dates.
        </p>
      </div>
      <CouponsClient initialCoupons={coupons} />
    </div>
  );
}
