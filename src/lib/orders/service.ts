import { prisma } from "@/lib/prisma";
import { getEffectivePrice } from "@/lib/utils";
import { getPaymentAdapter } from "@/lib/payments";
import {
  sendOrderConfirmationNotification,
  sendOrderStatusUpdateNotification,
} from "@/lib/notifications";
import { recordAuditLog } from "@/lib/logger";
import { calculateDeliveryFee, computeCouponDiscountAmount } from "./pricing";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";

export interface CheckoutOrderInput {
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  province: string;
  city: string;
  streetAddress: string;
  postalCode?: string | null;
  orderNotes?: string | null;
  couponCode?: string | null;
  paymentMethod: PaymentMethod;
  paymentReference?: string | null;
  paymentProofUrl?: string | null;
  paymentProofNotes?: string | null;
  items: {
    productId: string;
    sizeValue?: string | null;
    quantity: number;
  }[];
}

export async function createOrderTransaction(input: CheckoutOrderInput) {
  const setting = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  const order = await prisma.$transaction(async (tx) => {
    const productIds = Array.from(new Set(input.items.map((i) => i.productId)));
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        sizes: true,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    const preparedItems: {
      productId: string;
      productName: string;
      productSku: string;
      productImage: string | null;
      sizeValue: string | null;
      unitPrice: number;
      quantity: number;
      totalPrice: number;
    }[] = [];

    for (const reqItem of input.items) {
      const product = productMap.get(reqItem.productId);
      if (!product || !product.isAvailable) {
        throw new Error("One or more items in your bag are no longer available.");
      }

      const cleanSize = reqItem.sizeValue?.trim() || null;

      // Enforce dynamic size validation if category requires sizes
      if (product.category.requiresSizes && product.sizes.length > 0) {
        if (!cleanSize) {
          throw new Error(
            `Please select a ${product.category.sizeLabel} for "${product.name}".`
          );
        }
        const matchedSize = product.sizes.find((s) => s.sizeValue === cleanSize);
        if (!matchedSize) {
          throw new Error(
            `Selected size "${cleanSize}" is not valid for "${product.name}".`
          );
        }
        if (
          matchedSize.stockQuantity !== null &&
          matchedSize.stockQuantity < reqItem.quantity
        ) {
          throw new Error(
            `Insufficient stock for "${product.name}" in size ${cleanSize}.`
          );
        }
      }

      if (product.stockQuantity < reqItem.quantity) {
        throw new Error(
          `Only ${product.stockQuantity} unit(s) left in stock for "${product.name}".`
        );
      }

      const unitPrice = getEffectivePrice(product.price, product.salePrice);
      const lineTotal = unitPrice * reqItem.quantity;
      subtotal += lineTotal;

      preparedItems.push({
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        productImage: product.images[0]?.url || null,
        sizeValue: cleanSize,
        unitPrice,
        quantity: reqItem.quantity,
        totalPrice: lineTotal,
      });
    }

    // Coupon validation
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;

    if (input.couponCode && input.couponCode.trim()) {
      const code = input.couponCode.trim().toUpperCase();
      const coupon = await tx.coupon.findUnique({ where: { code } });
      if (!coupon || !coupon.isActive) {
        throw new Error(`Coupon "${code}" is invalid or inactive.`);
      }
      if (coupon.expiresAt && coupon.expiresAt < new Date()) {
        throw new Error(`Coupon "${code}" has expired.`);
      }
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        throw new Error(`Coupon "${code}" has reached its usage limit.`);
      }
      if (subtotal < coupon.minOrderAmount) {
        throw new Error(
          `Coupon "${code}" requires a minimum order of PKR ${coupon.minOrderAmount.toLocaleString("en-PK")}.`
        );
      }

      discountAmount = computeCouponDiscountAmount(coupon, subtotal);
      appliedCouponCode = coupon.code;

      await tx.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    const netSubtotal = Math.max(0, subtotal - discountAmount);
    const deliveryFee = calculateDeliveryFee({
      subtotal: netSubtotal,
      province: input.province,
      freeShippingThreshold: setting.freeShippingThreshold,
      defaultShippingFee: setting.defaultShippingFee,
      provinceShippingRates:
        (setting.provinceShippingRates as Record<string, number> | null) ?? null,
    });
    const totalAmount = netSubtotal + deliveryFee;

    // Atomic sequential Order ID: AAJ-100001
    const counter = await tx.orderCounter.upsert({
      where: { id: 1 },
      update: { lastNumber: { increment: 1 } },
      create: { id: 1, lastNumber: 100001 },
    });
    const orderNumber = `AAJ-${counter.lastNumber}`;

    // Initialize payment via modular adapter
    const paymentAdapter = getPaymentAdapter(input.paymentMethod);
    const paymentInit = await paymentAdapter.initializePayment({
      orderNumber,
      amountPkr: totalAmount,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      paymentReference: input.paymentReference || undefined,
      paymentProofUrl: input.paymentProofUrl || undefined,
    });

    // Deduct stock atomically
    for (const item of preparedItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stockQuantity: { decrement: item.quantity } },
      });

      if (item.sizeValue) {
        const sizeRow = await tx.productSize.findUnique({
          where: {
            productId_sizeValue: {
              productId: item.productId,
              sizeValue: item.sizeValue,
            },
          },
        });
        if (sizeRow && sizeRow.stockQuantity !== null) {
          await tx.productSize.update({
            where: { id: sizeRow.id },
            data: {
              stockQuantity: Math.max(0, sizeRow.stockQuantity - item.quantity),
            },
          });
        }
      }
    }

    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId ?? null,
        customerName: input.customerName.trim(),
        customerEmail: input.customerEmail.toLowerCase().trim(),
        customerPhone: input.customerPhone.trim(),
        province: input.province,
        city: input.city.trim(),
        streetAddress: input.streetAddress.trim(),
        postalCode: input.postalCode?.trim() || null,
        orderNotes: input.orderNotes?.trim() || null,
        subtotal,
        discountAmount,
        deliveryFee,
        totalAmount,
        couponCode: appliedCouponCode,
        status: "PENDING",
        paymentStatus: paymentInit.initialPaymentStatus,
        paymentMethod: input.paymentMethod,
        paymentReference: paymentInit.reference ?? input.paymentReference ?? null,
        paymentProofUrl: input.paymentProofUrl || null,
        paymentProofNotes: input.paymentProofNotes || null,
        items: {
          create: preparedItems,
        },
        statusHistory: {
          create: {
            status: "PENDING",
            paymentStatus: paymentInit.initialPaymentStatus,
            note: paymentInit.message,
            changedBy: "Customer Checkout",
          },
        },
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    return created;
  });

  // Fire confirmation notification asynchronously (non-blocking)
  sendOrderConfirmationNotification(order).catch(() => {});

  return order;
}

export async function updateOrderAdminAction(params: {
  orderId: string;
  adminEmail: string;
  adminUserId: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  courierName?: string | null;
  trackingNumber?: string | null;
  adminNotes?: string | null;
  historyNote?: string | null;
}) {
  const existing = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { items: true },
  });
  if (!existing) {
    throw new Error("Order not found");
  }

  const nextStatus = params.status ?? existing.status;
  const nextPaymentStatus = params.paymentStatus ?? existing.paymentStatus;

  const updated = await prisma.$transaction(async (tx) => {
    // Restore stock when transitioning INTO CANCELLED from non-cancelled
    if (existing.status !== "CANCELLED" && nextStatus === "CANCELLED") {
      for (const item of existing.items) {
        if (!item.productId) continue;
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { increment: item.quantity } },
        });
        if (item.sizeValue) {
          const sizeRow = await tx.productSize.findUnique({
            where: {
              productId_sizeValue: {
                productId: item.productId,
                sizeValue: item.sizeValue,
              },
            },
          });
          if (sizeRow && sizeRow.stockQuantity !== null) {
            await tx.productSize.update({
              where: { id: sizeRow.id },
              data: { stockQuantity: { increment: item.quantity } },
            });
          }
        }
      }
    }

    const order = await tx.order.update({
      where: { id: params.orderId },
      data: {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
        ...(params.courierName !== undefined ? { courierName: params.courierName || null } : {}),
        ...(params.trackingNumber !== undefined
          ? { trackingNumber: params.trackingNumber || null }
          : {}),
        ...(params.adminNotes !== undefined ? { adminNotes: params.adminNotes || null } : {}),
        ...(nextStatus === "SHIPPED" && !existing.shippedAt
          ? { shippedAt: new Date() }
          : {}),
        ...(nextStatus === "DELIVERED" && !existing.deliveredAt
          ? { deliveredAt: new Date() }
          : {}),
        ...(nextPaymentStatus === "PAID" && existing.paymentStatus !== "PAID"
          ? {
              paymentVerifiedAt: new Date(),
              paymentVerifiedBy: params.adminEmail,
            }
          : {}),
        statusHistory: {
          create: {
            status: nextStatus,
            paymentStatus: nextPaymentStatus,
            note:
              params.historyNote ||
              `Status updated to ${nextStatus} (Payment: ${nextPaymentStatus})`,
            changedBy: params.adminEmail,
          },
        },
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    return order;
  });

  await recordAuditLog({
    userId: params.adminUserId,
    actorEmail: params.adminEmail,
    action: "ORDER_UPDATE",
    entityType: "Order",
    entityId: updated.id,
    details: {
      orderNumber: updated.orderNumber,
      status: updated.status,
      paymentStatus: updated.paymentStatus,
    },
  });

  if (existing.status !== updated.status || existing.paymentStatus !== updated.paymentStatus) {
    sendOrderStatusUpdateNotification(updated, params.historyNote).catch(() => {});
  }

  return updated;
}
