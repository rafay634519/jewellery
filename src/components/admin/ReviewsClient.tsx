"use client";

import React, { useState } from "react";
import { Check, X, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/providers";

interface ReviewRow {
  id: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  title: string | null;
  comment: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string | Date;
  product: { name: string; slug: string };
}

export function ReviewsClient({ initialReviews }: { initialReviews: ReviewRow[] }) {
  const { toast } = useToast();
  const [reviews, setReviews] = useState(initialReviews);

  async function moderate(id: string, status: "APPROVED" | "REJECTED") {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      toast({ title: `Review ${status.toLowerCase()}` });
    }
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast({ title: "Review deleted" });
    }
  }

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <Card key={r.id} className="p-5 flex flex-col sm:flex-row justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm">{r.authorName}</span>
              <span className="text-xs text-[#6e655a]">({r.authorEmail})</span>
              <Badge
                variant={
                  r.status === "APPROVED"
                    ? "success"
                    : r.status === "REJECTED"
                      ? "danger"
                      : "warning"
                }
              >
                {r.status}
              </Badge>
            </div>
            <p className="text-xs text-[#866424] font-medium">
              Product: {r.product.name}
            </p>
            <div className="flex items-center gap-1 text-[#c6a15b]">
              {Array.from({ length: r.rating }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            {r.title && <p className="font-medium text-sm">{r.title}</p>}
            <p className="text-sm text-[#3c362f]">{r.comment}</p>
          </div>
          <div className="flex items-start gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={() => moderate(r.id, "APPROVED")}
            >
              <Check className="w-3.5 h-3.5 text-emerald-700" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => moderate(r.id, "REJECTED")}
            >
              <X className="w-3.5 h-3.5 text-amber-700" />
              Reject
            </Button>
            <Button size="icon" variant="ghost" onClick={() => remove(r.id)}>
              <Trash2 className="w-4 h-4 text-red-700" />
            </Button>
          </div>
        </Card>
      ))}
      {reviews.length === 0 && (
        <Card className="p-8 text-center text-[#6e655a]">
          No customer reviews submitted yet.
        </Card>
      )}
    </div>
  );
}
