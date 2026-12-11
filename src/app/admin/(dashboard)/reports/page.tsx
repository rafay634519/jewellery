import { prisma } from "@/lib/prisma";
import { ReportsClient } from "@/components/admin/ReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      orderNumber: true,
      customerName: true,
      city: true,
      paymentMethod: true,
      paymentStatus: true,
      status: true,
      totalAmount: true,
      createdAt: true,
    },
  });

  const nonCancelled = orders.filter((o) => o.status !== "CANCELLED");
  const summary = {
    totalOrders: orders.length,
    activeOrders: nonCancelled.length,
    cancelledOrders: orders.length - nonCancelled.length,
    totalRevenue: nonCancelled.reduce((s, o) => s + o.totalAmount, 0),
    paidRevenue: nonCancelled
      .filter((o) => o.paymentStatus === "PAID")
      .reduce((s, o) => s + o.totalAmount, 0),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Sales Reports</h1>
        <p className="text-sm text-[#6e655a]">
          Filter revenue by date range and export CSV or print PDF financial summaries.
        </p>
      </div>
      <ReportsClient
        initialSummary={summary}
        initialOrders={orders.map((o) => ({
          ...o,
          createdAt: o.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
