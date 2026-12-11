"use client";

import React, { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label, Card, Badge } from "@/components/ui/primitives";
import { formatPKR } from "@/lib/utils";

interface ReportOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  city: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

export function ReportsClient({
  initialSummary,
  initialOrders,
}: {
  initialSummary: {
    totalOrders: number;
    activeOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
    paidRevenue: number;
  };
  initialOrders: ReportOrder[];
}) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [summary, setSummary] = useState(initialSummary);
  const [orders, setOrders] = useState(initialOrders);
  const [loading, setLoading] = useState(false);

  async function applyFilter() {
    setLoading(true);
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const res = await fetch(`/api/admin/reports?${params.toString()}`);
    const data = await res.json();
    if (data.summary) setSummary(data.summary);
    if (data.orders) setOrders(data.orders);
    setLoading(false);
  }

  const csvParams = new URLSearchParams({ format: "csv" });
  if (from) csvParams.set("from", from);
  if (to) csvParams.set("to", to);

  return (
    <div className="space-y-6">
      <Card className="p-5 flex flex-wrap items-end gap-4">
        <div>
          <Label>From Date</Label>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <Label>To Date</Label>
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <Button onClick={applyFilter} disabled={loading}>
          {loading ? "Loading..." : "Apply Filter"}
        </Button>
        <a href={`/api/admin/reports?${csvParams.toString()}`}>
          <Button type="button" variant="gold">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </a>
        <Button type="button" variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4" /> Print / Save PDF
        </Button>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs uppercase text-[#6e655a]">Total Orders</p>
          <p className="font-serif text-2xl font-semibold mt-1">{summary.totalOrders}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase text-[#6e655a]">Active Orders</p>
          <p className="font-serif text-2xl font-semibold mt-1">{summary.activeOrders}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase text-[#6e655a]">Gross Revenue</p>
          <p className="font-serif text-2xl font-semibold mt-1">
            {formatPKR(summary.totalRevenue)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase text-[#6e655a]">Verified Paid</p>
          <p className="font-serif text-2xl font-semibold mt-1 text-emerald-800">
            {formatPKR(summary.paidRevenue)}
          </p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f6f1e7] text-xs uppercase border-b border-[#e5dac4]">
              <tr>
                <th className="p-3 text-left">Order</th>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-left">Method</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe7d8]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3 font-medium">{o.orderNumber}</td>
                  <td className="p-3">
                    {o.customerName} <span className="text-xs text-[#6e655a]">({o.city})</span>
                  </td>
                  <td className="p-3 text-xs">{o.paymentMethod}</td>
                  <td className="p-3">
                    <Badge variant="gold">{o.status}</Badge>
                  </td>
                  <td className="p-3 text-right font-semibold">{formatPKR(o.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
