export interface DeliveryRuleInput {
  subtotal: number;
  province: string;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  provinceShippingRates?: Record<string, number> | null;
}

export function calculateDeliveryFee(input: DeliveryRuleInput): number {
  if (input.subtotal <= 0) return 0;
  if (
    input.freeShippingThreshold > 0 &&
    input.subtotal >= input.freeShippingThreshold
  ) {
    return 0;
  }
  const rates = input.provinceShippingRates;
  if (rates && typeof rates[input.province] === "number") {
    return rates[input.province];
  }
  return input.defaultShippingFee;
}

export function computeCouponDiscountAmount(
  coupon: {
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    maxDiscountAmount?: number | null;
  },
  subtotal: number
): number {
  let discount =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscountAmount && coupon.maxDiscountAmount > 0) {
    discount = Math.min(discount, coupon.maxDiscountAmount);
  }
  return Math.max(0, Math.min(discount, subtotal));
}
