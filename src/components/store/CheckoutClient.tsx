"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Upload, ShieldCheck, Lock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, Card } from "@/components/ui/primitives";
import { useCart } from "./CartContext";
import { useToast } from "@/components/providers";
import { formatPKR, getEffectivePrice, PAKISTAN_PROVINCES } from "@/lib/utils";
import { calculateDeliveryFee } from "@/lib/orders/pricing";
import type { PaymentMethodConfig } from "@/lib/payments/types";

interface CheckoutClientProps {
  paymentMethods: PaymentMethodConfig[];
  freeShippingThreshold: number;
  defaultShippingFee: number;
  provinceShippingRates: Record<string, number> | null;
  prefillUser?: {
    name: string;
    email: string;
    phone: string;
    province?: string;
    city?: string;
    streetAddress?: string;
    postalCode?: string;
  };
}

export function CheckoutClient({
  paymentMethods,
  freeShippingThreshold,
  defaultShippingFee,
  provinceShippingRates,
  prefillUser,
}: CheckoutClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { items, subtotal, clearCart } = useCart();

  const enabledMethods = paymentMethods.filter((m) => m.enabled);
  const [customerName, setCustomerName] = useState(prefillUser?.name || "");
  const [customerEmail, setCustomerEmail] = useState(prefillUser?.email || "");
  const [customerPhone, setCustomerPhone] = useState(prefillUser?.phone || "");
  const [province, setProvince] = useState(prefillUser?.province || "Punjab");
  const [city, setCity] = useState(prefillUser?.city || "");
  const [streetAddress, setStreetAddress] = useState(prefillUser?.streetAddress || "");
  const [postalCode, setPostalCode] = useState(prefillUser?.postalCode || "");
  const [orderNotes, setOrderNotes] = useState("");

  // Coupon
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState(
    enabledMethods[0]?.method || "COD"
  );
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [placing, setPlacing] = useState(false);

  const selectedMethodConfig = enabledMethods.find((m) => m.method === paymentMethod);
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const netSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryFee = calculateDeliveryFee({
    subtotal: netSubtotal,
    province,
    freeShippingThreshold,
    defaultShippingFee,
    provinceShippingRates,
  });
  const totalAmount = netSubtotal + deliveryFee;

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const res = await fetch("/api/store/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid coupon");
      setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
      toast({
        title: `Coupon ${data.code} applied`,
        description: `Saved ${formatPKR(data.discountAmount)}`,
      });
    } catch (err) {
      toast({
        title: "Coupon rejected",
        description: err instanceof Error ? err.message : "Invalid code",
        variant: "error",
      });
    } finally {
      setCouponLoading(false);
    }
  }

  async function handleProofUpload(file: File | undefined) {
    if (!file) return;
    setUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/store/upload-proof", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setPaymentProofUrl(data.url);
      toast({ title: "Payment screenshot uploaded" });
    } catch (err) {
      toast({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Could not upload proof",
        variant: "error",
      });
    } finally {
      setUploadingProof(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    setPlacing(true);
    try {
      const res = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          province,
          city,
          streetAddress,
          postalCode: postalCode || null,
          orderNotes: orderNotes || null,
          couponCode: appliedCoupon?.code || null,
          paymentMethod,
          paymentReference: paymentReference || null,
          paymentProofUrl: paymentProofUrl || null,
          items: items.map((i) => ({
            productId: i.productId,
            sizeValue: i.sizeValue || null,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");

      await clearCart();
      router.push(
        `/order-confirmation/${encodeURIComponent(data.order.orderNumber)}?email=${encodeURIComponent(customerEmail)}`
      );
    } catch (err) {
      toast({
        title: "Order could not be placed",
        description: err instanceof Error ? err.message : "Please verify your details",
        variant: "error",
      });
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return (
      <Card className="p-12 text-center space-y-4">
        <p className="font-serif text-2xl">Your bag is empty</p>
        <Link href="/shop">
          <Button variant="gold">Continue Shopping</Button>
        </Link>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        {/* Customer & Shipping */}
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-2xl border-b border-[#efe7d8] pb-2">
            1. Client &amp; Delivery Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label>Full Name *</Label>
              <Input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ayesha Siddiqui"
              />
            </div>
            <div>
              <Label>Email Address *</Label>
              <Input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="ayesha@example.pk"
              />
            </div>
            <div>
              <Label>Mobile / WhatsApp Number *</Label>
              <Input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0300-1234567"
              />
            </div>
            <div>
              <Label>Province / Region *</Label>
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
              >
                {PAKISTAN_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>City *</Label>
              <Input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Lahore / Karachi / Islamabad"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Complete Street Address *</Label>
              <Input
                required
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="House #, Street, Block / Phase, Landmark"
              />
            </div>
            <div>
              <Label>Postal Code (Optional)</Label>
              <Input
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>
            <div>
              <Label>Gift / Delivery Notes (Optional)</Label>
              <Input
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Gift box message or courier timing..."
              />
            </div>
          </div>
        </Card>

        {/* Payment Method */}
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-2xl border-b border-[#efe7d8] pb-2">
            2. Payment Method
          </h2>
          <div className="space-y-3">
            {enabledMethods.map((m) => (
              <label
                key={m.method}
                className={`block p-4 rounded-sm border cursor-pointer transition-colors ${
                  paymentMethod === m.method
                    ? "border-[#c6a15b] bg-[#fcf9f3]"
                    : "border-[#e5dac4] bg-white hover:bg-[#faf7f2]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === m.method}
                    onChange={() => setPaymentMethod(m.method)}
                    className="mt-1 accent-[#0d0c0b]"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-[#141210]">{m.label}</p>
                    <p className="text-xs text-[#6e655a]">{m.subtitle}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>

          {selectedMethodConfig && (
            <div className="p-4 rounded-sm bg-[#f6f1e7] border border-[#e5dac4] space-y-3 text-sm">
              <p className="text-[#2c2824]">{selectedMethodConfig.instructions}</p>

              {selectedMethodConfig.accountDetails && (
                <div className="bg-white p-3 rounded-sm border border-[#e5dac4] text-xs space-y-1">
                  {selectedMethodConfig.accountDetails.bankName && (
                    <p>
                      <strong>Bank:</strong> {selectedMethodConfig.accountDetails.bankName}
                    </p>
                  )}
                  {selectedMethodConfig.accountDetails.title && (
                    <p>
                      <strong>Account Title:</strong>{" "}
                      {selectedMethodConfig.accountDetails.title}
                    </p>
                  )}
                  {selectedMethodConfig.accountDetails.accountNumber && (
                    <p>
                      <strong>Account / Number:</strong>{" "}
                      {selectedMethodConfig.accountDetails.accountNumber}
                    </p>
                  )}
                  {selectedMethodConfig.accountDetails.iban && (
                    <p>
                      <strong>IBAN:</strong> {selectedMethodConfig.accountDetails.iban}
                    </p>
                  )}
                </div>
              )}

              {selectedMethodConfig.requiresProof && (
                <div className="space-y-3 pt-1">
                  <div>
                    <Label>Transaction ID / TID (Optional)</Label>
                    <Input
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="e.g. TID-83920144"
                    />
                  </div>
                  <div>
                    <Label>Upload Payment Receipt Screenshot</Label>
                    <label className="flex items-center justify-center gap-2 border-2 border-dashed border-[#d8cbb2] bg-white rounded-sm p-4 text-xs text-[#6e655a] hover:border-[#c6a15b] cursor-pointer">
                      <Upload className="w-4 h-4 text-[#c6a15b]" />
                      <span>
                        {uploadingProof
                          ? "Uploading screenshot..."
                          : paymentProofUrl
                            ? "Receipt Uploaded ✓ (Click to replace)"
                            : "Upload Screenshot (JPG, PNG, WebP)"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleProofUpload(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                    {paymentProofUrl && (
                      <p className="text-xs text-emerald-700 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Receipt attached to order.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Order Summary */}
      <div className="space-y-6">
        <Card className="p-6 space-y-4 sticky top-24">
          <h2 className="font-serif text-2xl border-b border-[#efe7d8] pb-2">
            Order Summary
          </h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => {
              const unitPrice = getEffectivePrice(
                item.product.price,
                item.product.salePrice
              );
              return (
                <div key={item.id} className="flex gap-3 text-sm">
                  <div className="relative w-14 h-14 rounded-sm overflow-hidden bg-[#f4efe5] shrink-0">
                    {item.product.images[0]?.url && (
                      <Image
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.product.name}</p>
                    <p className="text-xs text-[#6e655a]">
                      Qty: {item.quantity}
                      {item.sizeValue ? ` · Size ${item.sizeValue}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold whitespace-nowrap">
                    {formatPKR(unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Coupon */}
          <div className="pt-2 border-t border-[#efe7d8]">
            <Label>Promo / Privilege Code</Label>
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="AISHA10"
              />
              <Button
                type="button"
                variant="outline"
                disabled={couponLoading}
                onClick={applyCoupon}
              >
                Apply
              </Button>
            </div>
          </div>

          <div className="border-t border-[#efe7d8] pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6e655a]">Subtotal</span>
              <span>{formatPKR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedCoupon?.code})</span>
                <span>-{formatPKR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6e655a]">Insured Delivery ({province})</span>
              <span>
                {deliveryFee === 0 ? "Complimentary" : formatPKR(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#e5dac4] font-serif text-2xl font-semibold">
              <span>Total</span>
              <span>{formatPKR(totalAmount)}</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="gold"
            size="lg"
            disabled={placing}
            className="w-full"
          >
            <Lock className="w-4 h-4" />
            {placing ? "Confirming Order..." : "Complete Order"}
          </Button>

          <p className="text-[11px] text-center text-[#6e655a] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#c6a15b]" />
            Encrypted Checkout · Insured Pakistan Delivery
          </p>
        </Card>
      </div>
    </form>
  );
}
