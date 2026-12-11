import { sendEmail, wrapLuxuryEmailHtml } from "@/lib/email";
import { formatPKR } from "@/lib/utils";
import { getCourierTrackingUrl } from "@/lib/courier";
import { logEvent } from "@/lib/logger";
import type { Order, OrderItem } from "@prisma/client";

export interface MessagingAdapter {
  channel: "whatsapp" | "sms";
  sendOrderAlert(phone: string, message: string): Promise<{ queued: boolean }>;
}

/**
 * Future WhatsApp Business Cloud API / Branded SMS Pakistan adapter hook.
 * Currently logs and provides click-to-chat URLs for manual WhatsApp confirmation.
 */
const whatsappAdapter: MessagingAdapter = {
  channel: "whatsapp",
  async sendOrderAlert(phone, message) {
    logEvent("info", {
      context: "WhatsAppAdapter",
      message: "WhatsApp notification hook invoked (ready for Meta Cloud API key)",
      meta: { phone, preview: message.slice(0, 80) },
    });
    return { queued: false };
  },
};

export function buildWhatsAppOrderLink(
  storeWhatsappNumber: string,
  order: Pick<Order, "orderNumber" | "customerName" | "totalAmount" | "paymentMethod">
): string {
  const cleanNumber = storeWhatsappNumber.replace(/[^0-9]/g, "");
  const text = `Assalam-o-Alaikum Al Aisha Jewellers! I just placed order *${order.orderNumber}* (${formatPKR(order.totalAmount)}, ${order.paymentMethod}) under ${order.customerName}.`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
}

export async function sendOrderConfirmationNotification(
  order: Order & { items: OrderItem[] }
) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const trackUrl = `${siteUrl}/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`;

  const itemsRows = order.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #eee;">${item.productName}${item.sizeValue ? ` (Size ${item.sizeValue})` : ""} × ${item.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">${formatPKR(item.totalPrice)}</td>
        </tr>`
    )
    .join("");

  const html = wrapLuxuryEmailHtml(
    `Order Confirmation ${order.orderNumber}`,
    `
      <p>Dear <strong>${order.customerName}</strong>,</p>
      <p>Thank you for choosing <strong>Al Aisha Jewellers</strong>. Your order <strong>${order.orderNumber}</strong> has been received.</p>
      <table width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;border-collapse:collapse;">
        ${itemsRows}
        <tr>
          <td style="padding:8px 0;color:#666;">Delivery</td>
          <td style="padding:8px 0;text-align:right;">${order.deliveryFee === 0 ? "Complimentary" : formatPKR(order.deliveryFee)}</td>
        </tr>
        ${
          order.discountAmount > 0
            ? `<tr><td style="padding:8px 0;color:#15803d;">Discount (${order.couponCode || ""})</td><td style="padding:8px 0;text-align:right;color:#15803d;">-${formatPKR(order.discountAmount)}</td></tr>`
            : ""
        }
        <tr>
          <td style="padding:12px 0;font-weight:bold;border-top:2px solid #c6a15b;">Total</td>
          <td style="padding:12px 0;font-weight:bold;text-align:right;border-top:2px solid #c6a15b;">${formatPKR(order.totalAmount)}</td>
        </tr>
      </table>
      <p><strong>Payment Method:</strong> ${order.paymentMethod}<br/>
      <strong>Shipping To:</strong> ${order.streetAddress}, ${order.city}, ${order.province}</p>
      <p style="margin-top:24px;">
        <a href="${trackUrl}" style="display:inline-block;background:#0f0e0d;color:#f7f2e7;padding:12px 24px;text-decoration:none;letter-spacing:1px;">TRACK YOUR ORDER</a>
      </p>
    `
  );

  await sendEmail({
    to: order.customerEmail,
    subject: `Order Confirmed: ${order.orderNumber} — Al Aisha Jewellers`,
    html,
  });

  await whatsappAdapter.sendOrderAlert(
    order.customerPhone,
    `Al Aisha Jewellers: Order ${order.orderNumber} received for ${formatPKR(order.totalAmount)}.`
  );
}

export async function sendOrderStatusUpdateNotification(
  order: Order,
  note?: string | null
) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const trackUrl = `${siteUrl}/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`;
  const courierUrl = getCourierTrackingUrl(order.courierName, order.trackingNumber);

  const html = wrapLuxuryEmailHtml(
    `Order Update ${order.orderNumber}`,
    `
      <p>Dear <strong>${order.customerName}</strong>,</p>
      <p>Your order <strong>${order.orderNumber}</strong> status has been updated to: <strong>${order.status}</strong> (Payment: ${order.paymentStatus}).</p>
      ${note ? `<p><strong>Note:</strong> ${note}</p>` : ""}
      ${
        order.trackingNumber
          ? `<p><strong>Courier:</strong> ${order.courierName || "Insured Courier"}<br/><strong>Tracking Number:</strong> ${order.trackingNumber}${
              courierUrl ? ` — <a href="${courierUrl}">Track Shipment</a>` : ""
            }</p>`
          : ""
      }
      <p style="margin-top:24px;">
        <a href="${trackUrl}" style="display:inline-block;background:#0f0e0d;color:#f7f2e7;padding:12px 24px;text-decoration:none;letter-spacing:1px;">VIEW ORDER STATUS</a>
      </p>
    `
  );

  await sendEmail({
    to: order.customerEmail,
    subject: `Order ${order.orderNumber} is now ${order.status} — Al Aisha Jewellers`,
    html,
  });

  await whatsappAdapter.sendOrderAlert(
    order.customerPhone,
    `Al Aisha Jewellers: Order ${order.orderNumber} is now ${order.status}.`
  );
}
