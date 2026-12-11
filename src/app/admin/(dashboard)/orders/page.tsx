import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/utils";
import { Card, Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = sp.status;

  const orders = await prisma.order.findMany({
    where: statusFilter
      ? { status: statusFilter as "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED" }
      : undefined,
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: "desc" },
  });

  const statuses = ["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl text-[#141210]">Orders &amp; Dispatch</h1>
          <p className="text-sm text-[#6e655a]">
            Verify Bank/Easypaisa/JazzCash screenshots, assign couriers, and download invoices.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => {
          const active = (s === "ALL" && !statusFilter) || statusFilter === s;
          return (
            <Link
              key={s}
              href={s === "ALL" ? "/admin/orders" : `/admin/orders?status=${s}`}
              className={`px-3 py-1.5 text-xs rounded-sm border ${
                active
                  ? "bg-[#0d0c0b] text-[#c6a15b] border-[#0d0c0b]"
                  : "bg-white border-[#d8cbb2] hover:bg-[#f2eadc]"
              }`}
            >
              {s}
            </Link>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f6f1e7] text-xs uppercase tracking-wider border-b border-[#e5dac4]">
              <tr>
                <th className="p-3 text-left">Order ID</th>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-left">Payment</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Total</th>
                <th className="p-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe7d8]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#fcfaf5]">
                  <td className="p-3">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-bold hover:underline"
                    >
                      {o.orderNumber}
                    </Link>
                    <p className="text-[11px] text-[#6e655a]">
                      {new Date(o.createdAt).toLocaleString("en-PK")}
                    </p>
                  </td>
                  <td className="p-3">
                    <p className="font-medium">{o.customerName}</p>
                    <p className="text-xs text-[#6e655a]">
                      {o.customerPhone} · {o.city}
                    </p>
                  </td>
                  <td className="p-3">
                    <p className="text-xs font-medium">{o.paymentMethod}</p>
                    <Badge
                      variant={
                        o.paymentStatus === "PAID"
                          ? "success"
                          : o.paymentStatus === "PENDING_VERIFICATION"
                            ? "warning"
                            : "outline"
                      }
                    >
                      {o.paymentStatus}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <Badge
                      variant={
                        o.status === "DELIVERED"
                          ? "success"
                          : o.status === "CANCELLED"
                            ? "danger"
                            : "gold"
                      }
                    >
                      {o.status}
                    </Badge>
                  </td>
                  <td className="p-3 font-semibold">{formatPKR(o.totalAmount)}</td>
                  <td className="p-3 text-right">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="text-xs font-semibold text-[#866424] underline"
                    >
                      Open Order →
                    </Link>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#6e655a]">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
