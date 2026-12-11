import { describe, it, expect } from "vitest";
import {
  formatPKR,
  gramsToTola,
  tolaToGrams,
  parseSizeTokens,
  getEffectivePrice,
} from "@/lib/utils";
import {
  calculateDeliveryFee,
  computeCouponDiscountAmount,
} from "@/lib/orders/pricing";

describe("Jewellery Pricing & Conversions", () => {
  it("formats PKR cleanly", () => {
    expect(formatPKR(145000)).toBe("PKR 145,000");
    expect(formatPKR(0)).toBe("PKR 0");
  });

  it("converts grams <-> tola accurately", () => {
    expect(gramsToTola(11.6638)).toBe(1);
    expect(tolaToGrams(0.5)).toBe(5.83);
  });

  it("parses comma and space separated ring sizes uniquely", () => {
    expect(parseSizeTokens("6, 7, 8, 9, 7")).toEqual(["6", "7", "8", "9"]);
    expect(parseSizeTokens("6 7 8")).toEqual(["6", "7", "8"]);
  });

  it("uses salePrice only when lower than regular price", () => {
    expect(getEffectivePrice(145000, 132000)).toBe(132000);
    expect(getEffectivePrice(145000, null)).toBe(145000);
    expect(getEffectivePrice(145000, 160000)).toBe(145000);
  });

  it("calculates free delivery above threshold and province fees below threshold", () => {
    const rates = { Punjab: 300, Sindh: 400, Balochistan: 550 };
    expect(
      calculateDeliveryFee({
        subtotal: 30000,
        province: "Balochistan",
        freeShippingThreshold: 25000,
        defaultShippingFee: 350,
        provinceShippingRates: rates,
      })
    ).toBe(0);

    expect(
      calculateDeliveryFee({
        subtotal: 18000,
        province: "Sindh",
        freeShippingThreshold: 25000,
        defaultShippingFee: 350,
        provinceShippingRates: rates,
      })
    ).toBe(400);
  });

  it("computes percentage and fixed coupons with max cap", () => {
    expect(
      computeCouponDiscountAmount(
        { discountType: "PERCENTAGE", discountValue: 10, maxDiscountAmount: 15000 },
        200000
      )
    ).toBe(15000);

    expect(
      computeCouponDiscountAmount(
        { discountType: "FIXED", discountValue: 5000, maxDiscountAmount: null },
        40000
      )
    ).toBe(5000);
  });
});
