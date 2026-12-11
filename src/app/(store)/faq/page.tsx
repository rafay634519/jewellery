import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Card, Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Frequently Asked Questions" };

const MOCK_FAQS = [
  {
    id: "mock-faq-1",
    question: "Do you offer insured shipping?",
    answer: "Yes, all orders come with insured, tamper-evident delivery across Pakistan.",
    category: "Shipping",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "mock-faq-2",
    question: "What payment methods do you accept?",
    answer: "We accept Cash on Delivery, Bank Transfer, Easypaisa, and JazzCash.",
    category: "Payments",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "mock-faq-3",
    question: "Can I return or exchange an item?",
    answer: "Yes, unused items in original packaging can be returned within 7 days of delivery.",
    category: "Returns",
    sortOrder: 3,
    isActive: true,
  },
];

export default async function FaqPage() {
  let faqs = MOCK_FAQS;

  try {
    const dbFaqs = await prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    faqs = dbFaqs.length > 0 ? dbFaqs : MOCK_FAQS;
  } catch {
    // Database unavailable — use mock data
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="border-b border-[#e5dac4] pb-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
          Client Concierge
        </p>
        <h1 className="font-serif text-4xl mt-1">Frequently Asked Questions</h1>
      </div>

      <div className="space-y-4">
        {faqs.map((faq) => (
          <Card key={faq.id} className="p-6 space-y-2">
            <Badge variant="gold">{faq.category}</Badge>
            <h2 className="font-serif text-xl text-[#141210]">{faq.question}</h2>
            <p className="text-sm text-[#4b433a] leading-relaxed">{faq.answer}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
