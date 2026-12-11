import { describe, it, expect, vi, beforeEach } from "vitest";
import { checkRateLimit } from "@/lib/rate-limit";

const mockTx = {
  product: {
    findMany: vi.fn(),
    update: vi.fn(),
  },
  productSize: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  coupon: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  orderCounter: {
    upsert: vi.fn(),
  },
  order: {
    create: vi.fn(),
    update: vi.fn(),
  },
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    storeSetting: {
      upsert: vi.fn().mockResolvedValue({
        freeShippingThreshold: 25000,
        defaultShippingFee: 350,
        provinceShippingRates: { Punjab: 300 },
      }),
    },
    order: {
      findUnique: vi.fn(),
    },
    auditLog: {
      create: vi.fn().mockResolvedValue({}),
    },
    $transaction: vi.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
  },
}));

vi.mock("@/lib/notifications", () => ({
  sendOrderConfirmationNotification: vi.fn().mockResolvedValue(undefined),
  sendOrderStatusUpdateNotification: vi.fn().mockResolvedValue(undefined),
}));

import { createOrderTransaction, updateOrderAdminAction } from "@/lib/orders/service";
import { prisma } from "@/lib/prisma";

describe("Order Creation, Ring Size Validation & Stock Lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects ordering a Ring without selecting a Ring Size", async () => {
    mockTx.product.findMany.mockResolvedValue([
      {
        id: "ring-1",
        name: "Shahi Polki Solitaire Ring",
        sku: "AAJ-RNG-101",
        price: 145000,
        salePrice: 132000,
        stockQuantity: 10,
        isAvailable: true,
        category: { requiresSizes: true, sizeLabel: "Ring Size" },
        images: [{ url: "https://example.com/ring.jpg" }],
        sizes: [{ id: "s1", sizeValue: "7", stockQuantity: 4 }],
      },
    ]);

    await expect(
      createOrderTransaction({
        customerName: "Ayesha",
        customerEmail: "ayesha@example.pk",
        customerPhone: "03001234567",
        province: "Punjab",
        city: "Lahore",
        streetAddress: "Gulberg III",
        paymentMethod: "COD",
        items: [{ productId: "ring-1", sizeValue: null, quantity: 1 }],
      })
    ).rejects.toThrow("Please select a Ring Size");
  });

  it("creates order AAJ-100001 and deducts both product & size stock", async () => {
    mockTx.product.findMany.mockResolvedValue([
      {
        id: "ring-1",
        name: "Shahi Polki Solitaire Ring",
        sku: "AAJ-RNG-101",
        price: 145000,
        salePrice: 132000,
        stockQuantity: 10,
        isAvailable: true,
        category: { requiresSizes: true, sizeLabel: "Ring Size" },
        images: [{ url: "https://example.com/ring.jpg" }],
        sizes: [{ id: "s7", sizeValue: "7", stockQuantity: 4 }],
      },
    ]);
    mockTx.orderCounter.upsert.mockResolvedValue({ id: 1, lastNumber: 100001 });
    mockTx.productSize.findUnique.mockResolvedValue({ id: "s7", stockQuantity: 4 });
    mockTx.order.create.mockResolvedValue({
      id: "ord-1",
      orderNumber: "AAJ-100001",
      totalAmount: 132000,
      items: [],
      statusHistory: [],
    });

    const order = await createOrderTransaction({
      customerName: "Ayesha",
      customerEmail: "ayesha@example.pk",
      customerPhone: "03001234567",
      province: "Punjab",
      city: "Lahore",
      streetAddress: "Gulberg III",
      paymentMethod: "COD",
      items: [{ productId: "ring-1", sizeValue: "7", quantity: 2 }],
    });

    expect(order.orderNumber).toBe("AAJ-100001");
    expect(mockTx.product.update).toHaveBeenCalledWith({
      where: { id: "ring-1" },
      data: { stockQuantity: { decrement: 2 } },
    });
    expect(mockTx.productSize.update).toHaveBeenCalledWith({
      where: { id: "s7" },
      data: { stockQuantity: 2 },
    });
  });

  it("restores stock when order status is changed to CANCELLED", async () => {
    (prisma.order.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "ord-1",
      orderNumber: "AAJ-100001",
      status: "PENDING",
      paymentStatus: "UNPAID",
      items: [{ productId: "ring-1", sizeValue: "7", quantity: 2 }],
    });
    mockTx.productSize.findUnique.mockResolvedValue({ id: "s7", stockQuantity: 2 });
    mockTx.order.update.mockResolvedValue({
      id: "ord-1",
      orderNumber: "AAJ-100001",
      status: "CANCELLED",
      paymentStatus: "UNPAID",
      items: [],
      statusHistory: [],
    });

    await updateOrderAdminAction({
      orderId: "ord-1",
      adminEmail: "admin@alaishajewellers.pk",
      adminUserId: "admin-1",
      status: "CANCELLED",
    });

    expect(mockTx.product.update).toHaveBeenCalledWith({
      where: { id: "ring-1" },
      data: { stockQuantity: { increment: 2 } },
    });
    expect(mockTx.productSize.update).toHaveBeenCalledWith({
      where: { id: "s7" },
      data: { stockQuantity: { increment: 2 } },
    });
  });

  it("enforces login/checkout rate limiting", () => {
    const key = `test-limit-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(false);
  });
});
