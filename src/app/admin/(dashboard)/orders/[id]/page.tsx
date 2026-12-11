import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { OrderDetailClient } from "@/components/admin/OrderDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 text-xs text-[#6e655a] hover:text-[#141210] mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Orders
        </Link>
        <h1 className="font-serif text-3xl text-[#141210]">
          Manage Order {order.orderNumber}
        </h1>
      </div>

      <OrderDetailClient
        order={{
          ...order,
          createdAt: order.createdAt.toISOString(),
          statusHistory: order.statusHistory.map((h) => ({
            ...h,
            createdAt: h.createdAt.toISOString(),
          })),
        }}
      />
    </div>
  );
}
