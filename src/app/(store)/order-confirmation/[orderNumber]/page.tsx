import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, FileDown, MessageCircle, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/utils";
import { buildWhatsAppOrderLink } from "@/lib/notifications";
import { Button } from "@/components/ui/button";
import { Card, Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ email?: string }>;
}) {
  const { orderNumber } = await params;
  const sp = await searchParams;

  const [order, setting] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber: decodeURIComponent(orderNumber).toUpperCase() },
      include: { items: true },
    }),
    prisma.storeSetting.findUnique({ where: { id: "default" } }),
  ]);

  if (!order) {
    notFound();
  }

  const whatsappHref = buildWhatsAppOrderLink(
    setting?.whatsappNumber || "923001234567",
    order
  );
  const contactParam = encodeURIComponent(sp.email || order.customerEmail);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <Card className="p-8 sm:p-10 text-center space-y-4 border-[#c6a15b]">
        <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-emerald-700" />
        </div>
        <p className="text-xs uppercase tracking-[0.25em] text-[#9e7b38]">
          Shukriya · Thank You
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#141210]">
          Order {order.orderNumber} Confirmed
        </h1>
        <p className="text-sm text-[#6e655a] max-w-lg mx-auto">
          We have sent a confirmation email to <strong>{order.customerEmail}</strong>. Our Lahore atelier team is preparing your jewellery for insured dispatch.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href={`/api/orders/${encodeURIComponent(order.orderNumber)}/invoice?contact=${contactParam}`}
          >
            <Button variant="gold">
              <FileDown className="w-4 h-4" />
              Download PDF Invoice
            </Button>
          </a>
          <a href={whatsappHref} target="_blank" rel="noreferrer">
            <Button variant="default">
              <MessageCircle className="w-4 h-4 text-[#c6a15b]" />
              Confirm via WhatsApp
            </Button>
          </a>
          <Link
            href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
          >
            <Button variant="outline">
              <Truck className="w-4 h-4" />
              Track Order
            </Button>
          </Link>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efe7d8] pb-3">
          <h2 className="font-serif text-2xl">Order Summary</h2>
          <div className="flex gap-2">
            <Badge variant="gold">{order.status}</Badge>
            <Badge variant="outline">{order.paymentStatus}</Badge>
          </div>
        </div>

        <div className="divide-y divide-[#f2eadc]">
          {order.items.map((item) => (
            <div key={item.id} className="py-3 flex justify-between text-sm">
              <div>
                <p className="font-medium">{item.productName}</p>
                <p className="text-xs text-[#6e655a]">
                  SKU: {item.productSku}
                  {item.sizeValue ? ` · Size ${item.sizeValue}` : ""} · Qty: {item.quantity}
                </p>
              </div>
              <span className="font-semibold">{formatPKR(item.totalPrice)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-[#e5dac4] pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-[#6e655a]">Subtotal</span>
            <span>{formatPKR(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount ({order.couponCode})</span>
              <span>-{formatPKR(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#6e655a]">Insured Delivery</span>
            <span>
              {order.deliveryFee === 0 ? "Complimentary" : formatPKR(order.deliveryFee)}
            </span>
          </div>
          <div className="flex justify-between font-serif text-xl font-semibold pt-2 border-t border-[#efe7d8]">
            <span>Total Paid / Payable</span>
            <span>{formatPKR(order.totalAmount)}</span>
          </div>
        </div>

        <div className="bg-[#f6f1e7] p-4 rounded-sm text-xs text-[#4b433a] space-y-1">
          <p>
            <strong>Delivering To:</strong> {order.customerName} ({order.customerPhone})
          </p>
          <p>
            {order.streetAddress}, {order.city}, {order.province}
          </p>
          <p>
            <strong>Payment Method:</strong> {order.paymentMethod}
          </p>
        </div>
      </Card>
    </div>
  );
}
