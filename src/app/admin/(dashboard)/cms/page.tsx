import { prisma } from "@/lib/prisma";
import { CmsClient } from "@/components/admin/CmsClient";

export const dynamic = "force-dynamic";

export default async function AdminCmsPage() {
  const [banners, policies, faqs, inquiries] = await Promise.all([
    prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.policyPage.findMany({ orderBy: { slug: "asc" } }),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">CMS, Banners &amp; Policies</h1>
        <p className="text-sm text-[#6e655a]">
          Edit homepage hero banners, legal policies, FAQs, and respond to contact inquiries.
        </p>
      </div>
      <CmsClient
        initialBanners={banners}
        initialPolicies={policies}
        initialFaqs={faqs}
        initialInquiries={inquiries}
      />
    </div>
  );
}
