import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { updateOrderAdminAction } from "@/lib/orders/service";
import type { OrderStatus, PaymentStatus } from "@prisma/client";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const order = await updateOrderAdminAction({
      orderId: id,
      adminEmail: session.user.email,
      adminUserId: session.user.id,
      status: body.status as OrderStatus | undefined,
      paymentStatus: body.paymentStatus as PaymentStatus | undefined,
      courierName: body.courierName,
      trackingNumber: body.trackingNumber,
      adminNotes: body.adminNotes,
      historyNote: body.historyNote,
    });

    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order" },
      { status: 400 }
    );
  }
}
