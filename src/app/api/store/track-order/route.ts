import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCourierTrackingUrl } from "@/lib/courier";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`track-order:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many tracking requests" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const orderNumber = String(body?.orderNumber || "").trim().toUpperCase();
  const contact = String(body?.contact || "").trim().toLowerCase();

  if (!orderNumber || !contact) {
    return NextResponse.json(
      { error: "Please enter both your Order ID and email/phone number." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const normalizedStoredPhone = order.customerPhone.replace(/[^0-9]/g, "");
  const contactDigits = contact.replace(/[^0-9]/g, "");
  const matches =
    order.customerEmail.toLowerCase() === contact ||
    (contactDigits.length >= 7 &&
      normalizedStoredPhone.endsWith(contactDigits.slice(-7)));

  if (!matches) {
    return NextResponse.json(
      { error: "Order details do not match that phone number or email." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      city: order.city,
      province: order.province,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      courierName: order.courierName,
      trackingNumber: order.trackingNumber,
      courierTrackingUrl: getCourierTrackingUrl(order.courierName, order.trackingNumber),
      createdAt: order.createdAt,
      items: order.items,
      statusHistory: order.statusHistory,
    },
  });
}
