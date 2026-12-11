import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const format = searchParams.get("format");

  const where = {
    createdAt: {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
    },
  };

  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  if (format === "csv") {
    const header = [
      "OrderNumber",
      "Date",
      "CustomerName",
      "Phone",
      "City",
      "Province",
      "PaymentMethod",
      "PaymentStatus",
      "OrderStatus",
      "SubtotalPKR",
      "DiscountPKR",
      "DeliveryFeePKR",
      "TotalPKR",
    ].join(",");

    const lines = orders.map((o) =>
      [
        o.orderNumber,
        o.createdAt.toISOString(),
        `"${o.customerName.replace(/"/g, '""')}"`,
        o.customerPhone,
        `"${o.city}"`,
        `"${o.province}"`,
        o.paymentMethod,
        o.paymentStatus,
        o.status,
        o.subtotal,
        o.discountAmount,
        o.deliveryFee,
        o.totalAmount,
      ].join(",")
    );

    return new NextResponse([header, ...lines].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="al-aisha-sales-report.csv"`,
      },
    });
  }

  const nonCancelled = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
  const paidRevenue = nonCancelled
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return NextResponse.json({
    summary: {
      totalOrders: orders.length,
      activeOrders: nonCancelled.length,
      cancelledOrders: orders.length - nonCancelled.length,
      totalRevenue,
      paidRevenue,
    },
    orders,
  });
}
