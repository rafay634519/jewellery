import { prisma } from "@/lib/prisma";
import { ReviewsClient } from "@/components/admin/ReviewsClient";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Customer Reviews Moderation</h1>
        <p className="text-sm text-[#6e655a]">
          Approve verified customer testimonials before publishing them to product pages.
        </p>
      </div>
      <ReviewsClient initialReviews={reviews} />
    </div>
  );
}
