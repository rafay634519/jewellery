import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatPKR } from "@/lib/utils";
import type { Order, OrderItem } from "@prisma/client";

export async function generateOrderInvoicePdf(
  order: Order & { items: OrderItem[] },
  storeInfo: {
    storeName: string;
    address: string;
    contactPhone: string;
    contactEmail: string;
  }
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontSans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const black = rgb(0.06, 0.055, 0.05);
  const gold = rgb(0.776, 0.631, 0.357);
  const muted = rgb(0.42, 0.39, 0.35);
  const lightBg = rgb(0.968, 0.953, 0.922);
  const white = rgb(1, 1, 1);

  // Header Banner
  page.drawRectangle({
    x: 0,
    y: height - 110,
    width,
    height: 110,
    color: black,
  });

  page.drawRectangle({
    x: 0,
    y: height - 113,
    width,
    height: 3,
    color: gold,
  });

  page.drawText(storeInfo.storeName.toUpperCase(), {
    x: 44,
    y: height - 52,
    size: 22,
    font: fontSerifBold,
    color: white,
  });

  page.drawText("FINE GOLD & HERITAGE JEWELLERY · PAKISTAN", {
    x: 44,
    y: height - 70,
    size: 8.5,
    font: fontSans,
    color: gold,
  });

  page.drawText("OFFICIAL TAX & AUTHENTICITY INVOICE", {
    x: 44,
    y: height - 92,
    size: 9,
    font: fontSansBold,
    color: rgb(0.88, 0.85, 0.78),
  });

  page.drawText(`INVOICE #${order.orderNumber}`, {
    x: width - 195,
    y: height - 52,
    size: 13,
    font: fontSansBold,
    color: gold,
  });

  page.drawText(`Date: ${new Date(order.createdAt).toLocaleDateString("en-PK")}`, {
    x: width - 195,
    y: height - 70,
    size: 9.5,
    font: fontSans,
    color: white,
  });

  page.drawText(`Payment: ${order.paymentStatus}`, {
    x: width - 195,
    y: height - 86,
    size: 9.5,
    font: fontSans,
    color: rgb(0.9, 0.88, 0.84),
  });

  // Customer & Store Columns
  let y = height - 150;

  page.drawText("BILLED & SHIPPED TO", {
    x: 44,
    y,
    size: 8.5,
    font: fontSansBold,
    color: gold,
  });
  page.drawText("ISSUED BY", {
    x: 330,
    y,
    size: 8.5,
    font: fontSansBold,
    color: gold,
  });

  y -= 16;
  page.drawText(order.customerName, { x: 44, y, size: 11, font: fontSansBold, color: black });
  page.drawText(storeInfo.storeName, { x: 330, y, size: 11, font: fontSansBold, color: black });

  y -= 14;
  page.drawText(order.customerPhone, { x: 44, y, size: 9.5, font: fontSans, color: muted });
  page.drawText(storeInfo.contactPhone, { x: 330, y, size: 9.5, font: fontSans, color: muted });

  y -= 14;
  page.drawText(order.customerEmail, { x: 44, y, size: 9.5, font: fontSans, color: muted });
  page.drawText(storeInfo.contactEmail, { x: 330, y, size: 9.5, font: fontSans, color: muted });

  y -= 14;
  page.drawText(`${order.streetAddress}`, { x: 44, y, size: 9.5, font: fontSans, color: muted });
  page.drawText(storeInfo.address.slice(0, 42), { x: 330, y, size: 9.5, font: fontSans, color: muted });

  y -= 14;
  page.drawText(`${order.city}, ${order.province}`, {
    x: 44,
    y,
    size: 9.5,
    font: fontSans,
    color: muted,
  });
  page.drawText(`Method: ${order.paymentMethod} · Status: ${order.status}`, {
    x: 330,
    y,
    size: 9.5,
    font: fontSans,
    color: muted,
  });

  // Table Header
  y -= 34;
  page.drawRectangle({
    x: 44,
    y: y - 6,
    width: width - 88,
    height: 24,
    color: lightBg,
  });

  page.drawText("ITEM & SPECIFICATION", { x: 52, y: y + 2, size: 8.5, font: fontSansBold, color: black });
  page.drawText("SKU", { x: 295, y: y + 2, size: 8.5, font: fontSansBold, color: black });
  page.drawText("QTY", { x: 385, y: y + 2, size: 8.5, font: fontSansBold, color: black });
  page.drawText("UNIT PRICE", { x: 425, y: y + 2, size: 8.5, font: fontSansBold, color: black });
  page.drawText("TOTAL", { x: 505, y: y + 2, size: 8.5, font: fontSansBold, color: black });

  y -= 26;
  for (const item of order.items) {
    const label = `${item.productName}${item.sizeValue ? ` (Size ${item.sizeValue})` : ""}`;
    page.drawText(label.slice(0, 42), {
      x: 52,
      y,
      size: 9.5,
      font: fontSansBold,
      color: black,
    });
    page.drawText(item.productSku, { x: 295, y, size: 8.5, font: fontSans, color: muted });
    page.drawText(String(item.quantity), { x: 390, y, size: 9.5, font: fontSans, color: black });
    page.drawText(formatPKR(item.unitPrice), { x: 425, y, size: 9, font: fontSans, color: muted });
    page.drawText(formatPKR(item.totalPrice), {
      x: 505,
      y,
      size: 9.5,
      font: fontSansBold,
      color: black,
    });

    y -= 10;
    page.drawLine({
      start: { x: 44, y },
      end: { x: width - 44, y },
      thickness: 0.5,
      color: rgb(0.88, 0.85, 0.78),
    });
    y -= 18;
  }

  // Totals Box
  y -= 10;
  const summaryX = 360;
  page.drawText("Subtotal:", { x: summaryX, y, size: 10, font: fontSans, color: muted });
  page.drawText(formatPKR(order.subtotal), { x: 495, y, size: 10, font: fontSans, color: black });

  if (order.discountAmount > 0) {
    y -= 16;
    page.drawText(`Discount${order.couponCode ? ` (${order.couponCode})` : ""}:`, {
      x: summaryX,
      y,
      size: 10,
      font: fontSans,
      color: muted,
    });
    page.drawText(`-${formatPKR(order.discountAmount)}`, {
      x: 495,
      y,
      size: 10,
      font: fontSans,
      color: rgb(0.1, 0.5, 0.2),
    });
  }

  y -= 16;
  page.drawText("Insured Delivery:", { x: summaryX, y, size: 10, font: fontSans, color: muted });
  page.drawText(order.deliveryFee === 0 ? "Complimentary" : formatPKR(order.deliveryFee), {
    x: 495,
    y,
    size: 10,
    font: fontSans,
    color: black,
  });

  y -= 22;
  page.drawRectangle({
    x: summaryX - 10,
    y: y - 7,
    width: width - summaryX - 34,
    height: 24,
    color: black,
  });
  page.drawText("GRAND TOTAL:", { x: summaryX, y, size: 10.5, font: fontSansBold, color: gold });
  page.drawText(formatPKR(order.totalAmount), {
    x: 485,
    y,
    size: 10.5,
    font: fontSansBold,
    color: white,
  });

  // Footer Authenticity Statement
  page.drawText(
    "This computer-generated invoice serves as proof of purchase and purity assurance from Al Aisha Jewellers.",
    {
      x: 44,
      y: 52,
      size: 8.5,
      font: fontSans,
      color: muted,
    }
  );
  page.drawText("Thank you for entrusting us with your cherished moments.", {
    x: 44,
    y: 38,
    size: 8.5,
    font: fontSerifBold,
    color: gold,
  });

  return pdfDoc.save();
}
