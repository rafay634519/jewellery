"use client";

import React, { useState } from "react";
import { Search, Truck, FileDown, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label, Card, Badge } from "@/components/ui/primitives";
import { formatPKR } from "@/lib/utils";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  province: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  totalAmount: number;
  courierName: string | null;
  trackingNumber: string | null;
  courierTrackingUrl: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    sizeValue: string | null;
    quantity: number;
    totalPrice: number;
  }[];
  statusHistory: {
    id: string;
    status: string;
    note: string | null;
    createdAt: string;
  }[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/store/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, contact }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found");
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "Could not track order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
          Insured Dispatch Concierge
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl">Track Your Order</h1>
        <p className="text-sm text-[#6e655a]">
          Enter your Order ID (e.g. AAJ-100001) and the email or phone number used at checkout.
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <Label>Order ID *</Label>
            <Input
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="AAJ-100001"
            />
          </div>
          <div>
            <Label>Phone or Email *</Label>
            <Input
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="03001234567 or email"
            />
          </div>
          <Button type="submit" variant="gold" className="h-10" disabled={loading}>
            <Search className="w-4 h-4" />
            {loading ? "Checking..." : "Track Status"}
          </Button>
        </form>
        {error && (
          <p className="text-xs text-red-700 mt-3 bg-red-50 border border-red-200 p-3 rounded-sm">
            {error}
          </p>
        )}
      </Card>

      {order && (
        <Card className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe7d8] pb-4">
            <div>
              <p className="font-serif text-2xl">{order.orderNumber}</p>
              <p className="text-xs text-[#6e655a]">
                {order.customerName} · {order.city}, {order.province}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">{order.status}</Badge>
              <Badge variant="outline">Payment: {order.paymentStatus}</Badge>
              <a
                href={`/api/orders/${encodeURIComponent(order.orderNumber)}/invoice?contact=${encodeURIComponent(contact)}`}
              >
                <Button size="sm" variant="outline">
                  <FileDown className="w-3.5 h-3.5" /> Invoice PDF
                </Button>
              </a>
            </div>
          </div>

          {order.trackingNumber && (
            <div className="p-4 bg-[#fcf9f3] border border-[#c6a15b]/50 rounded-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm">
                <Truck className="w-4 h-4 text-[#c6a15b]" />
                <span>
                  Courier: <strong>{order.courierName || "Insured Courier"}</strong> · CN:{" "}
                  <strong>{order.trackingNumber}</strong>
                </span>
              </div>
              {order.courierTrackingUrl && (
                <a
                  href={order.courierTrackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-[#866424] underline"
                >
                  Open Courier Tracking →
                </a>
              )}
            </div>
          )}

          <div className="space-y-2">
            <h3 className="font-serif text-lg">Timeline</h3>
            <div className="space-y-3 border-l-2 border-[#c6a15b]/50 pl-4 ml-1">
              {order.statusHistory.map((h) => (
                <div key={h.id} className="text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#c6a15b]" />
                    <span className="font-semibold">{h.status}</span>
                    <span className="text-xs text-[#8b8175]">
                      {new Date(h.createdAt).toLocaleString("en-PK")}
                    </span>
                  </div>
                  {h.note && <p className="text-xs text-[#6e655a] mt-0.5">{h.note}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#efe7d8] pt-4 space-y-2">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.productName}
                  {item.sizeValue ? ` (Size ${item.sizeValue})` : ""} × {item.quantity}
                </span>
                <span className="font-semibold">{formatPKR(item.totalPrice)}</span>
              </div>
            ))}
            <div className="flex justify-between font-serif text-xl font-semibold pt-2 border-t border-[#efe7d8]">
              <span>Total</span>
              <span>{formatPKR(order.totalAmount)}</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
