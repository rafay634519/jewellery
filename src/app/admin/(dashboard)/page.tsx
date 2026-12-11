import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/utils";
import { Card, Badge } from "@/components/ui/primitives";
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - 7);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const fourteenDaysAgo = new Date(startOfToday);
  fourteenDaysAgo.setDate(startOfToday.getDate() - 13);

  const [
    allActiveOrders,
    pendingOrdersCount,
    pendingVerificationCount,
    allProducts,
    topOrderItems,
    recentOrders,
    recentLogs,
  ] = await Promise.all([
    prisma.order.findMany({
      where: {
        status: { not: "CANCELLED" },
        createdAt: { gte: startOfMonth < fourteenDaysAgo ? startOfMonth : fourteenDaysAgo },
      },
      select: { totalAmount: true, createdAt: true },
    }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { paymentStatus: "PENDING_VERIFICATION" } }),
    prisma.product.findMany({
      select: {
        id: true,
        name: true,
        sku: true,
        stockQuantity: true,
        lowStockThreshold: true,
      },
      orderBy: { stockQuantity: "asc" },
    }),
    prisma.orderItem.groupBy({
      by: ["productName", "productSku"],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { totalPrice: "desc" } },
      take: 5,
    }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        totalAmount: true,
        status: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
    prisma.auditLog.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        actorEmail: true,
        action: true,
        entityType: true,
        createdAt: true,
      },
    }),
  ]);

  const todaySales = allActiveOrders
    .filter((o) => o.createdAt >= startOfToday)
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const weekSales = allActiveOrders
    .filter((o) => o.createdAt >= startOfWeek)
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const monthSales = allActiveOrders
    .filter((o) => o.createdAt >= startOfMonth)
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const lowStockProducts = allProducts.filter(
    (p) => p.stockQuantity <= p.lowStockThreshold
  );

  // Build 14-day revenue chart bins
  const chartDays = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date(fourteenDaysAgo);
    d.setDate(fourteenDaysAgo.getDate() + idx);
    const key = d.toISOString().slice(0, 10);
    const total = allActiveOrders
      .filter((o) => o.createdAt.toISOString().slice(0, 10) === key)
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      key,
      label: d.toLocaleDateString("en-PK", { day: "2-digit", month: "short" }),
      total,
    };
  });
  const maxDailyRevenue = Math.max(...chartDays.map((d) => d.total), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-serif text-3xl text-[#141210]">Atelier Dashboard</h1>
          <p className="text-sm text-[#6e655a]">
            Live overview of Al Aisha Jewellers sales, orders, and inventory health.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#c6a15b] text-[#0d0c0b] px-4 py-2 rounded-sm text-sm font-semibold hover:bg-[#b58e47]"
        >
          + Add New Jewellery
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6e655a]">
            <span>Today&apos;s Sales</span>
            <TrendingUp className="w-4 h-4 text-[#c6a15b]" />
          </div>
          <p className="font-serif text-2xl font-semibold mt-2">{formatPKR(todaySales)}</p>
          <p className="text-xs text-[#6e655a] mt-1">
            Week: {formatPKR(weekSales)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6e655a]">
            <span>Month Revenue</span>
            <ShoppingBag className="w-4 h-4 text-[#c6a15b]" />
          </div>
          <p className="font-serif text-2xl font-semibold mt-2">{formatPKR(monthSales)}</p>
          <p className="text-xs text-[#6e655a] mt-1">
            Excludes cancelled orders
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6e655a]">
            <span>Pending Action</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-serif text-2xl font-semibold mt-2">{pendingOrdersCount} Orders</p>
          <p className="text-xs text-amber-700 mt-1">
            {pendingVerificationCount} payment proof(s) awaiting review
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6e655a]">
            <span>Low Stock Alerts</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <p className="font-serif text-2xl font-semibold mt-2">
            {lowStockProducts.length} Items
          </p>
          <Link href="/admin/stock" className="text-xs text-[#866424] underline mt-1 inline-block">
            Manage Inventory
          </Link>
        </Card>
      </div>

      {/* Revenue Chart + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl">14-Day Revenue Trend (PKR)</h2>
            <Link href="/admin/reports" className="text-xs text-[#866424] hover:underline">
              Full Reports
            </Link>
          </div>
          <div className="h-52 flex items-end gap-2 pt-4 border-b border-[#efe7d8]">
            {chartDays.map((day) => {
              const heightPct = Math.max(4, Math.round((day.total / maxDailyRevenue) * 100));
              return (
                <div
                  key={day.key}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                  title={`${day.label}: ${formatPKR(day.total)}`}
                >
                  <div
                    style={{ height: `${day.total === 0 ? 4 : heightPct}%` }}
                    className={`w-full max-w-[28px] rounded-t-sm transition-all ${
                      day.total > 0 ? "bg-[#c6a15b] group-hover:bg-[#0d0c0b]" : "bg-[#efe7d8]"
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-[#6e655a] mt-2">
            <span>{chartDays[0]?.label}</span>
            <span>{chartDays[6]?.label}</span>
            <span>{chartDays[13]?.label}</span>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-serif text-xl mb-4">Top Performing Pieces</h2>
          {topOrderItems.length === 0 ? (
            <p className="text-sm text-[#6e655a]">
              Sales rankings will appear once orders are placed.
            </p>
          ) : (
            <div className="space-y-3">
              {topOrderItems.map((item) => (
                <div
                  key={item.productSku}
                  className="flex items-center justify-between text-sm border-b border-[#f2eadc] pb-2"
                >
                  <div>
                    <p className="font-medium text-[#141210]">{item.productName}</p>
                    <p className="text-xs text-[#6e655a]">
                      {item._sum.quantity || 0} sold · {item.productSku}
                    </p>
                  </div>
                  <span className="font-semibold text-xs">
                    {formatPKR(item._sum.totalPrice || 0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Orders + Low Stock + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs text-[#866424] inline-flex items-center gap-1 hover:underline"
            >
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#6e655a]">No orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="flex items-center justify-between p-3 rounded-sm border border-[#efe7d8] hover:bg-[#faf7f2]"
                >
                  <div>
                    <p className="font-semibold text-sm">{o.orderNumber}</p>
                    <p className="text-xs text-[#6e655a]">{o.customerName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatPKR(o.totalAmount)}</p>
                    <Badge variant="gold">{o.status}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-serif text-xl mb-4">Recent Security &amp; Activity Log</h2>
          {recentLogs.length === 0 ? (
            <p className="text-sm text-[#6e655a]">No activity recorded yet.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between border-b border-[#f2eadc] pb-2"
                >
                  <div>
                    <span className="font-semibold text-[#141210]">{log.action}</span>
                    <span className="text-[#6e655a] ml-2">
                      ({log.entityType}) {log.actorEmail ? `by ${log.actorEmail}` : ""}
                    </span>
                  </div>
                  <span className="text-[#8b8175]">
                    {new Date(log.createdAt).toLocaleString("en-PK")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
