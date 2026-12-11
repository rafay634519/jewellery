"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/providers";

interface StockProduct {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  category: { name: string };
  sizes: { sizeValue: string; stockQuantity: number | null }[];
}

export function StockClient({ initialProducts }: { initialProducts: StockProduct[] }) {
  const { toast } = useToast();
  const [products, setProducts] = useState(initialProducts);
  const [draftQty, setDraftQty] = useState<Record<string, string>>({});

  async function saveStock(id: string) {
    const qty = Number(draftQty[id]);
    if (!Number.isFinite(qty) || qty < 0) return;

    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stockQuantity: Math.floor(qty) }),
    });

    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, stockQuantity: Math.floor(qty) } : p
        )
      );
      toast({ title: "Stock updated" });
    } else {
      toast({ title: "Update failed", variant: "error" });
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#f6f1e7] text-xs uppercase tracking-wider border-b border-[#e5dac4]">
            <tr>
              <th className="p-3 text-left">Product / SKU</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Size Breakdown</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Adjust Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe7d8]">
            {products.map((p) => {
              const isLow = p.stockQuantity <= p.lowStockThreshold;
              return (
                <tr key={p.id} className={isLow ? "bg-amber-50/40" : ""}>
                  <td className="p-3">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="font-medium hover:underline"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-[#6e655a]">{p.sku}</p>
                  </td>
                  <td className="p-3 text-xs">{p.category.name}</td>
                  <td className="p-3 text-xs text-[#6e655a]">
                    {p.sizes.length > 0
                      ? p.sizes
                          .map(
                            (s) =>
                              `${s.sizeValue}${s.stockQuantity !== null ? ` (${s.stockQuantity})` : ""}`
                          )
                          .join(", ")
                      : "Standard"}
                  </td>
                  <td className="p-3">
                    {p.stockQuantity <= 0 ? (
                      <Badge variant="danger">Out of Stock</Badge>
                    ) : isLow ? (
                      <Badge variant="warning">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Low ({p.stockQuantity})
                      </Badge>
                    ) : (
                      <Badge variant="success">{p.stockQuantity} Available</Badge>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2 max-w-[180px]">
                      <Input
                        type="number"
                        min={0}
                        value={draftQty[p.id] ?? String(p.stockQuantity)}
                        onChange={(e) =>
                          setDraftQty((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        className="h-8 w-24"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => saveStock(p.id)}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
