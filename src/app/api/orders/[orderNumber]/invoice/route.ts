import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, isAdminRole } from "@/lib/auth";
import { generateOrderInvoicePdf } from "@/lib/pdf/invoice";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const { searchParams } = new URL(req.url);
  const contact = searchParams.get("contact")?.trim().toLowerCase();

  const [order, session, setting] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber: decodeURIComponent(orderNumber).toUpperCase() },
      include: { items: true },
    }),
    auth(),
    prisma.storeSetting.findUnique({ where: { id: "default" } }),
  ]);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isAdmin = isAdminRole(session?.user?.role);
  const isOwner = Boolean(session?.user?.id && order.userId === session.user.id);
  const normalizedPhone = order.customerPhone.replace(/[^0-9]/g, "");
  const contactDigits = (contact || "").replace(/[^0-9]/g, "");
  const matchesContact = Boolean(
    contact &&
      (order.customerEmail.toLowerCase() === contact ||
        (contactDigits.length >= 7 && normalizedPhone.endsWith(contactDigits.slice(-7))))
  );

  if (!isAdmin && !isOwner && !matchesContact) {
    return NextResponse.json(
      { error: "Unauthorized to download this invoice" },
      { status: 403 }
    );
  }

  const pdfBytes = await generateOrderInvoicePdf(order, {
    storeName: setting?.storeName || "Al Aisha Jewellers",
    address: setting?.address || "Liberty Market, Gulberg III, Lahore, Pakistan",
    contactPhone: setting?.contactPhone || "+92 300 1234567",
    contactEmail: setting?.contactEmail || "info@alaishajewellers.pk",
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Invoice-${order.orderNumber}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
