"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FileDown, CheckCircle2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, Card, Badge } from "@/components/ui/primitives";
import { COURIER_LIST } from "@/lib/courier";
import { formatPKR } from "@/lib/utils";
import { useToast } from "@/components/providers";

interface OrderDetailProps {
  order: {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    province: string;
    city: string;
    streetAddress: string;
    postalCode: string | null;
    orderNotes: string | null;
    subtotal: number;
    discountAmount: number;
    deliveryFee: number;
    totalAmount: number;
    couponCode: string | null;
    status: string;
    paymentStatus: string;
    paymentMethod: string;
    paymentReference: string | null;
    paymentProofUrl: string | null;
    courierName: string | null;
    trackingNumber: string | null;
    adminNotes: string | null;
    createdAt: string;
    items: {
      id: string;
      productName: string;
      productSku: string;
      sizeValue: string | null;
      unitPrice: number;
      quantity: number;
      totalPrice: number;
    }[];
    statusHistory: {
      id: string;
      status: string;
      paymentStatus: string | null;
      note: string | null;
      changedBy: string | null;
      createdAt: string;
    }[];
  };
}

export function OrderDetailClient({ order: initialOrder }: OrderDetailProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [order, setOrder] = useState(initialOrder);
  const [status, setStatus] = useState(initialOrder.status);
  const [paymentStatus, setPaymentStatus] = useState(initialOrder.paymentStatus);
  const [courierName, setCourierName] = useState(initialOrder.courierName || "TCS");
  const [trackingNumber, setTrackingNumber] = useState(
    initialOrder.trackingNumber || ""
  );
  const [adminNotes, setAdminNotes] = useState(initialOrder.adminNotes || "");
  const [historyNote, setHistoryNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveUpdate(overrides?: {
    status?: string;
    paymentStatus?: string;
    historyNote?: string;
  }) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: overrides?.status ?? status,
          paymentStatus: overrides?.paymentStatus ?? paymentStatus,
          courierName,
          trackingNumber,
          adminNotes,
          historyNote: overrides?.historyNote ?? historyNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setOrder((prev) => ({
        ...prev,
        ...data.order,
        createdAt: data.order.createdAt,
      }));
      setStatus(data.order.status);
      setPaymentStatus(data.order.paymentStatus);
      setHistoryNote("");
      toast({
        title: "Order updated",
        description: "Customer notification queued and status history recorded.",
      });
      router.refresh();
    } catch (err) {
      toast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe7d8] pb-3">
            <div>
              <h2 className="font-serif text-2xl">{order.orderNumber}</h2>
              <p className="text-xs text-[#6e655a]">
                Placed {new Date(order.createdAt).toLocaleString("en-PK")}
              </p>
            </div>
            <a href={`/api/orders/${encodeURIComponent(order.orderNumber)}/invoice`}>
              <Button variant="outline" size="sm">
                <FileDown className="w-4 h-4" /> Download Invoice PDF
              </Button>
            </a>
          </div>

          <div className="divide-y divide-[#f2eadc]">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex justify-between text-sm">
                <div>
                  <p className="font-semibold">{item.productName}</p>
                  <p className="text-xs text-[#6e655a]">
                    SKU: {item.productSku}
                    {item.sizeValue ? ` · Size ${item.sizeValue}` : ""} · Qty: {item.quantity} ×{" "}
                    {formatPKR(item.unitPrice)}
                  </p>
                </div>
                <span className="font-semibold">{formatPKR(item.totalPrice)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#e5dac4] pt-3 space-y-1 text-sm">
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
              <span className="text-[#6e655a]">Delivery</span>
              <span>{formatPKR(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-serif text-xl font-semibold pt-2 border-t border-[#efe7d8]">
              <span>Total</span>
              <span>{formatPKR(order.totalAmount)}</span>
            </div>
          </div>
        </Card>

        {/* Payment Proof Inspection */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl">
              Payment ({order.paymentMethod})
            </h2>
            <Badge
              variant={
                order.paymentStatus === "PAID"
                  ? "success"
                  : order.paymentStatus === "PENDING_VERIFICATION"
                    ? "warning"
                    : "outline"
              }
            >
              {order.paymentStatus}
            </Badge>
          </div>
          {order.paymentReference && (
            <p className="text-sm">
              <strong>Reference / TID:</strong> {order.paymentReference}
            </p>
          )}
          {order.paymentProofUrl ? (
            <div className="space-y-3">
              <div className="relative w-full max-w-sm h-72 border border-[#e5dac4] rounded-sm overflow-hidden bg-[#faf7f2]">
                <Image
                  src={order.paymentProofUrl}
                  alt="Customer payment proof"
                  fill
                  className="object-contain"
                />
              </div>
              {order.paymentStatus !== "PAID" && (
                <Button
                  type="button"
                  variant="gold"
                  disabled={saving}
                  onClick={() =>
                    saveUpdate({
                      paymentStatus: "PAID",
                      status: order.status === "PENDING" ? "CONFIRMED" : order.status,
                      historyNote: "Payment receipt verified and approved by Admin.",
                    })
                  }
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Payment &amp; Confirm Order
                </Button>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#6e655a]">
              No payment screenshot uploaded for this order.
            </p>
          )}
        </Card>

        {/* Status History */}
        <Card className="p-6 space-y-3">
          <h2 className="font-serif text-xl">Status History Timeline</h2>
          <div className="space-y-3 border-l-2 border-[#c6a15b]/50 pl-4">
            {order.statusHistory.map((h) => (
              <div key={h.id} className="text-sm">
                <p className="font-semibold">
                  {h.status}{" "}
                  {h.paymentStatus ? (
                    <span className="text-xs font-normal text-[#6e655a]">
                      (Payment: {h.paymentStatus})
                    </span>
                  ) : null}
                </p>
                {h.note && <p className="text-xs text-[#4b433a]">{h.note}</p>}
                <p className="text-[11px] text-[#8b8175]">
                  {new Date(h.createdAt).toLocaleString("en-PK")} ·{" "}
                  {h.changedBy || "System"}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right Control Panel */}
      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
            Customer &amp; Address
          </h2>
          <div className="text-sm space-y-1">
            <p className="font-semibold">{order.customerName}</p>
            <p className="text-[#6e655a]">{order.customerPhone}</p>
            <p className="text-[#6e655a]">{order.customerEmail}</p>
            <p className="pt-2">
              {order.streetAddress}, {order.city}, {order.province}
            </p>
            {order.orderNotes && (
              <p className="pt-2 text-xs bg-[#fcf9f3] p-2 border border-[#e5dac4] rounded-sm">
                <strong>Customer Note:</strong> {order.orderNotes}
              </p>
            )}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
            Fulfillment &amp; Courier
          </h2>
          <div>
            <Label>Order Status</Label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
            >
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED (Restores Stock)</option>
            </select>
          </div>
          <div>
            <Label>Payment Status</Label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
            >
              <option value="UNPAID">UNPAID</option>
              <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
              <option value="PAID">PAID</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          </div>
          <div>
            <Label>Courier Partner</Label>
            <select
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              className="w-full h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
            >
              {COURIER_LIST.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Tracking / Consignment Number</Label>
            <Input
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. TCS-77381920"
            />
          </div>
          <div>
            <Label>Customer Update Note (sent in email)</Label>
            <Input
              value={historyNote}
              onChange={(e) => setHistoryNote(e.target.value)}
              placeholder="Dispatched via insured TCS..."
            />
          </div>
          <div>
            <Label>Internal Admin Notes</Label>
            <Textarea
              rows={3}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
            />
          </div>
          <Button
            type="button"
            variant="gold"
            disabled={saving}
            onClick={() => saveUpdate()}
            className="w-full"
          >
            <Save className="w-4 h-4" />
            {saving ? "Updating..." : "Save & Notify Customer"}
          </Button>
        </Card>
      </div>
    </div>
  );
}
