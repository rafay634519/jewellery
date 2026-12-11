import { describe, it, expect } from "vitest";
import { generateOrderInvoicePdf } from "@/lib/pdf/invoice";

describe("Serverless PDF Invoice Generator", () => {
  it("generates a valid branded PDF buffer", async () => {
    const bytes = await generateOrderInvoicePdf(
      {
        id: "ord-1",
        orderNumber: "AAJ-100001",
        userId: null,
        customerName: "Zainab Tariq",
        customerEmail: "zainab@example.pk",
        customerPhone: "0321-9876543",
        province: "Punjab",
        city: "Lahore",
        streetAddress: "14-C Gulberg III",
        postalCode: "54660",
        orderNotes: null,
        subtotal: 132000,
        discountAmount: 13200,
        deliveryFee: 0,
        totalAmount: 118800,
        couponCode: "AISHA10",
        status: "CONFIRMED",
        paymentStatus: "PAID",
        paymentMethod: "BANK_TRANSFER",
        paymentReference: "TID-991122",
        paymentProofUrl: null,
        paymentProofNotes: null,
        paymentVerifiedAt: null,
        paymentVerifiedBy: null,
        courierName: "TCS",
        trackingNumber: "TCS-123456",
        shippedAt: null,
        deliveredAt: null,
        adminNotes: null,
        createdAt: new Date("2026-12-01T10:00:00Z"),
        updatedAt: new Date("2026-12-01T10:00:00Z"),
        items: [
          {
            id: "item-1",
            orderId: "ord-1",
            productId: "ring-1",
            productName: "Shahi Polki Solitaire Ring",
            productSku: "AAJ-RNG-101",
            productImage: null,
            sizeValue: "7",
            unitPrice: 132000,
            quantity: 1,
            totalPrice: 132000,
          },
        ],
      },
      {
        storeName: "Al Aisha Jewellers",
        address: "Liberty Market, Gulberg III, Lahore, Pakistan",
        contactPhone: "+92 300 1234567",
        contactEmail: "info@alaishajewellers.pk",
      }
    );

    expect(bytes.byteLength).toBeGreaterThan(1000);
    const header = Buffer.from(bytes.slice(0, 5)).toString("utf8");
    expect(header).toBe("%PDF-");
  });
});
